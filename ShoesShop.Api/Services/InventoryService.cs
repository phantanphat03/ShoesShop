using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Models;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Services;

public class InventoryService : IInventoryService
{
    private readonly AppDbContext _context;

    public InventoryService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ServiceResult<IEnumerable<InventoryResponseDto>>> GetInventoriesAsync(int productId)
    {
        var inventories = await _context.Inventories
            .Where(i => i.ProductId == productId)
            .Select(i => new InventoryResponseDto
            {
                Id = i.Id,
                ProductId = i.ProductId,
                Size = i.Size,
                Quantity = i.Quantity
            })
            .ToListAsync();

        return ServiceResult<IEnumerable<InventoryResponseDto>>.Success("GET_INVENTORIES_SUCCESS", inventories);
    }

    public async Task<ServiceResult<InventoryResponseDto>> CreateInventoryAsync(int productId, InventoryCreateDto request)
    {
        var exists = await _context.Inventories
            .AnyAsync(i => i.ProductId == productId && i.Size == request.Size);

        if (exists)
        {
            return ServiceResult<InventoryResponseDto>.Failure("SIZE_EXISTS", ErrorType.Conflict);
        }

        var inventory = new Inventory
        {
            ProductId = productId,
            Size = request.Size,
            Quantity = request.Quantity
        };

        _context.Inventories.Add(inventory);
        await _context.SaveChangesAsync();

        var response = new InventoryResponseDto
        {
            Id = inventory.Id,
            ProductId = inventory.ProductId,
            Size = inventory.Size,
            Quantity = inventory.Quantity
        };

        return ServiceResult<InventoryResponseDto>.Success("CREATE_INVENTORY_SUCCESS", response);
    }

    public async Task<ServiceResult<InventoryResponseDto>> UpdateInventoryAsync(int id, InventoryCreateDto request)
    {
        var inventory = await _context.Inventories.FindAsync(id);
        if (inventory == null)
        {
            return ServiceResult<InventoryResponseDto>.Failure("INVENTORY_NOT_FOUND", ErrorType.NotFound);
        }

        if (inventory.Size != request.Size)
        {
            var exists = await _context.Inventories
                .AnyAsync(i => i.ProductId == inventory.ProductId && i.Size == request.Size);
            
            if (exists)
            {
                return ServiceResult<InventoryResponseDto>.Failure("SIZE_EXISTS", ErrorType.Conflict);
            }
        }

        inventory.Size = request.Size;
        inventory.Quantity = request.Quantity;

        _context.Inventories.Update(inventory);
        await _context.SaveChangesAsync();

        var response = new InventoryResponseDto
        {
            Id = inventory.Id,
            ProductId = inventory.ProductId,
            Size = inventory.Size,
            Quantity = inventory.Quantity
        };

        return ServiceResult<InventoryResponseDto>.Success("UPDATE_INVENTORY_SUCCESS", response);
    }

    public async Task<ServiceResult<object>> DeleteInventoryAsync(int id)
    {
        var inventory = await _context.Inventories.FindAsync(id);
        if (inventory == null)
        {
            return ServiceResult<object>.Failure("INVENTORY_NOT_FOUND", ErrorType.NotFound);
        }

        _context.Inventories.Remove(inventory);
        await _context.SaveChangesAsync();

        return ServiceResult<object>.Success("DELETE_INVENTORY_SUCCESS");
    }

    public async Task<ServiceResult<object>> GetInventoryReportAsync(string? filter, string? search)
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

        var resultData = new
        {
            Total = report.Count,
            OutOfStockCount = report.Count(p => p.Status == "out_of_stock"),
            LowStockCount = report.Count(p => p.Status == "low_stock"),
            Products = report,
        };

        return ServiceResult<object>.Success("GET_INVENTORY_REPORT_SUCCESS", resultData);
    }
}