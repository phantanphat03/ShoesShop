using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[Route("api/v1/admin/inventory-report")]
[Authorize(Roles = "Admin")]
public class InventoryReportController : BaseApiController
{
    private readonly IInventoryService _inventoryService;

    public InventoryReportController(IInventoryService inventoryService)
    {
        _inventoryService = inventoryService;
    }

    [HttpGet]
    public async Task<IActionResult> GetInventoryReport(
        [FromQuery] string? filter = null,
        [FromQuery] string? search = null)
    {
        var result = await _inventoryService.GetInventoryReportAsync(filter, search);
        return HandleResult(result);
    }
}
