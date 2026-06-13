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

    public AuthService(AppDbContext context, ITokenService tokenService, IEmailService emailService)
    {
        _context = context;
        _tokenService = tokenService;
        _emailService = emailService;
    }

    public async Task<(bool IsSuccess, string Message)> RegisterAsync(RegisterRequestDto request)
    {
        var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        if (existingUser != null)
        {
            if (existingUser.IsVerified)
                return (false, "Email này đã được đăng ký và xác thực. Vui lòng đăng nhập!");

            var resendToken = _tokenService.GenerateEmailVerificationToken(existingUser.Id);
            await _emailService.SendVerificationEmailAsync(existingUser.Email, resendToken);
            return (true, "Email này đã đăng ký nhưng chưa xác thực. Chúng tôi đã gửi lại email xác nhận, vui lòng kiểm tra hộp thư.");
        }

        var userRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "User");
        if (userRole == null)
            return (false, "Lỗi hệ thống: Chưa khởi tạo quyền User trong Database!");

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

        return (true, "Đăng ký thành công! Vui lòng kiểm tra email để xác thực tài khoản.");
    }

    public async Task<(bool IsSuccess, string Message, AuthResponseDto? Data)> LoginAsync(LoginRequestDto request)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Email == request.Email);

        if (user == null || string.IsNullOrEmpty(user.Password) || !BCrypt.Net.BCrypt.Verify(request.Password, user.Password))
            return (false, "Email hoặc mật khẩu không chính xác!", null);

        var accessToken = _tokenService.GenerateAccessToken(user);
        var refreshToken = _tokenService.GenerateRefreshToken();

        await _tokenService.SaveSessionAsync(user.Id, refreshToken, request.DeviceName, request.IpAddress);

        return (true, "Đăng nhập thành công!", new AuthResponseDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            Message = "Đăng nhập thành công!"
        });
    }

    public async Task<(bool IsSuccess, string Message, UserProfileDto? Data)> GetMeAsync(int userId)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null)
            return (false, "Không tìm thấy người dùng!", null);

        return (true, "Thành công", MapToProfileDto(user));
    }

    public async Task<(bool IsSuccess, string Message, UserProfileDto? Data)> UpdateMeAsync(int userId, UpdateMeRequestDto request)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null)
            return (false, "Không tìm thấy người dùng!", null);

        if (!string.IsNullOrWhiteSpace(request.Name))
            user.Name = request.Name;

        if (request.Phone != null)
            user.Phone = request.Phone;

        if (request.Address != null)
            user.Address = request.Address;

        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return (true, "Cập nhật thông tin thành công!", MapToProfileDto(user));
    }

    public async Task<(bool IsSuccess, string Message)> ChangePasswordAsync(int userId, ChangePasswordRequestDto request)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            return (false, "Không tìm thấy người dùng!");

        if (string.IsNullOrEmpty(user.Password) || !BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.Password))
            return (false, "Mật khẩu hiện tại không chính xác!");

        user.Password = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return (true, "Đổi mật khẩu thành công!");
    }

    public async Task<(bool IsSuccess, string Message)> ForgotPasswordAsync(string email)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);

        if (user == null)
            return (true, "Nếu email tồn tại, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu.");

        var resetToken = _tokenService.GeneratePasswordResetToken(user);
        await _emailService.SendResetPasswordEmailAsync(email, resetToken);

        return (true, "Nếu email tồn tại, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu.");
    }

    public async Task<(bool IsSuccess, string Message)> ResetPasswordAsync(ResetPasswordRequestDto request)
    {
        var (userId, pwdHash) = _tokenService.ValidatePasswordResetToken(request.Token);
        if (userId == null)
            return (false, "Token không hợp lệ hoặc đã hết hạn!");

        var user = await _context.Users.FindAsync(userId.Value);
        if (user == null)
            return (false, "Không tìm thấy người dùng!");

        var currentPwdFingerprint = user.Password.GetPasswordFingerprint();
        if (currentPwdFingerprint != pwdHash)
            return (false, "Token này đã được sử dụng trước đó hoặc không hợp lệ!");

        user.Password = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return (true, "Đặt lại mật khẩu thành công! Vui lòng đăng nhập lại.");
    }

    public async Task<(bool IsSuccess, string Message, VerifyEmailResultDto? Data)> VerifyEmailAsync(string token)
    {
        var userId = _tokenService.ValidateEmailVerificationToken(token);
        if (userId == null)
            return (false, "Link xác thực không hợp lệ hoặc đã hết hạn!", null);

        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == userId.Value);
        if (user == null)
            return (false, "Không tìm thấy người dùng!", null);

        if (!user.IsVerified)
        {
            user.IsVerified = true;
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        var accessToken = _tokenService.GenerateAccessToken(user);
        var refreshToken = _tokenService.GenerateRefreshToken();
        await _tokenService.SaveSessionAsync(user.Id, refreshToken, null, null);

        return (true, "Xác thực tài khoản thành công! Bạn đã đăng nhập tự động.", new VerifyEmailResultDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken
        });
    }

    public async Task<(bool IsSuccess, string Message)> ResendVerificationAsync(string email)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);

        if (user == null)
            return (true, "Nếu email tồn tại, bạn sẽ nhận được email xác thực.");

        if (user.IsVerified)
            return (false, "Tài khoản đã được xác thực.");

        var verifyToken = _tokenService.GenerateEmailVerificationToken(user.Id);
        await _emailService.SendVerificationEmailAsync(user.Email, verifyToken);

        return (true, "Email xác thực đã được gửi lại. Vui lòng kiểm tra hộp thư.");
    }

    public async Task<(bool IsSuccess, string Message, AuthResponseDto? Data)> GoogleLoginAsync(GoogleUserPayload payload)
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
                    return (false, "Lỗi hệ thống: Chưa khởi tạo quyền User!", null);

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

        return (true, "Đăng nhập Google thành công!", new AuthResponseDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            Message = "Đăng nhập Google thành công!"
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
