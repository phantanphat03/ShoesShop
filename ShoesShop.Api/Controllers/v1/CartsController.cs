using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[Route("api/v1/[controller]")]
[Authorize]
public class CartsController : BaseApiController
{
    private readonly ICartService _cartService;

    public CartsController(ICartService cartService)
    {
        _cartService = cartService;
    }

    [HttpGet]
    public async Task<IActionResult> GetMyCart()
    {
        var userId = User.GetUserId();
        var result = await _cartService.GetMyCartAsync(userId);
        return HandleResult(result);
    }

    [HttpPost("items")]
    public async Task<IActionResult> AddItem([FromBody] CartItemRequestDto request)
    {
        var userId = User.GetUserId();
        var result = await _cartService.AddItemAsync(userId, request.InventoryId, request.Quantity);
        return HandleResult(result);
    }

    [HttpPut("items/{itemId}")]
    public async Task<IActionResult> UpdateItem(int itemId, [FromBody] CartItemRequestDto request)
    {
        var userId = User.GetUserId();
        var result = await _cartService.UpdateItemAsync(userId, itemId, request.Quantity);
        return HandleResult(result);
    }

    [HttpDelete("items/{itemId}")]
    public async Task<IActionResult> DeleteItem(int itemId)
    {
        var userId = User.GetUserId();
        var result = await _cartService.DeleteItemAsync(userId, itemId);
        return HandleResult(result);
    }

    [HttpDelete("clear")]
    public async Task<IActionResult> ClearCart()
    {
        var userId = User.GetUserId();
        var result = await _cartService.ClearCartAsync(userId);
        return HandleResult(result);
    }
}
