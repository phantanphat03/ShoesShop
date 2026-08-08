using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IRecommendationService
{
    Task<ServiceResult<List<ProductResponse>>> GetRecommendationsAsync(int productId, int topN = 10);
}
