using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IRecommendationService
{
    Task<(bool IsSuccess, string Message, List<ProductResponse>? Data)> GetRecommendationsAsync(int productId, int topN = 10);
}
