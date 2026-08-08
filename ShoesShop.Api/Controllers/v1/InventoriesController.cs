using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Services;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[Route("api/v1/[controller]")]
public class InventoriesController : BaseApiController
{
    private readonly IInventoryService _inventoryService;

    public InventoriesController(IInventoryService inventoryService) 
    {
        _inventoryService = inventoryService;
    }

    [HttpGet("{productId}")]
    public async Task<IActionResult> GetInventories(int productId)
    {
        var result = await _inventoryService.GetInventoriesAsync(productId);
        return HandleResult(result);
    }
}