using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpPost]
    public async Task<IActionResult> CreateOrder([FromBody] OrderCreateRequestDto request)
    {
        var userId = User.GetUserId();
        var result = await _orderService.CreateOrderAsync(userId, request);

        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return StatusCode(201, new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpGet]
    public async Task<IActionResult> GetMyOrders()
    {
        var userId = User.GetUserId();
        var result = await _orderService.GetMyOrdersAsync(userId);

        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpGet("{orderIdOrCode}")]
    public async Task<IActionResult> GetOrderDetail(string orderIdOrCode)
    {
        var userId = User.GetUserId();
        var result = await _orderService.GetOrderDetailAsync(userId, orderIdOrCode);

        if (!result.IsSuccess)
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpPut("{orderId}/cancel")]
    public async Task<IActionResult> CancelOrder(int orderId)
    {
        var userId = User.GetUserId();
        var result = await _orderService.CancelOrderAsync(userId, orderId);

        if (!result.IsSuccess)
        {
            if (result.Message.Contains("Không tìm thấy"))
                return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });
        }

        return Ok(new { isSuccess = true, message = result.Message, data = (object?)null });
    }
}
