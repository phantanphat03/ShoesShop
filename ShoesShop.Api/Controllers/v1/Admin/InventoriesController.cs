using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[ApiController]
[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class InventoriesController : ControllerBase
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
        if (!result.IsSuccess)
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpPost("{productId}")]
    public async Task<IActionResult> CreateInventory(int productId, [FromBody] InventoryCreateDto data)
    {
        var result = await _inventoryService.CreateInventoryAsync(productId, data);
        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return StatusCode(201, new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateInventory(int id, [FromBody] InventoryCreateDto data)
    {
        var result = await _inventoryService.UpdateInventoryAsync(id, data);
        if (!result.IsSuccess)
        {
            if (result.Message.Contains("Không tìm thấy"))
                return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });
        }

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteInventory(int id)
    {
        var result = await _inventoryService.DeleteInventoryAsync(id);
        if (!result.IsSuccess)
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

        return NoContent();
    }
}
