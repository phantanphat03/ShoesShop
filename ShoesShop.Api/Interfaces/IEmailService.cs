using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IEmailService
{
    Task<ServiceResult<object>> SendVerificationEmailAsync(string email, string token);
    Task<ServiceResult<object>> SendResetPasswordEmailAsync(string email, string token);
}
