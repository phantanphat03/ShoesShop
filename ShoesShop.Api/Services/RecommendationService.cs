using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Services;

public class RecommendationService : IRecommendationService
{
    private readonly AppDbContext _db;

    public RecommendationService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<ServiceResult<List<ProductResponse>>> GetRecommendationsAsync(int productId, int topN = 10)
    {
        var targetProduct = await _db.Products
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (targetProduct == null)
        {
            return ServiceResult<List<ProductResponse>>.Failure("PRODUCT_NOT_FOUND", ErrorType.NotFound);
        }

        var recommendations = await _db.Products
            .Include(p => p.Brand)
            .AsNoTracking()
            .Where(p => 
                p.ProductStatus == "ACTIVE" &&
                p.Id != productId &&
                p.BrandId == targetProduct.BrandId)
            .OrderByDescending(p => p.SoldCount)
            .ThenByDescending(p => p.CreatedAt)
            .Take(topN)
            .Select(p => new ProductResponse 
            {
                Id = p.Id,
                Name = p.Name,
                Slug = p.Slug,
                Description = p.Description,
                Material = p.Material,
                Warranty = p.Warranty,
                Price = p.Price,
                OriginalPrice = p.OriginalPrice,
                Discount = p.Discount,
                ImageURL = p.ImageURL,
                BrandId = p.BrandId,
                Brand = p.Brand != null ? p.Brand.Name : null,
                ProductStatus = p.ProductStatus,
                InStock = p.Inventories.Sum(i => i.Quantity) > 0,
                SoldCount = p.SoldCount,
                RatingAverage = p.RatingAverage,
                RatingCount = p.RatingCount
            })
            .ToListAsync();

        if (recommendations == null || !recommendations.Any())
        {
            return ServiceResult<List<ProductResponse>>.Success("GET_RECOMMENDATIONS_SUCCESS", new List<ProductResponse>());
        }

        return ServiceResult<List<ProductResponse>>.Success("GET_RECOMMENDATIONS_SUCCESS", recommendations);
    }
}
