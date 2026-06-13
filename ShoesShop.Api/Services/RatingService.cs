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

    public async Task<(bool IsSuccess, string Message, IEnumerable<RatingResponseDto>? Data)> GetByProductAsync(int productId)
    {
        var ratings = await _context.Ratings
            .AsNoTracking()
            .Include(r => r.User)
            .Include(r => r.Product)
            .Where(r => r.ProductId == productId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        return (true, "Thành công", ratings.Select(MapToResponseDto));
    }

    public async Task<(bool IsSuccess, string Message, RatingResponseDto? Data)> GetByUserProductAsync(int productId, int userId)
    {
        var rating = await _context.Ratings
            .AsNoTracking()
            .Include(r => r.User)
            .Include(r => r.Product)
            .FirstOrDefaultAsync(r => r.ProductId == productId && r.UserId == userId);

        if (rating == null)
            return (false, "Bạn chưa đánh giá sản phẩm này", null);

        return (true, "Thành công", MapToResponseDto(rating));
    }

    public async Task<(bool IsSuccess, string Message, RatingResponseDto? Data)> CreateRatingAsync(int productId, RatingCreateDto dto, int userId)
    {
        var existingRating = await _context.Ratings
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.ProductId == productId && r.UserId == userId);

        if (existingRating != null)
            return (false, "Bạn đã đánh giá sản phẩm này rồi!", null);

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

        return (true, "Đánh giá thành công", MapToResponseDto(createdRating));
    }

    public async Task<(bool IsSuccess, string Message, RatingResponseDto? Data)> UpdateRatingAsync(int ratingId, RatingUpdateDto dto, int userId)
    {
        var rating = await _context.Ratings
            .Include(r => r.User)
            .Include(r => r.Product)
            .FirstOrDefaultAsync(r => r.Id == ratingId);

        if (rating == null)
            return (false, "Không tìm thấy đánh giá", null);

        if (rating.UserId != userId)
            return (false, "Bạn không có quyền chỉnh sửa đánh giá này", null);

        if (dto.RatingValue.HasValue)
            rating.RatingValue = dto.RatingValue.Value;

        if (dto.Comment != null)
            rating.Comment = dto.Comment;

        rating.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        if (dto.RatingValue.HasValue)
            await SyncProductStatsAsync(rating.ProductId);

        return (true, "Cập nhật đánh giá thành công", MapToResponseDto(rating));
    }

    public async Task<(bool IsSuccess, string Message)> DeleteRatingAsync(int ratingId, int userId)
    {
        var rating = await _context.Ratings.FirstOrDefaultAsync(r => r.Id == ratingId);
        if (rating == null)
            return (false, "Không tìm thấy đánh giá");

        if (rating.UserId != userId)
            return (false, "Bạn không có quyền xóa đánh giá này");

        int productId = rating.ProductId;
        _context.Ratings.Remove(rating);
        await _context.SaveChangesAsync();
        await SyncProductStatsAsync(productId);

        return (true, "Xóa đánh giá thành công");
    }

    public async Task<(bool IsSuccess, string Message, PaginatedRatingResponse? Data)> GetAllRatingsAsync(int page, int limit, int? minRating)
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

        return (true, "Thành công", new PaginatedRatingResponse
        {
            Total = total,
            Page = page,
            Limit = limit,
            Ratings = ratings.Select(MapToResponseDto).ToList()
        });
    }

    public async Task<(bool IsSuccess, string Message)> DeleteRatingAdminAsync(int ratingId)
    {
        var rating = await _context.Ratings.FirstOrDefaultAsync(r => r.Id == ratingId);
        if (rating == null)
            return (false, "Không tìm thấy đánh giá");

        int productId = rating.ProductId;
        _context.Ratings.Remove(rating);
        await _context.SaveChangesAsync();
        await SyncProductStatsAsync(productId);

        return (true, "Xóa đánh giá thành công");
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
