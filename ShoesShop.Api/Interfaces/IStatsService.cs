using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IStatsService
{
    Task<(bool IsSuccess, string Message, StatsResponseDto? Data)> GetOverallStatsAsync();
    Task<(bool IsSuccess, string Message, ChartDataResponseDto? Data)> GetChartDataAsync(int days);
}
