using ShoesShop.Api.DTOs;
using ShoesShop.Api.Models;

namespace ShoesShop.Api.Interfaces;

public interface IInventoryService
{
    Task<ServiceResult<IEnumerable<InventoryResponseDto>>> GetInventoriesAsync(int productId);
    Task<ServiceResult<InventoryResponseDto>> CreateInventoryAsync(int productId, InventoryCreateDto request);
    Task<ServiceResult<InventoryResponseDto>> UpdateInventoryAsync(int id, InventoryCreateDto request);
    Task<ServiceResult<object>> DeleteInventoryAsync(int id);
    Task<ServiceResult<object>> GetInventoryReportAsync(string? filter, string? search);
}