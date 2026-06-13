using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PayOS.Models.Webhooks;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[ApiController]
[Route("api/v1/[controller]")]
public class PaymentController : ControllerBase
{
    private readonly IPayOSService _payosService;
    private readonly IVNPayService _vnpayService;
    private readonly IOrderService _orderService;
    private readonly ILogger<PaymentController> _logger;

    public PaymentController(
        IPayOSService payosService,
        IVNPayService vnpayService,
        IOrderService orderService,
        ILogger<PaymentController> logger)
    {
        _payosService = payosService;
        _vnpayService = vnpayService;
        _orderService = orderService;
        _logger = logger;
    }

    [HttpPost("payos-webhook")]
    public async Task<IActionResult> PayosWebhook([FromBody] Webhook body)
    {
        try
        {
            var webhookData = await _payosService.VerifyPaymentWebhookData(body);
            if (webhookData.Code == "00")
            {
                await _orderService.MarkOrderAsPaidAsync(webhookData.OrderCode.ToString());
            }
            return Ok(new { success = true });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xử lý PayOS webhook");
            return Ok(new { success = false, message = ex.Message });
        }
    }

    [HttpGet("check-status/{orderCode}")]
    public async Task<IActionResult> CheckPayosStatus(long orderCode)
    {
        var statusResult = await _orderService.GetOrderStatusByCodeAsync(orderCode.ToString());
        var status = statusResult.Data;
        if (status == null)
            return Ok(new { status = "NOT_FOUND" });

        if (status != "PENDING_PAYMENT")
            return Ok(new { status = status });

        try
        {
            var info = await _payosService.GetPaymentLinkInformation(orderCode);
            Console.WriteLine($"PayOS info for order {orderCode}: {info}");
            if (info == null)
                return Ok(new { status = status, payosStatus = "null_response" });

            var payosStatus = info.Status.ToString();
            _logger.LogInformation("PayOS status for order {OrderCode}: '{Status}'", orderCode, payosStatus);

            var paidStatuses = new[] { "paid", "completed", "approved", "received" };
            bool isPaid = paidStatuses.Contains(payosStatus.ToLowerInvariant());

            if (isPaid)
            {
                await _orderService.MarkOrderAsPaidAsync(orderCode.ToString());
                return Ok(new { status = "PAID", payosStatus = payosStatus });
            }
            return Ok(new { status = status, payosStatus = payosStatus });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi check status PayOS: {OrderCode}", orderCode);
            return Ok(new { status = status, payosStatus = "error", error = ex.Message });
        }
    }

    [HttpPost("confirm-return")]
    public async Task<IActionResult> ConfirmPayosReturn([FromQuery] long orderCode)
    {
        var statusResult = await _orderService.GetOrderStatusByCodeAsync(orderCode.ToString());
        var status = statusResult.Data;
        if (status == null)
            return Ok(new { confirmed = false });

        if (status == "PAID")
            return Ok(new { confirmed = true, status = "PAID" });

        if (status != "PENDING_PAYMENT")
            return Ok(new { confirmed = false });

        try
        {
            var info = await _payosService.GetPaymentLinkInformation(orderCode);
            if (info == null)
                return Ok(new { confirmed = false });

            var payosStatus = info.Status.ToString();
            _logger.LogInformation("PayOS confirm-return status for order {OrderCode}: '{Status}'", orderCode, payosStatus);

            var paidStatuses = new[] { "paid", "completed", "approved", "received" };
            bool isPaid = paidStatuses.Contains(payosStatus.ToLowerInvariant());

            if (isPaid)
            {
                await _orderService.MarkOrderAsPaidAsync(orderCode.ToString());
                return Ok(new { confirmed = true, status = "PAID", payosStatus = payosStatus });
            }
            return Ok(new { confirmed = false, payosStatus = payosStatus });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi confirm return PayOS: {OrderCode}", orderCode);
            return Ok(new { confirmed = false, error = ex.Message });
        }
    }

    [HttpGet("vnpay-ipn")]
    [HttpPost("vnpay-ipn")]
    public async Task<IActionResult> VnpayIpn()
    {
        var queryParams = Request.Query;
        if (!_vnpayService.VerifyReturnParams(queryParams))
            return Ok(new { RspCode = "97", Message = "Invalid signature" });

        string responseCode = queryParams["vnp_ResponseCode"].ToString();
        string orderCode = queryParams["vnp_TxnRef"].ToString();

        if (responseCode == "00" && !string.IsNullOrEmpty(orderCode))
            await _orderService.MarkOrderAsPaidAsync(orderCode);

        return Ok(new { RspCode = "00", Message = "Confirm Success" });
    }

    [HttpGet("vnpay-check/{orderCode}")]
    public async Task<IActionResult> CheckVnpayStatus(string orderCode)
    {
        var statusResult = await _orderService.GetOrderStatusByCodeAsync(orderCode);
        var status = statusResult.Data;
        if (status == null)
            return Ok(new { status = "NOT_FOUND" });
        return Ok(new { status = status });
    }

    [HttpPost("vnpay-confirm-return")]
    public async Task<IActionResult> VnpayConfirmReturn([FromBody] VnpayConfirmRequest request)
    {
        var queryParams = new QueryCollection(request.Params.ToDictionary(k => k.Key, v => new Microsoft.Extensions.Primitives.StringValues(v.Value)));

        if (!_vnpayService.VerifyReturnParams(queryParams))
            return Ok(new { confirmed = false, reason = "invalid_signature" });

        string responseCode = request.Params.ContainsKey("vnp_ResponseCode") ? request.Params["vnp_ResponseCode"] : "";
        string orderCode = request.Params.ContainsKey("vnp_TxnRef") ? request.Params["vnp_TxnRef"] : "";

        if (responseCode != "00")
            return Ok(new { confirmed = false, reason = $"vnpay_code:{responseCode}" });

        var statusResult = await _orderService.GetOrderStatusByCodeAsync(orderCode);
        var status = statusResult.Data;
        if (status == null)
            return Ok(new { confirmed = false, reason = "order_not_found" });

        if (status == "PAID")
            return Ok(new { confirmed = true, status = "PAID" });

        if (status == "PENDING_PAYMENT")
        {
            await _orderService.MarkOrderAsPaidAsync(orderCode);
            return Ok(new { confirmed = true, status = "PAID" });
        }

        return Ok(new { confirmed = false, reason = $"wrong_status:{status}" });
    }
}

public class VnpayConfirmRequest
{
    public Dictionary<string, string> Params { get; set; } = new();
}
