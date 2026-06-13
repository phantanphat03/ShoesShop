using ShoesShop.Api.Models;

namespace ShoesShop.Api.Interfaces;

public interface IBrandService
{
    Task<(bool IsSuccess, string Message, List<Brand>? Data)> GetBrandsAsync();
    Task<(bool IsSuccess, string Message, Brand? Data)> GetBrandAsync(int brandId);
    Task<(bool IsSuccess, string Message, Brand? Data)> CreateBrandAsync(string name);
    Task<(bool IsSuccess, string Message, Brand? Data)> UpdateBrandAsync(int brandId, string name);
    Task<(bool IsSuccess, string Message)> DeleteBrandAsync(int brandId);
}
