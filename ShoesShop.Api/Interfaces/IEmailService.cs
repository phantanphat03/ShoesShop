namespace ShoesShop.Api.Interfaces;

public interface IEmailService
{
    Task SendVerificationEmailAsync(string email, string token);
    Task SendResetPasswordEmailAsync(string email, string token);
}
