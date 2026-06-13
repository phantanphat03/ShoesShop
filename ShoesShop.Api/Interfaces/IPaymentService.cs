using Microsoft.AspNetCore.Http;
using PayOS.Models.V2.PaymentRequests;
using PayOS.Models.Webhooks;

namespace ShoesShop.Api.Interfaces;

public interface IPayOSService
{
    Task<CreatePaymentLinkResponse> CreatePaymentLink(int orderId, decimal amount, string orderCode);
    Task<WebhookData> VerifyPaymentWebhookData(Webhook webhookBody);
    Task<PaymentLink> GetPaymentLinkInformation(long orderCode);
}

public interface IVNPayService
{
    string CreatePaymentUrl(string orderCode, decimal amount, string clientIp);
    bool VerifyReturnParams(IQueryCollection queryData);
}
