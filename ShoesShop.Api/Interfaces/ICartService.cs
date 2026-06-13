using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface ICartService
{
    Task<(bool IsSuccess, string Message, CartResponseDto? Data)> GetMyCartAsync(int userId);
    Task<(bool IsSuccess, string Message, CartItemDto? Data)> AddItemAsync(int userId, int inventoryId, int quantity);
    Task<(bool IsSuccess, string Message, CartItemDto? Data)> UpdateItemAsync(int userId, int itemId, int quantity);
    Task<(bool IsSuccess, string Message)> DeleteItemAsync(int userId, int itemId);
    Task<(bool IsSuccess, string Message)> ClearCartAsync(int userId);
}