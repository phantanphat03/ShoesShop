using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[Route("api/v1/[controller]")]
[Authorize]
public class OrdersController : BaseApiController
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
        return HandleResult(result, StatusCodes.Status201Created);
    }

    [HttpGet]
    public async Task<IActionResult> GetMyOrders()
    {
        var userId = User.GetUserId();
        var result = await _orderService.GetMyOrdersAsync(userId);
        return HandleResult(result);
    }

    [HttpGet("{orderIdOrCode}")]
    public async Task<IActionResult> GetOrderDetail(string orderIdOrCode)
    {
        var userId = User.GetUserId();
        var result = await _orderService.GetOrderDetailAsync(userId, orderIdOrCode);
        return HandleResult(result);
    }

    [HttpPut("{orderId}/cancel")]
    public async Task<IActionResult> CancelOrder(int orderId)
    {
        var userId = User.GetUserId();
        var result = await _orderService.CancelOrderAsync(userId, orderId);
        return HandleResult(result);
    }
}
