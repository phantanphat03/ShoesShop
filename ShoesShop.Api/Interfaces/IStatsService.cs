using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IStatsService
{
    Task<ServiceResult<StatsResponseDto>> GetOverallStatsAsync();
    Task<ServiceResult<ChartDataResponseDto>> GetChartDataAsync(int days);
}
