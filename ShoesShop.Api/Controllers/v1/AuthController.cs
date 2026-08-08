using System.Text.Json;
using Google.Apis.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[Route("api/v1/[controller]")]
public class AuthController : BaseApiController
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
        return HandleResult(result);
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
    {
        var result = await _authService.LoginAsync(request);
        
        if (result.IsSuccess && result.Data != null)
        {
            var expiryDays = int.Parse(_config["JwtSettings:ExpiryDays"] ?? "7");
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Path = "/",
                Expires = DateTime.UtcNow.AddDays(expiryDays)
            };
            Response.Cookies.Append("refreshToken", result.Data.RefreshToken, cookieOptions);
        }

        return HandleResult(result);
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh()
    {
        var refreshToken = Request.Cookies["refreshToken"];
        var result = await _tokenService.RefreshAccessTokenAsync(refreshToken);
        return HandleResult(result);
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var refreshToken = Request.Cookies["refreshToken"];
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

        return HandleResult(ServiceResult<object>.Success("LOGOUT_SUCCESS"));
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> GetMe()
    {
        var userId = User.GetUserId();
        var result = await _authService.GetMeAsync(userId);
        return HandleResult(result);
    }

    [HttpPut("me")]
    [Authorize]
    public async Task<IActionResult> UpdateMe([FromBody] UpdateMeRequestDto request)
    {
        var userId = User.GetUserId();
        var result = await _authService.UpdateMeAsync(userId, request);
        return HandleResult(result);
    }

    [HttpPut("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequestDto request)
    {
        var userId = User.GetUserId();
        var result = await _authService.ChangePasswordAsync(userId, request);
        return HandleResult(result);
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto request)
    {
        var result = await _authService.ForgotPasswordAsync(request.Email);
        return HandleResult(result);
    }

    [HttpPut("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDto request)
    {
        var result = await _authService.ResetPasswordAsync(request);
        return HandleResult(result);
    }

    [HttpPost("verify-email")]
    public async Task<IActionResult> VerifyEmail([FromBody] VerifyEmailRequestDto request)
    {
        var result = await _authService.VerifyEmailAsync(request.Token);
        
        if (result.IsSuccess && result.Data != null && !string.IsNullOrEmpty(result.Data.RefreshToken))
        {
            var expiryDays = int.Parse(_config["JwtSettings:ExpiryDays"] ?? "7");
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Path = "/",
                Expires = DateTime.UtcNow.AddDays(expiryDays)
            };
            Response.Cookies.Append("refreshToken", result.Data.RefreshToken, cookieOptions);
            
            // To match existing structure, return only accessToken in the Data
            return HandleResult(result.Map(data => (object)new { accessToken = data.AccessToken }));
        }

        return HandleResult(result);
    }

    [HttpPost("resend-verification")]
    public async Task<IActionResult> ResendVerification([FromBody] DTOs.ResendVerificationRequestDto request)
    {
        var result = await _authService.ResendVerificationAsync(request.Email);
        return HandleResult(result);
    }

    [HttpPost("resend-reset-password")]
    public async Task<IActionResult> ResendResetPassword([FromBody] DTOs.ForgotPasswordRequestDto request)
    {
        var result = await _authService.ForgotPasswordAsync(request.Email);
        return HandleResult(result);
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
        [FromQuery] string? error)
    {
        var frontendUrl = _config["GoogleOAuth:FrontendUrl"] ?? "http://localhost:5173";

        if (!string.IsNullOrEmpty(error) || string.IsNullOrEmpty(code))
            return Redirect($"{frontendUrl}/login?error=google_cancelled");

        var redirectUri = GetCallbackUri();
        
        var result = await _authService.HandleGoogleCallbackAsync(code, redirectUri);

        if (!result.IsSuccess)
        {
            var errParam = result.MessageCode == "GOOGLE_TOKEN_FAILED" ? "google_token_failed" : 
                           result.MessageCode == "GOOGLE_INVALID_TOKEN" ? "google_invalid_token" : "google_failed";
            return Redirect($"{frontendUrl}/login?error={errParam}");
        }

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
