using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface ICartService
{
    Task<ServiceResult<CartResponseDto>> GetMyCartAsync(int userId);
    Task<ServiceResult<CartItemDto>> AddItemAsync(int userId, int inventoryId, int quantity);
    Task<ServiceResult<CartItemDto>> UpdateItemAsync(int userId, int itemId, int quantity);
    Task<ServiceResult<object>> DeleteItemAsync(int userId, int itemId);
    Task<ServiceResult<object>> ClearCartAsync(int userId);
}