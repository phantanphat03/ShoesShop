using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
public class CartsController : ControllerBase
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

        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpPost("items")]
    public async Task<IActionResult> AddItem([FromBody] CartItemRequestDto request)
    {
        var userId = User.GetUserId();
        var result = await _cartService.AddItemAsync(userId, request.InventoryId, request.Quantity);

        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return StatusCode(201, new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpPut("items/{itemId}")]
    public async Task<IActionResult> UpdateItem(int itemId, [FromBody] CartItemRequestDto request)
    {
        var userId = User.GetUserId();
        var result = await _cartService.UpdateItemAsync(userId, itemId, request.Quantity);

        if (!result.IsSuccess)
        {
            if (result.Message.Contains("Không tìm thấy"))
                return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });
        }

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpDelete("items/{itemId}")]
    public async Task<IActionResult> DeleteItem(int itemId)
    {
        var userId = User.GetUserId();
        var result = await _cartService.DeleteItemAsync(userId, itemId);

        if (!result.IsSuccess)
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

        return NoContent();
    }

    [HttpDelete("clear")]
    public async Task<IActionResult> ClearCart()
    {
        var userId = User.GetUserId();
        var result = await _cartService.ClearCartAsync(userId);

        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = (object?)null });
    }
}
