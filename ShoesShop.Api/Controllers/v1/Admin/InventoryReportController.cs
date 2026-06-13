using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;

namespace ShoesShop.Api.Controllers.v1.Admin;

[ApiController]
[Route("api/v1/admin/inventory-report")]
[Authorize(Roles = "Admin")]
public class InventoryReportController : ControllerBase
{
    private readonly AppDbContext _context;

    public InventoryReportController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetInventoryReport(
        [FromQuery] string? filter = null,
        [FromQuery] string? search = null)
    {
        var productsQuery = _context.Products
            .Include(p => p.Inventories)
            .Include(p => p.Brand)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            productsQuery = productsQuery.Where(p => p.Name.Contains(search));

        var products = await productsQuery.ToListAsync();

        var report = products.Select(p =>
        {
            var totalStock = p.Inventories.Sum(i => i.Quantity);
            var status = totalStock == 0 ? "out_of_stock"
                : p.Inventories.Any(i => i.Quantity < 5) || totalStock < 10 ? "low_stock"
                : "in_stock";

            return new
            {
                p.Id,
                p.Name,
                Brand = p.Brand?.Name ?? "",
                ImageURL = p.ImageURL,
                TotalStock = totalStock,
                Status = status,
                Sizes = p.Inventories
                    .OrderBy(i => i.Size)
                    .Select(i => new { i.Size, i.Quantity })
                    .ToList(),
            };
        }).ToList();

        if (filter == "out_of_stock")
            report = report.Where(p => p.Status == "out_of_stock").ToList();
        else if (filter == "low_stock")
            report = report.Where(p => p.Status == "low_stock").ToList();

        return Ok(new
        {
            isSuccess = true,
            message = "Thành công",
            data = new
            {
                Total = report.Count,
                OutOfStockCount = report.Count(p => p.Status == "out_of_stock"),
                LowStockCount = report.Count(p => p.Status == "low_stock"),
                Products = report,
            }
        });
    }
}
