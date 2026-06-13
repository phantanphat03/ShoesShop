using System.Net;
using System.Net.Mail;

namespace ShoesShop.Api.Services;

public class EmailService : Interfaces.IEmailService
{
    private readonly IConfiguration _config;

    public EmailService(IConfiguration config)
    {
        _config = config;
    }

    private async Task SendEmailAsync(string toEmail, string subject, string htmlBody)
    {
        var mailServer = _config["EmailSettings:MailServer"];
        var mailPortStr = _config["EmailSettings:MailPort"];
        var mailPort = int.TryParse(mailPortStr, out var port) ? port : 587;
        var mailUsername = _config["EmailSettings:MailUsername"];
        var mailPassword = _config["EmailSettings:MailPassword"];
        var mailFrom = _config["EmailSettings:MailFrom"];

        if (string.IsNullOrEmpty(mailServer) || string.IsNullOrEmpty(mailUsername) || string.IsNullOrEmpty(mailPassword))
        {
            Console.WriteLine("[Email] Bỏ qua gửi email do chưa cấu hình đầy đủ EmailSettings trong appsettings.json");
            return;
        }

        using var client = new SmtpClient(mailServer, mailPort)
        {
            Credentials = new NetworkCredential(mailUsername, mailPassword),
            EnableSsl = true
        };

        var mailMessage = new MailMessage
        {
            From = new MailAddress(mailFrom ?? "no-reply@shoesshop.com"),
            Subject = subject,
            Body = htmlBody,
            IsBodyHtml = true
        };
        mailMessage.To.Add(toEmail);

        try
        {
            Console.WriteLine($"[Email] Sending to {toEmail}...");
            await client.SendMailAsync(mailMessage);
            Console.WriteLine("[Email] Sent successfully.");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[Email] Failed to send: {ex.Message}");
        }
    }

    public async Task SendVerificationEmailAsync(string email, string token)
    {
        var clientUrl = _config["EmailSettings:ClientUrl"] ?? "http://localhost:3000";
        var verifyUrl = $"{clientUrl}/verify-email?token={token}";

        var html = $@"
        <h3>Chào mừng bạn đến với ShoesShop!</h3>
        <p>Vui lòng nhấn vào nút bên dưới để xác thực tài khoản:</p>
        <a href=""{verifyUrl}""
           style=""background:#1e293b;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;display:inline-block;margin:10px 0;"">
          Xác thực ngay
        </a>
        <p>Link có hiệu lực trong <strong>60 phút</strong>.</p>";

        await SendEmailAsync(email, "Xác thực tài khoản ShoesShop", html);
    }

    public async Task SendResetPasswordEmailAsync(string email, string token)
    {
        var clientUrl = _config["EmailSettings:ClientUrl"] ?? "http://localhost:3000";
        var resetUrl = $"{clientUrl}/reset-password?token={token}";

        var html = $@"
        <h3>Yêu cầu đặt lại mật khẩu</h3>
        <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.</p>
        <a href=""{resetUrl}""
           style=""background:#dc2626;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;display:inline-block;margin:10px 0;"">
          Đặt lại mật khẩu
        </a>
        <p style=""color:#dc2626;"">Nếu bạn không thực hiện yêu cầu này, hãy bỏ qua email này.</p>
        <p>Link có hiệu lực trong <strong>15 phút</strong>.</p>";

        await SendEmailAsync(email, "Yêu cầu khôi phục mật khẩu ShoesShop", html);
    }
}
