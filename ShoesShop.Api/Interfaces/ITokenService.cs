using ShoesShop.Api.DTOs;
using ShoesShop.Api.Models;

namespace ShoesShop.Api.Interfaces;

public interface ITokenService
{
    string GenerateAccessToken(User user);
    
    string GenerateRefreshToken();
    
    Task SaveSessionAsync(int userId, string refreshToken, string? deviceName, string? ipAddress);

    Task<AuthResponseDto?> RefreshAccessTokenAsync(string refreshToken);

    Task<bool> RevokeRefreshTokenAsync(string refreshToken);

    string GeneratePasswordResetToken(User user);

    (int? UserId, string? PwdHash) ValidatePasswordResetToken(string token);

    string GenerateEmailVerificationToken(int userId);

    int? ValidateEmailVerificationToken(string token);
}