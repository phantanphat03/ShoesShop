using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Models;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Services;

public class TokenService : ITokenService
{
    private readonly IConfiguration _config;
    private readonly AppDbContext _context;

    public TokenService(IConfiguration config, AppDbContext context)
    {
        _config = config;
        _context = context;
    }

    public string GenerateAccessToken(User user)
    {
        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.Name),
            new Claim(ClaimTypes.Role, user.Role?.Name ?? "User")
        };

        var secretKey = _config["JwtSettings:SecretKey"];
        if (string.IsNullOrEmpty(secretKey))
        {
            throw new ArgumentNullException(nameof(secretKey), "Lỗi: Chưa cấu hình SecretKey trong appsettings.json!");
        }

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256Signature);

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Expires = DateTime.UtcNow.AddMinutes(int.Parse(_config["JwtSettings:ExpiryMinutes"]!)),
            Issuer = _config["JwtSettings:Issuer"],
            Audience = _config["JwtSettings:Audience"],
            SigningCredentials = creds
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        var token = tokenHandler.CreateToken(tokenDescriptor);

        return tokenHandler.WriteToken(token);
    }

    public string GenerateRefreshToken()
    {
        var randomNumber = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomNumber);
        return Convert.ToBase64String(randomNumber);
    }

    public async Task<ServiceResult<object>> SaveSessionAsync(int userId, string refreshToken, string? deviceName, string? ipAddress)
    {
        var expiryDays = int.Parse(_config["JwtSettings:ExpiryDays"] ?? "7");
        var session = new Session
        {
            Token = refreshToken,
            UserId = userId,
            ExpiresAt = DateTime.UtcNow.AddDays(expiryDays),
            CreatedAt = DateTime.UtcNow,
            IsRevoked = false,
            DeviceName = deviceName ?? "Unknown Device",
            IpAddress = ipAddress ?? "0.0.0.0"
        };

        _context.Sessions.Add(session);
        await _context.SaveChangesAsync();
        
        return ServiceResult<object>.Success("SESSION_SAVED");
    }

    public async Task<ServiceResult<AuthResponseDto>> RefreshAccessTokenAsync(string? refreshToken)
    {
        if (string.IsNullOrEmpty(refreshToken))
            return ServiceResult<AuthResponseDto>.Failure("Không tìm thấy refresh token trong cookie!", ErrorType.Unauthorized);

        var session = await _context.Sessions
            .Include(s => s.User)
                .ThenInclude(u => u!.Role)
            .FirstOrDefaultAsync(s => s.Token == refreshToken 
                           && !s.IsRevoked 
                           && s.ExpiresAt > DateTime.UtcNow);

        if (session == null || !session.IsActive)
            return ServiceResult<AuthResponseDto>.Failure("Refresh token không hợp lệ hoặc đã hết hạn!", ErrorType.Unauthorized);

        var newAccessToken = GenerateAccessToken(session.User!);

        return ServiceResult<AuthResponseDto>.Success("TOKEN_REFRESHED", new AuthResponseDto
        {
            AccessToken = newAccessToken,
            RefreshToken = refreshToken,
            Message = "Làm mới token thành công!"
        });
    }

    public async Task<ServiceResult<object>> RevokeRefreshTokenAsync(string? refreshToken)
    {
        if (string.IsNullOrEmpty(refreshToken))
            return ServiceResult<object>.Failure("Không tìm thấy refresh token trong cookie!", ErrorType.Unauthorized);

        var session = await _context.Sessions
            .FirstOrDefaultAsync(s => s.Token == refreshToken && !s.IsRevoked);

        if (session == null)
            return ServiceResult<object>.Failure("Không tìm thấy session hoặc token đã bị thu hồi", ErrorType.NotFound);

        session.IsRevoked = true;
        await _context.SaveChangesAsync();
        return ServiceResult<object>.Success("TOKEN_REVOKED");
    }

    public string GeneratePasswordResetToken(User user)
    {
        var secretKey = _config["JwtSettings:SecretKey"]!;
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256Signature);

        var pwdFingerprint = user.Password.GetPasswordFingerprint();

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim("purpose", "password_reset"),
                new Claim("pwd_hash", pwdFingerprint)
            }),
            Expires = DateTime.UtcNow.AddMinutes(15),
            Issuer = _config["JwtSettings:Issuer"],
            Audience = _config["JwtSettings:Audience"],
            SigningCredentials = creds
        };

        var handler = new JwtSecurityTokenHandler();
        return handler.WriteToken(handler.CreateToken(tokenDescriptor));
    }

    public (int? UserId, string? PwdHash) ValidatePasswordResetToken(string token)
    {
        var secretKey = _config["JwtSettings:SecretKey"]!;
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));

        var handler = new JwtSecurityTokenHandler();
        try
        {
            var principal = handler.ValidateToken(token, new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = key,
                ValidateIssuer = true,
                ValidIssuer = _config["JwtSettings:Issuer"],
                ValidateAudience = true,
                ValidAudience = _config["JwtSettings:Audience"],
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            }, out _);

            var purpose = principal.FindFirstValue("purpose");
            if (purpose != "password_reset") return (null, null);

            var pwdHash = principal.FindFirstValue("pwd_hash");
            var userIdStr = principal.FindFirstValue(ClaimTypes.NameIdentifier);
            var userId = int.TryParse(userIdStr, out var id) ? id : (int?)null;
            
            return (userId, pwdHash);
        }
        catch
        {
            return (null, null);
        }
    }

    public string GenerateEmailVerificationToken(int userId)
    {
        var secretKey = _config["JwtSettings:SecretKey"]!;
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256Signature);

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                new Claim("purpose", "email_verification")
            }),
            Expires = DateTime.UtcNow.AddMinutes(60),
            Issuer = _config["JwtSettings:Issuer"],
            Audience = _config["JwtSettings:Audience"],
            SigningCredentials = creds
        };

        var handler = new JwtSecurityTokenHandler();
        return handler.WriteToken(handler.CreateToken(tokenDescriptor));
    }

    public int? ValidateEmailVerificationToken(string token)
    {
        var secretKey = _config["JwtSettings:SecretKey"]!;
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));

        var handler = new JwtSecurityTokenHandler();
        try
        {
            var principal = handler.ValidateToken(token, new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = key,
                ValidateIssuer = true,
                ValidIssuer = _config["JwtSettings:Issuer"],
                ValidateAudience = true,
                ValidAudience = _config["JwtSettings:Audience"],
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            }, out _);

            var purpose = principal.FindFirstValue("purpose");
            if (purpose != "email_verification") return null;

            var userIdStr = principal.FindFirstValue(ClaimTypes.NameIdentifier);
            return int.TryParse(userIdStr, out var id) ? id : null;
        }
        catch
        {
            return null;
        }
    }
}