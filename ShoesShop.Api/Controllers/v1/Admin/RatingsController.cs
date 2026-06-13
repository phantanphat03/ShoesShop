using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[ApiController]
[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class RatingsController : ControllerBase
{
    private readonly IRatingService _ratingService;

    public RatingsController(IRatingService ratingService)
    {
        _ratingService = ratingService;
    }

    [HttpGet]
    public async Task<ActionResult<PaginatedRatingResponse>> GetAllRatings(
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20,
        [FromQuery(Name = "min_rating")] int? minRating = null)
    {
        var result = await _ratingService.GetAllRatingsAsync(page, limit, minRating);
        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpDelete("{ratingId:int}")]
    public async Task<ActionResult> DeleteRating(int ratingId)
    {
        var result = await _ratingService.DeleteRatingAdminAsync(ratingId);
        if (!result.IsSuccess)
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

        return NoContent();
    }
}
