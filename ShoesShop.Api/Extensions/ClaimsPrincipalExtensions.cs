using System.Security.Claims;

namespace ShoesShop.Api.Extensions;

public static class ClaimsPrincipalExtensions
{
    public static int GetUserId(this ClaimsPrincipal user)
    {
        var claim = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        
        if (int.TryParse(claim, out var id))
        {
            return id;
        }

        throw new UnauthorizedAccessException("Token không hợp lệ hoặc không chứa thông tin User ID!");
    }
}