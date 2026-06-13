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

    public async Task<(bool IsSuccess, string Message, IEnumerable<InventoryResponseDto>? Data)> GetInventoriesAsync(int productId)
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

        return (true, "Thành công", inventories);
    }

    public async Task<(bool IsSuccess, string Message, InventoryResponseDto? Data)> CreateInventoryAsync(int productId, InventoryCreateDto request)
    {
        var exists = await _context.Inventories
            .AnyAsync(i => i.ProductId == productId && i.Size == request.Size);

        if (exists)
        {
            return (false, $"Size {request.Size} đã tồn tại cho sản phẩm này", null);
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

        return (true, "Tạo thành công", response);
    }

    public async Task<(bool IsSuccess, string Message, InventoryResponseDto? Data)> UpdateInventoryAsync(int id, InventoryCreateDto request)
    {
        var inventory = await _context.Inventories.FindAsync(id);
        if (inventory == null)
        {
            return (false, "Không tìm thấy inventory này", null);
        }

        if (inventory.Size != request.Size)
        {
            var exists = await _context.Inventories
                .AnyAsync(i => i.ProductId == inventory.ProductId && i.Size == request.Size);
            
            if (exists)
            {
                return (false, $"Size {request.Size} đã tồn tại cho sản phẩm này", null);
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

        return (true, "Cập nhật thành công", response);
    }

    public async Task<(bool IsSuccess, string Message)> DeleteInventoryAsync(int id)
    {
        var inventory = await _context.Inventories.FindAsync(id);
        if (inventory == null)
        {
            return (false, "Không tìm thấy inventory này");
        }

        _context.Inventories.Remove(inventory);
        await _context.SaveChangesAsync();

        return (true, "Xóa thành công");
    }
}