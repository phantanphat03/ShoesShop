using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class InventoriesController : BaseApiController
{
    private readonly IInventoryService _inventoryService;

    public InventoriesController(IInventoryService inventoryService)
    {
        _inventoryService = inventoryService;
    }

    [HttpGet("product/{productId}")]
    public async Task<IActionResult> GetInventories(int productId)
    {
        var result = await _inventoryService.GetInventoriesAsync(productId);
        return HandleResult(result);
    }

    [HttpPost("{productId}")]
    public async Task<IActionResult> CreateInventory(int productId, [FromBody] InventoryCreateDto data)
    {
        var result = await _inventoryService.CreateInventoryAsync(productId, data);
        return HandleResult(result);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateInventory(int id, [FromBody] InventoryCreateDto data)
    {
        var result = await _inventoryService.UpdateInventoryAsync(id, data);
        return HandleResult(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteInventory(int id)
    {
        var result = await _inventoryService.DeleteInventoryAsync(id);
        return HandleResult(result);
    }
}
