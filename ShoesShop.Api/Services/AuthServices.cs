using System.Text.Json;
using Google.Apis.Auth;
using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Interfaces;
using ShoesShop.Api.Models;

namespace ShoesShop.Api.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly ITokenService _tokenService;
    private readonly IEmailService _emailService;
    private readonly IConfiguration _config;
    private readonly IHttpClientFactory _httpClientFactory;

    public AuthService(AppDbContext context, ITokenService tokenService, IEmailService emailService, IConfiguration config, IHttpClientFactory httpClientFactory)
    {
        _context = context;
        _tokenService = tokenService;
        _emailService = emailService;
        _config = config;
        _httpClientFactory = httpClientFactory;
    }

    public async Task<ServiceResult<object>> RegisterAsync(RegisterRequestDto request)
    {
        var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        if (existingUser != null)
        {
            if (existingUser.IsVerified)
                return ServiceResult<object>.Failure("EMAIL_EXISTS_VERIFIED", ErrorType.Conflict);

            var resendToken = _tokenService.GenerateEmailVerificationToken(existingUser.Id);
            await _emailService.SendVerificationEmailAsync(existingUser.Email, resendToken);
            return ServiceResult<object>.Success("EMAIL_EXISTS_UNVERIFIED");
        }

        var userRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "User");
        if (userRole == null)
            return ServiceResult<object>.Failure("ROLE_NOT_FOUND", ErrorType.NotFound);

        var newUser = new User
        {
            Name = request.Name,
            Email = request.Email,
            Password = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Phone = request.Phone,
            Address = request.Address,
            RoleId = userRole.Id,
            IsVerified = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Users.Add(newUser);
        await _context.SaveChangesAsync();

        var verifyToken = _tokenService.GenerateEmailVerificationToken(newUser.Id);
        await _emailService.SendVerificationEmailAsync(newUser.Email, verifyToken);

        return ServiceResult<object>.Success("REGISTER_SUCCESS");
    }

    public async Task<ServiceResult<AuthResponseDto>> LoginAsync(LoginRequestDto request)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Email == request.Email);

        if (user == null || string.IsNullOrEmpty(user.Password) || !BCrypt.Net.BCrypt.Verify(request.Password, user.Password))
            return ServiceResult<AuthResponseDto>.Failure("INVALID_CREDENTIALS", ErrorType.Unauthorized);

        var accessToken = _tokenService.GenerateAccessToken(user);
        var refreshToken = _tokenService.GenerateRefreshToken();

        await _tokenService.SaveSessionAsync(user.Id, refreshToken, request.DeviceName, request.IpAddress);

        return ServiceResult<AuthResponseDto>.Success("LOGIN_SUCCESS", new AuthResponseDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            Message = "Đăng nhập thành công!"
        });
    }

    public async Task<ServiceResult<UserProfileDto>> GetMeAsync(int userId)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null)
            return ServiceResult<UserProfileDto>.Failure("USER_NOT_FOUND", ErrorType.NotFound);

        return ServiceResult<UserProfileDto>.Success("GET_ME_SUCCESS", MapToProfileDto(user));
    }

    public async Task<ServiceResult<UserProfileDto>> UpdateMeAsync(int userId, UpdateMeRequestDto request)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null)
            return ServiceResult<UserProfileDto>.Failure("USER_NOT_FOUND", ErrorType.NotFound);

        if (!string.IsNullOrWhiteSpace(request.Name))
            user.Name = request.Name;

        if (request.Phone != null)
            user.Phone = request.Phone;

        if (request.Address != null)
            user.Address = request.Address;

        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return ServiceResult<UserProfileDto>.Success("UPDATE_ME_SUCCESS", MapToProfileDto(user));
    }

    public async Task<ServiceResult<object>> ChangePasswordAsync(int userId, ChangePasswordRequestDto request)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return ServiceResult<object>.Failure("USER_NOT_FOUND", ErrorType.NotFound);

        if (string.IsNullOrEmpty(user.Password) || !BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.Password))
            return ServiceResult<object>.Failure("INCORRECT_PASSWORD", ErrorType.Unauthorized);

        user.Password = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return ServiceResult<object>.Success("CHANGE_PASSWORD_SUCCESS");
    }

    public async Task<ServiceResult<object>> ForgotPasswordAsync(string email)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);

        if (user == null)
            return ServiceResult<object>.Success("FORGOT_PASSWORD_SUCCESS");

        var resetToken = _tokenService.GeneratePasswordResetToken(user);
        await _emailService.SendResetPasswordEmailAsync(email, resetToken);

        return ServiceResult<object>.Success("FORGOT_PASSWORD_SUCCESS");
    }

    public async Task<ServiceResult<object>> ResetPasswordAsync(ResetPasswordRequestDto request)
    {
        var (userId, pwdHash) = _tokenService.ValidatePasswordResetToken(request.Token);
        if (userId == null)
            return ServiceResult<object>.Failure("INVALID_TOKEN", ErrorType.Unauthorized);

        var user = await _context.Users.FindAsync(userId.Value);
        if (user == null)
            return ServiceResult<object>.Failure("USER_NOT_FOUND", ErrorType.NotFound);

        var currentPwdFingerprint = user.Password.GetPasswordFingerprint();
        if (currentPwdFingerprint != pwdHash)
            return ServiceResult<object>.Failure("TOKEN_EXPIRED", ErrorType.Unauthorized);

        user.Password = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return ServiceResult<object>.Success("RESET_PASSWORD_SUCCESS");
    }

    public async Task<ServiceResult<VerifyEmailResultDto>> VerifyEmailAsync(string token)
    {
        var userId = _tokenService.ValidateEmailVerificationToken(token);
        if (userId == null)
            return ServiceResult<VerifyEmailResultDto>.Failure("INVALID_TOKEN", ErrorType.Unauthorized);

        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == userId.Value);
        if (user == null)
            return ServiceResult<VerifyEmailResultDto>.Failure("USER_NOT_FOUND", ErrorType.NotFound);

        if (!user.IsVerified)
        {
            user.IsVerified = true;
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        var accessToken = _tokenService.GenerateAccessToken(user);
        var refreshToken = _tokenService.GenerateRefreshToken();
        await _tokenService.SaveSessionAsync(user.Id, refreshToken, null, null);

        return ServiceResult<VerifyEmailResultDto>.Success("VERIFY_EMAIL_SUCCESS", new VerifyEmailResultDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken
        });
    }

    public async Task<ServiceResult<object>> ResendVerificationAsync(string email)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);

        if (user == null)
            return ServiceResult<object>.Success("RESEND_VERIFICATION_SUCCESS");

        if (user.IsVerified)
            return ServiceResult<object>.Failure("ALREADY_VERIFIED", ErrorType.Conflict);

        var verifyToken = _tokenService.GenerateEmailVerificationToken(user.Id);
        await _emailService.SendVerificationEmailAsync(user.Email, verifyToken);

        return ServiceResult<object>.Success("RESEND_VERIFICATION_SUCCESS");
    }

    public async Task<ServiceResult<AuthResponseDto>> GoogleLoginAsync(GoogleUserPayload payload)
    {
        var socialAccount = await _context.SocialAccounts
            .Include(sa => sa.User!.Role)
            .FirstOrDefaultAsync(sa => sa.Provider == "Google" && sa.ProviderAccountId == payload.Sub);

        User? user;

        if (socialAccount?.User != null)
        {
            user = socialAccount.User;
        }
        else
        {
            user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Email == payload.Email);

            if (user == null)
            {
                var userRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "User");
                if (userRole == null)
                    return ServiceResult<AuthResponseDto>.Failure("ROLE_NOT_FOUND", ErrorType.NotFound);

                user = new User
                {
                    Name = payload.Name,
                    Email = payload.Email,
                    IsVerified = true,
                    RoleId = userRole.Id,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow,
                };
                _context.Users.Add(user);
                await _context.SaveChangesAsync();
            }

            _context.SocialAccounts.Add(new SocialAccount
            {
                UserId = user.Id,
                Provider = "Google",
                ProviderAccountId = payload.Sub,
                AccessToken = string.Empty,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
            });
            await _context.SaveChangesAsync();

            if (user.Role == null)
                await _context.Entry(user).Reference(u => u.Role).LoadAsync();
        }

        var accessToken = _tokenService.GenerateAccessToken(user);
        var refreshToken = _tokenService.GenerateRefreshToken();
        await _tokenService.SaveSessionAsync(user.Id, refreshToken, "Google OAuth", null);

        return ServiceResult<AuthResponseDto>.Success("GOOGLE_LOGIN_SUCCESS", new AuthResponseDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            Message = "Đăng nhập Google thành công!"
        });
    }

    public async Task<ServiceResult<AuthResponseDto>> HandleGoogleCallbackAsync(string code, string redirectUri)
    {
        var clientId = _config["GoogleOAuth:ClientId"];
        var clientSecret = _config["GoogleOAuth:ClientSecret"];

        if (string.IsNullOrEmpty(clientId) || string.IsNullOrEmpty(clientSecret))
            return ServiceResult<AuthResponseDto>.Failure("Google OAuth config missing", ErrorType.InternalServerError);

        var http = _httpClientFactory.CreateClient();
        var tokenResponse = await http.PostAsync("https://oauth2.googleapis.com/token",
            new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["code"] = code,
                ["client_id"] = clientId,
                ["client_secret"] = clientSecret,
                ["redirect_uri"] = redirectUri,
                ["grant_type"] = "authorization_code"
            }));

        if (!tokenResponse.IsSuccessStatusCode)
            return ServiceResult<AuthResponseDto>.Failure("GOOGLE_TOKEN_FAILED", ErrorType.Unauthorized);

        using var tokenJson = JsonDocument.Parse(await tokenResponse.Content.ReadAsStringAsync());
        var idToken = tokenJson.RootElement.GetProperty("id_token").GetString();

        GoogleJsonWebSignature.Payload googlePayload;
        try
        {
            googlePayload = await GoogleJsonWebSignature.ValidateAsync(idToken!,
                new GoogleJsonWebSignature.ValidationSettings { Audience = new[] { clientId } });
        }
        catch
        {
            return ServiceResult<AuthResponseDto>.Failure("GOOGLE_INVALID_TOKEN", ErrorType.Unauthorized);
        }

        return await GoogleLoginAsync(new GoogleUserPayload
        {
            Sub = googlePayload.Subject,
            Email = googlePayload.Email,
            Name = googlePayload.Name ?? googlePayload.Email,
        });
    }

    private static UserProfileDto MapToProfileDto(User user) => new()
    {
        Id = user.Id,
        Name = user.Name,
        Email = user.Email,
        Phone = user.Phone,
        Address = user.Address,
        Role = user.Role?.Name ?? "User",
        IsVerified = user.IsVerified,
        CreatedAt = user.CreatedAt,
    };
}
