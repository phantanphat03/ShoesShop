using ShoesShop.Api.DTOs;
using ShoesShop.Api.Models;

namespace ShoesShop.Api.Interfaces;

public interface IProductService
{
    Task<(bool IsSuccess, string Message, List<string>? Data)> GetAvailableSizesAsync();
    Task<(bool IsSuccess, string Message, PaginatedProductResponse? Data)> GetProductsAsync(
        int page = 1,
        int limit = 10,
        string? search = null,
        List<int>? brandIds = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        string? sortBy = null,
        List<string>? sizes = null);
    Task<(bool IsSuccess, string Message, Product? Data)> GetProductAsync(int productId);
    Task<(bool IsSuccess, string Message, Product? Data)> GetProductBySlugAsync(string slug);
    Task<(bool IsSuccess, string Message, Product? Data)> CreateProductAsync(ProductCreateRequest request);
    Task<(bool IsSuccess, string Message, Product? Data)> UpdateProductAsync(int productId, ProductUpdateRequest request);
    Task<(bool IsSuccess, string Message)> DeleteProductAsync(int productId);
    Task<(bool IsSuccess, string Message, Product? Data)> UpdateProductStatusAsync(int productId, string status);
}
