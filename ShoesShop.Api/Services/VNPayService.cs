using System.Net;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Http;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Services;

public class VNPayService : IVNPayService
{
    private readonly IConfiguration _config;

    public VNPayService(IConfiguration config)
    {
        _config = config;
    }

    public ServiceResult<string> CreatePaymentUrl(string orderCode, decimal amount, string clientIp)
    {
        var vnpayConfig = _config.GetSection("VNPay");
        string tmnCode = vnpayConfig["TmnCode"] ?? string.Empty;
        string hashSecret = vnpayConfig["HashSecret"] ?? string.Empty;
        string url = vnpayConfig["Url"] ?? string.Empty;
        string returnUrl = vnpayConfig["ReturnUrl"] ?? string.Empty;

        var now = DateTimeOffset.UtcNow.ToOffset(TimeSpan.FromHours(7)).DateTime;
        var expire = now.AddMinutes(30);

        var vnp_Params = new SortedList<string, string>
        {
            { "vnp_Version", "2.1.0" },
            { "vnp_Command", "pay" },
            { "vnp_TmnCode", tmnCode },
            { "vnp_Amount", ((long)(amount * 100)).ToString() },
            { "vnp_CreateDate", now.ToString("yyyyMMddHHmmss") },
            { "vnp_CurrCode", "VND" },
            { "vnp_IpAddr", clientIp },
            { "vnp_Locale", "vn" },
            { "vnp_OrderInfo", $"ThanhToan{orderCode}" },
            { "vnp_OrderType", "billpayment" },
            { "vnp_ReturnUrl", returnUrl },
            { "vnp_TxnRef", orderCode },
            { "vnp_ExpireDate", expire.ToString("yyyyMMddHHmmss") }
        };

        var signData = string.Join("&", vnp_Params.Select(kv => $"{kv.Key}={WebUtility.UrlEncode(kv.Value)}"));
        var vnp_SecureHash = HmacSHA512(hashSecret, signData);

        var finalUrl = $"{url}?{signData}&vnp_SecureHash={vnp_SecureHash}";

        return ServiceResult<string>.Success("PAYMENT_URL_CREATED", finalUrl);
    }

    public ServiceResult<bool> VerifyReturnParams(IQueryCollection queryData)
    {
        var vnpayConfig = _config.GetSection("VNPay");
        string hashSecret = vnpayConfig["HashSecret"] ?? string.Empty;

        var receivedHash = queryData["vnp_SecureHash"].ToString();

        var signParams = new SortedList<string, string>();
        foreach (var kv in queryData)
        {
            if (kv.Key != "vnp_SecureHash" && kv.Key != "vnp_SecureHashType" && !string.IsNullOrEmpty(kv.Value))
                signParams.Add(kv.Key, kv.Value.ToString());
        }

        var signData = string.Join("&", signParams.Select(kv => $"{kv.Key}={WebUtility.UrlEncode(kv.Value)}"));
        var expectedHash = HmacSHA512(hashSecret, signData);

        var isValid = string.Equals(receivedHash, expectedHash, StringComparison.OrdinalIgnoreCase);
        return ServiceResult<bool>.Success("SIGNATURE_VERIFIED", isValid);
    }

    private string HmacSHA512(string key, string inputData)
    {
        var hash = new StringBuilder();
        byte[] keyBytes = Encoding.UTF8.GetBytes(key);
        byte[] inputBytes = Encoding.UTF8.GetBytes(inputData);
        using (var hmac = new HMACSHA512(keyBytes))
        {
            byte[] hashValue = hmac.ComputeHash(inputBytes);
            foreach (var theByte in hashValue)
                hash.Append(theByte.ToString("x2"));
        }
        return hash.ToString();
    }
}
