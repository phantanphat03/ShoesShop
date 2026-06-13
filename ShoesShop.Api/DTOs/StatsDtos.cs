using System.Collections.Generic;

namespace ShoesShop.Api.DTOs;

public class StatsResponseDto
{
    public int TotalOrders { get; set; }
    public decimal TotalRevenue { get; set; }
    public int TotalUsers { get; set; }
    public int TotalProducts { get; set; }
    public int CancelledOrders { get; set; }
    public int NewUsersThisMonth { get; set; }
    public double ConversionRate { get; set; }
    public int PendingOrders { get; set; }
    public int CompletedOrders { get; set; }
}

public class RevenueByDayDto
{
    public string Date { get; set; } = string.Empty;
    public decimal Revenue { get; set; }
}

public class TopProductDto
{
    public string Name { get; set; } = string.Empty;
    public int Sold { get; set; }
}

public class LowStockDto
{
    public int ProductId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Size { get; set; } = string.Empty;
    public int Quantity { get; set; }
}

public class BrandRevenueDto
{
    public string Name { get; set; } = string.Empty;
    public decimal Revenue { get; set; }
}

public class ChartDataResponseDto
{
    public List<RevenueByDayDto> RevenueByDay { get; set; } = new();
    public List<TopProductDto> TopProducts { get; set; } = new();
    public List<LowStockDto> LowStock { get; set; } = new();
    public List<BrandRevenueDto> BrandRevenue { get; set; } = new();
}
