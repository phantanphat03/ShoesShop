using ShoesShop.Api.DTOs;
using ShoesShop.Api.Models;

namespace ShoesShop.Api.Interfaces;

public interface IInventoryService
{
    Task<(bool IsSuccess, string Message, IEnumerable<InventoryResponseDto>? Data)> GetInventoriesAsync(int productId);
    Task<(bool IsSuccess, string Message, InventoryResponseDto? Data)> CreateInventoryAsync(int productId, InventoryCreateDto request);
    Task<(bool IsSuccess, string Message, InventoryResponseDto? Data)> UpdateInventoryAsync(int id, InventoryCreateDto request);
    Task<(bool IsSuccess, string Message)> DeleteInventoryAsync(int id);
}