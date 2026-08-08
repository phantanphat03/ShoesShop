using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Models;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Services;

public class CartService : ICartService
{
    private readonly AppDbContext _context;

    public CartService(AppDbContext context)
    {
        _context = context;
    }

    private async Task<Cart> GetOrCreateCartAsync(int userId)
    {
        var cart = await _context.Carts.FirstOrDefaultAsync(c => c.UserId == userId);
        
        if (cart == null)
        {
            cart = new Cart { UserId = userId, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
            _context.Carts.Add(cart);
            await _context.SaveChangesAsync();
        }
        return cart;
    }

    public async Task<ServiceResult<CartResponseDto>> GetMyCartAsync(int userId)
    {
        var cart = await GetOrCreateCartAsync(userId);

        var cartItems = await _context.CartItems
            .Include(ci => ci.Inventory)
                .ThenInclude(i => i.Product)
            .Where(ci => ci.CartId == cart.Id)
            .Select(ci => new CartItemDto
            {
                Id = ci.Id,
                InventoryId = ci.InventoryId,
                Quantity = ci.Quantity,
                ProductName = ci.Inventory!.Product!.Name,
                ProductId = ci.Inventory.Product.Id,
                Slug = ci.Inventory.Product.Slug,
                Size = ci.Inventory.Size,
                Price = ci.Inventory.Product.Price,
                ImageURL = ci.Inventory.Product.ImageURL,
                StockAvailable = ci.Inventory.Quantity
            })
            .ToListAsync();

        var response = new CartResponseDto
        {
            CartId = cart.Id,
            Items = cartItems,
            TotalPrice = cartItems.Sum(i => i.Quantity * i.Price)
        };

        return ServiceResult<CartResponseDto>.Success("GET_CART_SUCCESS", response);
    }

    public async Task<ServiceResult<CartItemDto>> AddItemAsync(int userId, int inventoryId, int quantity)
    {
        var cart = await GetOrCreateCartAsync(userId);

        var inventory = await _context.Inventories.FindAsync(inventoryId);
        if (inventory == null)
            return ServiceResult<CartItemDto>.Failure("INVENTORY_NOT_FOUND", ErrorType.NotFound);

        if (quantity > inventory.Quantity)
            return ServiceResult<CartItemDto>.Failure("INSUFFICIENT_STOCK", ErrorType.Conflict);

        var existingItem = await _context.CartItems
            .FirstOrDefaultAsync(ci => ci.CartId == cart.Id && ci.InventoryId == inventoryId);

        if (existingItem != null)
        {
            var newQty = existingItem.Quantity + quantity;
            if (newQty > inventory.Quantity)
                return ServiceResult<CartItemDto>.Failure("EXCEED_STOCK_LIMIT", ErrorType.Conflict);

            existingItem.Quantity = newQty;
            _context.CartItems.Update(existingItem);
        }
        else
        {
            existingItem = new CartItem
            {
                CartId = cart.Id,
                InventoryId = inventoryId,
                Quantity = quantity
            };
            _context.CartItems.Add(existingItem);
        }

        cart.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return ServiceResult<CartItemDto>.Success("ADD_TO_CART_SUCCESS", new CartItemDto { Id = existingItem.Id, InventoryId = inventoryId, Quantity = existingItem.Quantity });
    }

    public async Task<ServiceResult<CartItemDto>> UpdateItemAsync(int userId, int itemId, int quantity)
    {
        var cart = await GetOrCreateCartAsync(userId);

        var item = await _context.CartItems.FirstOrDefaultAsync(ci => ci.Id == itemId && ci.CartId == cart.Id);
        if (item == null)
            return ServiceResult<CartItemDto>.Failure("CART_ITEM_NOT_FOUND", ErrorType.NotFound);

        if (quantity <= 0)
            return ServiceResult<CartItemDto>.Failure("INVALID_QUANTITY", ErrorType.Validation);

        var inventory = await _context.Inventories.FindAsync(item.InventoryId);
        if (inventory != null && quantity > inventory.Quantity)
            return ServiceResult<CartItemDto>.Failure("INSUFFICIENT_STOCK", ErrorType.Conflict);

        item.Quantity = quantity;
        cart.UpdatedAt = DateTime.UtcNow;
        
        _context.CartItems.Update(item);
        await _context.SaveChangesAsync();

        return ServiceResult<CartItemDto>.Success("UPDATE_CART_SUCCESS", new CartItemDto { Id = item.Id, InventoryId = item.InventoryId, Quantity = quantity });
    }

    public async Task<ServiceResult<object>> DeleteItemAsync(int userId, int itemId)
    {
        var cart = await GetOrCreateCartAsync(userId);

        var item = await _context.CartItems.FirstOrDefaultAsync(ci => ci.Id == itemId && ci.CartId == cart.Id);
        if (item == null)
            return ServiceResult<object>.Failure("CART_ITEM_NOT_FOUND", ErrorType.NotFound);

        _context.CartItems.Remove(item);
        cart.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return ServiceResult<object>.Success("DELETE_CART_ITEM_SUCCESS");
    }

    public async Task<ServiceResult<object>> ClearCartAsync(int userId)
    {
        var cart = await GetOrCreateCartAsync(userId);

        var items = await _context.CartItems.Where(ci => ci.CartId == cart.Id).ToListAsync();
        
        _context.CartItems.RemoveRange(items);
        cart.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return ServiceResult<object>.Success("CLEAR_CART_SUCCESS");
    }
}