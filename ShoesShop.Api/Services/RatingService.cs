using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;
using ShoesShop.Api.Models;

namespace ShoesShop.Api.Services;

public class RatingService : IRatingService
{
    private readonly AppDbContext _context;

    public RatingService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ServiceResult<IEnumerable<RatingResponseDto>>> GetByProductAsync(int productId)
    {
        var ratings = await _context.Ratings
            .AsNoTracking()
            .Include(r => r.User)
            .Include(r => r.Product)
            .Where(r => r.ProductId == productId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        return ServiceResult<IEnumerable<RatingResponseDto>>.Success("GET_RATINGS_SUCCESS", ratings.Select(MapToResponseDto));
    }

    public async Task<ServiceResult<RatingResponseDto>> GetByUserProductAsync(int productId, int userId)
    {
        var rating = await _context.Ratings
            .AsNoTracking()
            .Include(r => r.User)
            .Include(r => r.Product)
            .FirstOrDefaultAsync(r => r.ProductId == productId && r.UserId == userId);

        if (rating == null)
            return ServiceResult<RatingResponseDto>.Failure("RATING_NOT_FOUND", ErrorType.NotFound);

        return ServiceResult<RatingResponseDto>.Success("GET_RATING_SUCCESS", MapToResponseDto(rating));
    }

    public async Task<ServiceResult<RatingResponseDto>> CreateRatingAsync(int productId, RatingCreateDto dto, int userId)
    {
        var existingRating = await _context.Ratings
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.ProductId == productId && r.UserId == userId);

        if (existingRating != null)
            return ServiceResult<RatingResponseDto>.Failure("RATING_EXISTS", ErrorType.Conflict);

        var rating = new Rating
        {
            UserId = userId,
            ProductId = productId,
            RatingValue = dto.RatingValue,
            Comment = dto.Comment,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Ratings.Add(rating);
        await _context.SaveChangesAsync();
        await SyncProductStatsAsync(productId);

        var createdRating = await _context.Ratings
            .AsNoTracking()
            .Include(r => r.User)
            .Include(r => r.Product)
            .FirstAsync(r => r.Id == rating.Id);

        return ServiceResult<RatingResponseDto>.Success("CREATE_RATING_SUCCESS", MapToResponseDto(createdRating));
    }

    public async Task<ServiceResult<RatingResponseDto>> UpdateRatingAsync(int ratingId, RatingUpdateDto dto, int userId)
    {
        var rating = await _context.Ratings
            .Include(r => r.User)
            .Include(r => r.Product)
            .FirstOrDefaultAsync(r => r.Id == ratingId);

        if (rating == null)
            return ServiceResult<RatingResponseDto>.Failure("RATING_NOT_FOUND", ErrorType.NotFound);

        if (rating.UserId != userId)
            return ServiceResult<RatingResponseDto>.Failure("NOT_AUTHORIZED", ErrorType.Forbidden);

        if (dto.RatingValue.HasValue)
            rating.RatingValue = dto.RatingValue.Value;

        if (dto.Comment != null)
            rating.Comment = dto.Comment;

        rating.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        if (dto.RatingValue.HasValue)
            await SyncProductStatsAsync(rating.ProductId);

        return ServiceResult<RatingResponseDto>.Success("UPDATE_RATING_SUCCESS", MapToResponseDto(rating));
    }

    public async Task<ServiceResult<object>> DeleteRatingAsync(int ratingId, int userId)
    {
        var rating = await _context.Ratings.FirstOrDefaultAsync(r => r.Id == ratingId);
        if (rating == null)
            return ServiceResult<object>.Failure("RATING_NOT_FOUND", ErrorType.NotFound);

        if (rating.UserId != userId)
            return ServiceResult<object>.Failure("NOT_AUTHORIZED", ErrorType.Forbidden);

        int productId = rating.ProductId;
        _context.Ratings.Remove(rating);
        await _context.SaveChangesAsync();
        await SyncProductStatsAsync(productId);

        return ServiceResult<object>.Success("DELETE_RATING_SUCCESS");
    }

    public async Task<ServiceResult<PaginatedRatingResponse>> GetAllRatingsAsync(int page, int limit, int? minRating)
    {
        var query = _context.Ratings
            .AsNoTracking()
            .Include(r => r.User)
            .Include(r => r.Product)
            .AsQueryable();

        if (minRating.HasValue)
            query = query.Where(r => r.RatingValue <= minRating.Value);

        int total = await query.CountAsync();
        var ratings = await query
            .OrderByDescending(r => r.CreatedAt)
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync();

        return ServiceResult<PaginatedRatingResponse>.Success("GET_ALL_RATINGS_SUCCESS", new PaginatedRatingResponse
        {
            Total = total,
            Page = page,
            Limit = limit,
            Ratings = ratings.Select(MapToResponseDto).ToList()
        });
    }

    public async Task<ServiceResult<object>> DeleteRatingAdminAsync(int ratingId)
    {
        var rating = await _context.Ratings.FirstOrDefaultAsync(r => r.Id == ratingId);
        if (rating == null)
            return ServiceResult<object>.Failure("RATING_NOT_FOUND", ErrorType.NotFound);

        int productId = rating.ProductId;
        _context.Ratings.Remove(rating);
        await _context.SaveChangesAsync();
        await SyncProductStatsAsync(productId);

        return ServiceResult<object>.Success("DELETE_RATING_SUCCESS");
    }

    private async Task SyncProductStatsAsync(int productId)
    {
        var product = await _context.Products.FirstOrDefaultAsync(p => p.Id == productId);
        if (product == null) return;

        var ratings = await _context.Ratings
            .AsNoTracking()
            .Where(r => r.ProductId == productId)
            .ToListAsync();

        product.RatingCount = ratings.Count;
        product.RatingAverage = ratings.Any() ? ratings.Average(r => r.RatingValue) : 0;

        _context.Products.Update(product);
        await _context.SaveChangesAsync();
    }

    private static RatingResponseDto MapToResponseDto(Rating r) => new()
    {
        Id = r.Id,
        RatingValue = r.RatingValue,
        Comment = r.Comment,
        CreatedAt = r.CreatedAt,
        UserId = r.UserId,
        UserName = r.User?.Name ?? "—",
        ProductId = r.ProductId,
        ProductName = r.Product?.Name ?? "—"
    };
}
