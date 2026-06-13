using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IRatingService
{
    Task<(bool IsSuccess, string Message, IEnumerable<RatingResponseDto>? Data)> GetByProductAsync(int productId);
    Task<(bool IsSuccess, string Message, RatingResponseDto? Data)> GetByUserProductAsync(int productId, int userId);
    Task<(bool IsSuccess, string Message, RatingResponseDto? Data)> CreateRatingAsync(int productId, RatingCreateDto dto, int userId);
    Task<(bool IsSuccess, string Message, RatingResponseDto? Data)> UpdateRatingAsync(int ratingId, RatingUpdateDto dto, int userId);
    Task<(bool IsSuccess, string Message)> DeleteRatingAsync(int ratingId, int userId);

    Task<(bool IsSuccess, string Message, PaginatedRatingResponse? Data)> GetAllRatingsAsync(int page, int limit, int? minRating);
    Task<(bool IsSuccess, string Message)> DeleteRatingAdminAsync(int ratingId);
}
