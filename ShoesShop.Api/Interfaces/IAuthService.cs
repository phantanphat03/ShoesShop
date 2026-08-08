using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IAuthService
{
    Task<ServiceResult<object>> RegisterAsync(RegisterRequestDto request);
    Task<ServiceResult<AuthResponseDto>> LoginAsync(LoginRequestDto request);
    Task<ServiceResult<UserProfileDto>> GetMeAsync(int userId);
    Task<ServiceResult<UserProfileDto>> UpdateMeAsync(int userId, UpdateMeRequestDto request);
    Task<ServiceResult<object>> ChangePasswordAsync(int userId, ChangePasswordRequestDto request);
    Task<ServiceResult<object>> ForgotPasswordAsync(string email);
    Task<ServiceResult<object>> ResetPasswordAsync(ResetPasswordRequestDto request);
    Task<ServiceResult<VerifyEmailResultDto>> VerifyEmailAsync(string token);
    Task<ServiceResult<object>> ResendVerificationAsync(string email);
    Task<ServiceResult<AuthResponseDto>> GoogleLoginAsync(GoogleUserPayload payload);
    Task<ServiceResult<AuthResponseDto>> HandleGoogleCallbackAsync(string code, string redirectUri);
}
