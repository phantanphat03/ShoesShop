using PayOS;
using PayOS.Models.V2.PaymentRequests;
using PayOS.Models.Webhooks;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Services;

public class PayOSService : IPayOSService
{
    private readonly PayOSClient _payOS;
    private readonly string _returnUrl;
    private readonly string _cancelUrl;

    public PayOSService(IConfiguration config)
    {
        var payosConfig = config.GetSection("PayOS");
        string clientId = payosConfig["ClientId"] ?? string.Empty;
        string apiKey = payosConfig["ApiKey"] ?? string.Empty;
        string checksumKey = payosConfig["ChecksumKey"] ?? string.Empty;

        _returnUrl = payosConfig["ReturnUrl"] ?? string.Empty;
        _cancelUrl = payosConfig["CancelUrl"] ?? string.Empty;

        _payOS = new PayOSClient(clientId, apiKey, checksumKey);
    }

    public async Task<ServiceResult<CreatePaymentLinkResponse>> CreatePaymentLink(int orderId, decimal amount, string orderCode)
    {
        var expiredTime = (int)(DateTimeOffset.UtcNow.ToUnixTimeSeconds() + 300);
        var description = string.IsNullOrEmpty(orderCode) ? $"Don hang {orderId}" : orderCode;
        if (description.Length > 25) description = description.Substring(0, 25);

        long uniquePayOsOrderCode = long.Parse(orderCode);

        var paymentData = new CreatePaymentLinkRequest
        {
            OrderCode = uniquePayOsOrderCode,
            Amount = (int)amount,
            Description = description,
            Items = new List<PaymentLinkItem>(),
            CancelUrl = _cancelUrl,
            ReturnUrl = _returnUrl,
            ExpiredAt = expiredTime
        };

        try
        {
            var result = await _payOS.PaymentRequests.CreateAsync(paymentData);
            return ServiceResult<CreatePaymentLinkResponse>.Success("PAYMENT_LINK_CREATED", result);
        }
        catch (Exception ex)
        {
            return ServiceResult<CreatePaymentLinkResponse>.Failure(ex.Message, ErrorType.InternalServerError);
        }
    }

    public async Task<ServiceResult<WebhookData>> VerifyPaymentWebhookData(Webhook webhookBody)
    {
        try
        {
            var result = await _payOS.Webhooks.VerifyAsync(webhookBody);
            return ServiceResult<WebhookData>.Success("WEBHOOK_VERIFIED", result);
        }
        catch (Exception ex)
        {
            return ServiceResult<WebhookData>.Failure(ex.Message, ErrorType.InternalServerError);
        }
    }

    public async Task<ServiceResult<PaymentLink>> GetPaymentLinkInformation(long orderCode)
    {
        try
        {
            var result = await _payOS.PaymentRequests.GetAsync(orderCode);
            return ServiceResult<PaymentLink>.Success("PAYMENT_LINK_FETCHED", result);
        }
        catch (Exception ex)
        {
            return ServiceResult<PaymentLink>.Failure(ex.Message, ErrorType.InternalServerError);
        }
    }
}
