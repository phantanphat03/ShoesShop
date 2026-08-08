using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Services;

public class StatsService : IStatsService
{
    private readonly AppDbContext _context;

    public StatsService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ServiceResult<StatsResponseDto>> GetOverallStatsAsync()
    {
        int totalOrders = await _context.Orders.CountAsync();

        var completedStatuses = new[] { "COMPLETED", "PAID" };

        decimal totalRevenue = await _context.Orders
            .Where(o => completedStatuses.Contains(o.Status))
            .SumAsync(o => (decimal?)o.TotalPrice) ?? 0m;

        int pendingOrders = await _context.Orders.CountAsync(o => o.Status == "PENDING_PAYMENT" || o.Status == "PENDING");
        int completedOrders = await _context.Orders.CountAsync(o => completedStatuses.Contains(o.Status));
        int cancelledOrders = await _context.Orders.CountAsync(o => o.Status == "CANCELLED");

        var monthStart = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1);
        int newUsersThisMonth = await _context.Users.CountAsync(u => u.CreatedAt >= monthStart);

        double conversionRate = totalOrders > 0
            ? Math.Round((double)completedOrders / totalOrders * 100, 1)
            : 0.0;

        int totalUsers = await _context.Users.CountAsync();
        int totalProducts = await _context.Products.CountAsync();

        return ServiceResult<StatsResponseDto>.Success("GET_OVERALL_STATS_SUCCESS", new StatsResponseDto
        {
            TotalOrders = totalOrders,
            TotalRevenue = totalRevenue,
            TotalUsers = totalUsers,
            TotalProducts = totalProducts,
            CancelledOrders = cancelledOrders,
            NewUsersThisMonth = newUsersThisMonth,
            ConversionRate = conversionRate,
            PendingOrders = pendingOrders,
            CompletedOrders = completedOrders
        });
    }

    public async Task<ServiceResult<ChartDataResponseDto>> GetChartDataAsync(int days)
    {
        if (days < 7) days = 7;
        if (days > 90) days = 90;

        var since = DateTime.UtcNow.AddDays(-days);
        var completedStatuses = new[] { "COMPLETED", "PAID" };

        var revenueQuery = await _context.Orders
            .Where(o => completedStatuses.Contains(o.Status) && o.CreatedAt >= since)
            .GroupBy(o => o.CreatedAt.Date)
            .Select(g => new { Date = g.Key, Revenue = g.Sum(o => o.TotalPrice) })
            .OrderBy(r => r.Date)
            .ToListAsync();

        var revenueByDay = revenueQuery.Select(r => new RevenueByDayDto
        {
            Date = r.Date.ToString("yyyy-MM-dd"),
            Revenue = r.Revenue
        }).ToList();

        var topProducts = await _context.Products
            .OrderByDescending(p => p.SoldCount)
            .Take(5)
            .Select(p => new TopProductDto
            {
                Name = p.Name.Length > 30 ? p.Name.Substring(0, 30) + "..." : p.Name,
                Sold = p.SoldCount
            })
            .ToListAsync();

        var lowStock = await _context.Inventories
            .Include(i => i.Product)
            .Where(i => i.Quantity > 0 && i.Quantity < 5)
            .OrderBy(i => i.Quantity)
            .Take(10)
            .Select(i => new LowStockDto
            {
                ProductId = i.ProductId,
                Name = i.Product.Name,
                Size = i.Size,
                Quantity = i.Quantity
            })
            .ToListAsync();

        var brandRevenueQuery = await _context.OrderItems
            .Include(oi => oi.Order)
            .Include(oi => oi.Inventory).ThenInclude(inv => inv.Product).ThenInclude(p => p.Brand)
            .Where(oi => completedStatuses.Contains(oi.Order.Status) && oi.Order.CreatedAt >= since)
            .GroupBy(oi => oi.Inventory.Product.Brand.Name)
            .Select(g => new { Name = g.Key, Revenue = g.Sum(oi => oi.Price * oi.Quantity) })
            .OrderByDescending(r => r.Revenue)
            .Take(8)
            .ToListAsync();

        var brandRevenue = brandRevenueQuery.Select(r => new BrandRevenueDto
        {
            Name = r.Name,
            Revenue = r.Revenue
        }).ToList();

        return ServiceResult<ChartDataResponseDto>.Success("GET_CHART_DATA_SUCCESS", new ChartDataResponseDto
        {
            RevenueByDay = revenueByDay,
            TopProducts = topProducts,
            LowStock = lowStock,
            BrandRevenue = brandRevenue
        });
    }
}
