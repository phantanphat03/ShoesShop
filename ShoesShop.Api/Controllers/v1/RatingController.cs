using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[ApiController]
[Route("api/v1/[controller]")]
public class RatingsController : ControllerBase
{
    private readonly IRatingService _ratingService;

    public RatingsController(IRatingService ratingService)
    {
        _ratingService = ratingService;
    }

    [HttpGet("{productId:int}")]
    public async Task<IActionResult> GetRatings(int productId)
    {
        var result = await _ratingService.GetByProductAsync(productId);
        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [Authorize]
    [HttpGet("{productId:int}/me")]
    public async Task<IActionResult> GetMyRating(int productId)
    {
        var userId = User.GetUserId();
        var result = await _ratingService.GetByUserProductAsync(productId, userId);
        if (!result.IsSuccess)
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [Authorize]
    [HttpPost("{productId:int}")]
    public async Task<IActionResult> CreateRating(int productId, [FromBody] RatingCreateDto dto)
    {
        var userId = User.GetUserId();
        var result = await _ratingService.CreateRatingAsync(productId, dto, userId);
        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        return StatusCode(201, new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [Authorize]
    [HttpPut("{ratingId:int}")]
    public async Task<IActionResult> UpdateRating(int ratingId, [FromBody] RatingUpdateDto dto)
    {
        var userId = User.GetUserId();
        var result = await _ratingService.UpdateRatingAsync(ratingId, dto, userId);
        if (!result.IsSuccess)
        {
            if (result.Message.Contains("quyền"))
                return StatusCode(403, new { isSuccess = false, message = result.Message, data = (object?)null });
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });
        }

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [Authorize]
    [HttpDelete("{ratingId:int}")]
    public async Task<IActionResult> DeleteRating(int ratingId)
    {
        var userId = User.GetUserId();
        var result = await _ratingService.DeleteRatingAsync(ratingId, userId);
        if (!result.IsSuccess)
        {
            if (result.Message.Contains("quyền"))
                return StatusCode(403, new { isSuccess = false, message = result.Message, data = (object?)null });
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });
        }

        return NoContent();
    }
}
