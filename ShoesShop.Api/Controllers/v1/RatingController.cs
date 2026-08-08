using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[Route("api/v1/[controller]")]
public class RatingsController : BaseApiController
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
        return HandleResult(result);
    }

    [Authorize]
    [HttpGet("{productId:int}/me")]
    public async Task<IActionResult> GetMyRating(int productId)
    {
        var userId = User.GetUserId();
        var result = await _ratingService.GetByUserProductAsync(productId, userId);
        return HandleResult(result);
    }

    [Authorize]
    [HttpPost("{productId:int}")]
    public async Task<IActionResult> CreateRating(int productId, [FromBody] RatingCreateDto dto)
    {
        var userId = User.GetUserId();
        var result = await _ratingService.CreateRatingAsync(productId, dto, userId);
        return HandleResult(result);
    }

    [Authorize]
    [HttpPut("{ratingId:int}")]
    public async Task<IActionResult> UpdateRating(int ratingId, [FromBody] RatingUpdateDto dto)
    {
        var userId = User.GetUserId();
        var result = await _ratingService.UpdateRatingAsync(ratingId, dto, userId);
        return HandleResult(result);
    }

    [Authorize]
    [HttpDelete("{ratingId:int}")]
    public async Task<IActionResult> DeleteRating(int ratingId)
    {
        var userId = User.GetUserId();
        var result = await _ratingService.DeleteRatingAsync(ratingId, userId);
        return HandleResult(result);
    }
}
