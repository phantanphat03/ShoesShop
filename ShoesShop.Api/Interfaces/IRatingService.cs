using ShoesShop.Api.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ShoesShop.Api.Interfaces;

public interface IRatingService
{
    Task<ServiceResult<IEnumerable<RatingResponseDto>>> GetByProductAsync(int productId);
    Task<ServiceResult<RatingResponseDto>> GetByUserProductAsync(int productId, int userId);
    Task<ServiceResult<RatingResponseDto>> CreateRatingAsync(int productId, RatingCreateDto dto, int userId);
    Task<ServiceResult<RatingResponseDto>> UpdateRatingAsync(int ratingId, RatingUpdateDto dto, int userId);
    Task<ServiceResult<object>> DeleteRatingAsync(int ratingId, int userId);

    Task<ServiceResult<PaginatedRatingResponse>> GetAllRatingsAsync(int page, int limit, int? minRating);
    Task<ServiceResult<object>> DeleteRatingAdminAsync(int ratingId);
}
