using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IAuthService
{
    Task<(bool IsSuccess, string Message)> RegisterAsync(RegisterRequestDto request);
    Task<(bool IsSuccess, string Message, AuthResponseDto? Data)> LoginAsync(LoginRequestDto request);
    Task<(bool IsSuccess, string Message, UserProfileDto? Data)> GetMeAsync(int userId);
    Task<(bool IsSuccess, string Message, UserProfileDto? Data)> UpdateMeAsync(int userId, UpdateMeRequestDto request);
    Task<(bool IsSuccess, string Message)> ChangePasswordAsync(int userId, ChangePasswordRequestDto request);
    Task<(bool IsSuccess, string Message)> ForgotPasswordAsync(string email);
    Task<(bool IsSuccess, string Message)> ResetPasswordAsync(ResetPasswordRequestDto request);
    Task<(bool IsSuccess, string Message, VerifyEmailResultDto? Data)> VerifyEmailAsync(string token);
    Task<(bool IsSuccess, string Message)> ResendVerificationAsync(string email);
    Task<(bool IsSuccess, string Message, AuthResponseDto? Data)> GoogleLoginAsync(GoogleUserPayload payload);
}
