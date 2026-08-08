using ShoesShop.Api.DTOs;
using ShoesShop.Api.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ShoesShop.Api.Interfaces;

public interface IProductService
{
    Task<ServiceResult<List<string>>> GetAvailableSizesAsync();
    Task<ServiceResult<PaginatedProductResponse>> GetProductsAsync(
        int page = 1,
        int limit = 10,
        string? search = null,
        List<int>? brandIds = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        string? sortBy = null,
        List<string>? sizes = null);
    Task<ServiceResult<ProductDetailResponse>> GetProductAsync(int productId);
    Task<ServiceResult<ProductDetailResponse>> GetProductBySlugAsync(string slug);
    Task<ServiceResult<ProductResponse>> CreateProductAsync(ProductCreateRequest request);
    Task<ServiceResult<ProductResponse>> UpdateProductAsync(int productId, ProductUpdateRequest request);
    Task<ServiceResult<object>> DeleteProductAsync(int productId);
    Task<ServiceResult<ProductResponse>> UpdateProductStatusAsync(int productId, Dictionary<string, string> payload);
}
