using System.Text.Json;
using Google.Apis.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[ApiController]
[Route("api/v1/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly ITokenService _tokenService;
    private readonly IConfiguration _config;

    public AuthController(IAuthService authService, ITokenService tokenService, IConfiguration config)
    {
        _authService = authService;
        _tokenService = tokenService;
        _config = config;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequestDto request)
    {
        var result = await _authService.RegisterAsync(request);
        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return StatusCode(201, new { isSuccess = true, message = result.Message, data = (object?)null });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
    {
        var result = await _authService.LoginAsync(request);
        if (!result.IsSuccess)
            return Unauthorized(new { isSuccess = false, message = result.Message, data = (object?)null });

        var expiryDays = int.Parse(_config["JwtSettings:ExpiryDays"] ?? "7");
        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.None,
            Path = "/",
            Expires = DateTime.UtcNow.AddDays(expiryDays)
        };
        Response.Cookies.Append("refreshToken", result.Data!.RefreshToken, cookieOptions);

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh()
    {
        var refreshToken = Request.Cookies["refreshToken"];
        if (string.IsNullOrEmpty(refreshToken))
            return Unauthorized(new { isSuccess = false, message = "Không tìm thấy refresh token trong cookie!", data = (object?)null });

        var result = await _tokenService.RefreshAccessTokenAsync(refreshToken);
        if (result == null)
            return Unauthorized(new { isSuccess = false, message = "Refresh token không hợp lệ hoặc đã hết hạn!", data = (object?)null });

        return Ok(new { isSuccess = true, message = "Làm mới token thành công!", data = result });
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var refreshToken = Request.Cookies["refreshToken"];
        if (!string.IsNullOrEmpty(refreshToken))
            await _tokenService.RevokeRefreshTokenAsync(refreshToken);

        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.None,
            Path = "/",
            Expires = DateTime.UtcNow.AddDays(-1)
        };
        Response.Cookies.Append("refreshToken", string.Empty, cookieOptions);

        return Ok(new { isSuccess = true, message = "Đã đăng xuất thành công.", data = (object?)null });
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> GetMe()
    {
        var userId = User.GetUserId();
        var result = await _authService.GetMeAsync(userId);
        if (!result.IsSuccess)
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpPut("me")]
    [Authorize]
    public async Task<IActionResult> UpdateMe([FromBody] UpdateMeRequestDto request)
    {
        var userId = User.GetUserId();
        var result = await _authService.UpdateMeAsync(userId, request);
        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpPut("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequestDto request)
    {
        var userId = User.GetUserId();
        var result = await _authService.ChangePasswordAsync(userId, request);
        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = (object?)null });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto request)
    {
        var result = await _authService.ForgotPasswordAsync(request.Email);
        return Ok(new { isSuccess = true, message = result.Message, data = (object?)null });
    }

    [HttpPut("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDto request)
    {
        var result = await _authService.ResetPasswordAsync(request);
        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = (object?)null });
    }

    [HttpPost("verify-email")]
    public async Task<IActionResult> VerifyEmail([FromBody] VerifyEmailRequestDto request)
    {
        var result = await _authService.VerifyEmailAsync(request.Token);
        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        var expiryDays = int.Parse(_config["JwtSettings:ExpiryDays"] ?? "7");
        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.None,
            Path = "/",
            Expires = DateTime.UtcNow.AddDays(expiryDays)
        };

        if (!string.IsNullOrEmpty(result.Data?.RefreshToken))
            Response.Cookies.Append("refreshToken", result.Data.RefreshToken, cookieOptions);

        return Ok(new { isSuccess = true, message = result.Message, data = new { accessToken = result.Data?.AccessToken } });
    }

    [HttpPost("resend-verification")]
    public async Task<IActionResult> ResendVerification([FromBody] DTOs.ResendVerificationRequestDto request)
    {
        var result = await _authService.ResendVerificationAsync(request.Email);
        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = (object?)null });
    }

    [HttpPost("resend-reset-password")]
    public async Task<IActionResult> ResendResetPassword([FromBody] DTOs.ForgotPasswordRequestDto request)
    {
        var result = await _authService.ForgotPasswordAsync(request.Email);
        return Ok(new { isSuccess = true, message = result.Message, data = (object?)null });
    }

    private string GetCallbackUri() =>
        _config["GoogleOAuth:CallbackUrl"]
        ?? Url.Action(nameof(GoogleCallback), "Auth", null, Request.Scheme, Request.Host.Value)!;

    [HttpGet("login/google")]
    public IActionResult LoginWithGoogle()
    {
        var clientId = _config["GoogleOAuth:ClientId"]!;
        var redirectUri = GetCallbackUri();
        var url = "https://accounts.google.com/o/oauth2/v2/auth" +
                  $"?client_id={Uri.EscapeDataString(clientId)}" +
                  $"&redirect_uri={Uri.EscapeDataString(redirectUri)}" +
                  $"&response_type=code" +
                  $"&scope={Uri.EscapeDataString("openid email profile")}" +
                  $"&access_type=offline" +
                  $"&prompt=select_account";

        return Redirect(url);
    }

    [HttpGet("google/callback")]
    public async Task<IActionResult> GoogleCallback(
        [FromQuery] string? code,
        [FromQuery] string? error,
        [FromServices] IHttpClientFactory httpClientFactory)
    {
        var frontendUrl = _config["GoogleOAuth:FrontendUrl"] ?? "http://localhost:5173";

        if (!string.IsNullOrEmpty(error) || string.IsNullOrEmpty(code))
            return Redirect($"{frontendUrl}/login?error=google_cancelled");

        var clientId = _config["GoogleOAuth:ClientId"]!;
        var clientSecret = _config["GoogleOAuth:ClientSecret"]!;
        var redirectUri = GetCallbackUri();

        var http = httpClientFactory.CreateClient();
        var tokenResponse = await http.PostAsync("https://oauth2.googleapis.com/token",
            new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["code"] = code,
                ["client_id"] = clientId,
                ["client_secret"] = clientSecret,
                ["redirect_uri"] = redirectUri,
                ["grant_type"] = "authorization_code"
            }));
        Console.WriteLine(await tokenResponse.Content.ReadAsStringAsync());
        if (!tokenResponse.IsSuccessStatusCode)
            return Redirect($"{frontendUrl}/login?error=google_token_failed");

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
            return Redirect($"{frontendUrl}/login?error=google_invalid_token");
        }

        var result = await _authService.GoogleLoginAsync(new GoogleUserPayload
        {
            Sub = googlePayload.Subject,
            Email = googlePayload.Email,
            Name = googlePayload.Name ?? googlePayload.Email,
        });

        if (!result.IsSuccess)
            return Redirect($"{frontendUrl}/login?error=google_failed");

        var expiryDays = int.Parse(_config["JwtSettings:ExpiryDays"] ?? "7");
        Response.Cookies.Append("refreshToken", result.Data!.RefreshToken, new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.None,
            Path = "/",
            Expires = DateTime.UtcNow.AddDays(expiryDays)
        });

        return Redirect($"{frontendUrl}/login?token={result.Data.AccessToken}");
    }
}
