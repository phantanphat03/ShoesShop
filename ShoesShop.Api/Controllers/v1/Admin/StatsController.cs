using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[ApiController]
[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class StatsController : ControllerBase
{
    private readonly IStatsService _statsService;

    public StatsController(IStatsService statsService)
    {
        _statsService = statsService;
    }

    [HttpGet]
    public async Task<ActionResult<StatsResponseDto>> GetStats()
    {
        var result = await _statsService.GetOverallStatsAsync();
        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpGet("charts")]
    public async Task<ActionResult<ChartDataResponseDto>> GetCharts([FromQuery] int days = 30)
    {
        if (days < 7) days = 7;
        if (days > 90) days = 90;

        var result = await _statsService.GetChartDataAsync(days);
        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }
}
