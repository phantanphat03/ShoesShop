using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class StatsController : BaseApiController
{
    private readonly IStatsService _statsService;

    public StatsController(IStatsService statsService)
    {
        _statsService = statsService;
    }

    [HttpGet]
    public async Task<IActionResult> GetStats()
    {
        var result = await _statsService.GetOverallStatsAsync();
        return HandleResult(result);
    }

    [HttpGet("charts")]
    public async Task<IActionResult> GetCharts([FromQuery] int days = 30)
    {
        var result = await _statsService.GetChartDataAsync(days);
        return HandleResult(result);
    }
}
