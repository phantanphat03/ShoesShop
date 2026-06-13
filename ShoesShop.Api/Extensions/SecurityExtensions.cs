using System.Security.Cryptography;
using System.Text;

namespace ShoesShop.Api.Extensions;

public static class SecurityExtensions
{
    public static string GetPasswordFingerprint(this string? passwordHash)
    {
        if (string.IsNullOrEmpty(passwordHash)) return "";
        var bytes = Encoding.UTF8.GetBytes(passwordHash);
        var hash = SHA256.HashData(bytes);
        return Convert.ToBase64String(hash);
    }
}
