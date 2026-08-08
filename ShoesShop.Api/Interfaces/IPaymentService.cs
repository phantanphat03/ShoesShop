using Microsoft.AspNetCore.Http;
using PayOS.Models.V2.PaymentRequests;
using PayOS.Models.Webhooks;
using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IPayOSService
{
    Task<ServiceResult<CreatePaymentLinkResponse>> CreatePaymentLink(int orderId, decimal amount, string orderCode);
    Task<ServiceResult<WebhookData>> VerifyPaymentWebhookData(Webhook webhookBody);
    Task<ServiceResult<PaymentLink>> GetPaymentLinkInformation(long orderCode);
}

public interface IVNPayService
{
    ServiceResult<string> CreatePaymentUrl(string orderCode, decimal amount, string clientIp);
    ServiceResult<bool> VerifyReturnParams(IQueryCollection queryData);
}
