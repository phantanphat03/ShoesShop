using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class RatingsController : BaseApiController
{
    private readonly IRatingService _ratingService;

    public RatingsController(IRatingService ratingService)
    {
        _ratingService = ratingService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllRatings(
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20,
        [FromQuery(Name = "min_rating")] int? minRating = null)
    {
        var result = await _ratingService.GetAllRatingsAsync(page, limit, minRating);
        return HandleResult(result);
    }

    [HttpDelete("{ratingId:int}")]
    public async Task<IActionResult> DeleteRating(int ratingId)
    {
        var result = await _ratingService.DeleteRatingAdminAsync(ratingId);
        return HandleResult(result);
    }
}
