using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class OrdersController : BaseApiController
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllOrders(
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20,
        [FromQuery] string? status = null,
        [FromQuery] string? search = null,
        [FromQuery] string? dateFrom = null,
        [FromQuery] string? dateTo = null)
    {
        var result = await _orderService.GetAllOrdersAsync(page, limit, status, search, dateFrom, dateTo);
        return HandleResult(result);
    }

    [HttpGet("export")]
    public async Task<IActionResult> ExportOrdersCsv(
        [FromQuery] string? status = null,
        [FromQuery] string? search = null,
        [FromQuery] string? dateFrom = null,
        [FromQuery] string? dateTo = null)
    {
        var result = await _orderService.ExportOrdersCsvAsync(status, search, dateFrom, dateTo);
        if (!result.IsSuccess)
            return HandleResult(result);
        
        return File(result.Data!, "text/csv", "orders.csv");
    }

    [HttpPost("bulk-status")]
    public async Task<IActionResult> BulkUpdateStatus([FromBody] BulkUpdateStatusRequestDto request)
    {
        var result = await _orderService.BulkUpdateStatusAsync(request);
        return HandleResult(result);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetOrder(int id)
    {
        var result = await _orderService.GetAdminOrderDetailAsync(id);
        return HandleResult(result);
    }

    [HttpPut("{id:int}/status")]
    public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] UpdateStatusRequestDto request)
    {
        var result = await _orderService.UpdateOrderStatusAsync(id, request);
        return HandleResult(result);
    }

    [HttpPatch("{id:int}/note")]
    public async Task<IActionResult> UpdateOrderNote(int id, [FromBody] UpdateNoteRequestDto request)
    {
        var result = await _orderService.UpdateOrderNoteAsync(id, request);
        return HandleResult(result);
    }
}
