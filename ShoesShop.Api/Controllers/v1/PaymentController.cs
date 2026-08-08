using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PayOS.Models.Webhooks;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[Route("api/v1/[controller]")]
public class PaymentController : BaseApiController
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
            var result = await _orderService.HandlePayosWebhookAsync(body);
            if (result.IsSuccess)
                return Ok(new { success = true });
            
            return Ok(new { success = false, message = result.MessageCode });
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
        var result = await _orderService.CheckPayosStatusAsync(orderCode);
        return HandleResult(result);
    }

    [HttpPost("confirm-return")]
    public async Task<IActionResult> ConfirmPayosReturn([FromQuery] long orderCode)
    {
        var result = await _orderService.ConfirmPayosReturnAsync(orderCode);
        return HandleResult(result);
    }

    [HttpGet("vnpay-ipn")]
    [HttpPost("vnpay-ipn")]
    public async Task<IActionResult> VnpayIpn()
    {
        var result = await _orderService.HandleVnpayIpnAsync(Request.Query);
        if (!result.IsSuccess)
            return Ok(new { RspCode = "97", Message = "Invalid signature" });

        return Ok(new { RspCode = "00", Message = "Confirm Success" });
    }

    [HttpGet("vnpay-check/{orderCode}")]
    public async Task<IActionResult> CheckVnpayStatus(string orderCode)
    {
        var result = await _orderService.CheckVnpayStatusAsync(orderCode);
        return HandleResult(result);
    }

    [HttpPost("vnpay-confirm-return")]
    public async Task<IActionResult> VnpayConfirmReturn([FromBody] VnpayConfirmRequest request)
    {
        var result = await _orderService.VnpayConfirmReturnAsync(request.Params);
        return HandleResult(result);
    }
}

public class VnpayConfirmRequest
{
    public Dictionary<string, string> Params { get; set; } = new();
}
