using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ShoesShop.Api.DTOs;

public class RatingCreateDto
{
    [Required]
    [Range(1, 5, ErrorMessage = "Điểm đánh giá phải từ 1 đến 5")]
    public int RatingValue { get; set; }

    [StringLength(1000, ErrorMessage = "Bình luận không được vượt quá 1000 ký tự")]
    public string? Comment { get; set; }
}

public class RatingUpdateDto
{
    [Range(1, 5, ErrorMessage = "Điểm đánh giá phải từ 1 đến 5")]
    public int? RatingValue { get; set; }

    [StringLength(1000, ErrorMessage = "Bình luận không được vượt quá 1000 ký tự")]
    public string? Comment { get; set; }
}

public class RatingResponseDto
{
    public int Id { get; set; }
    public int RatingValue { get; set; }
    public string? Comment { get; set; }
    public DateTime CreatedAt { get; set; }
    public int UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
}

public class PaginatedRatingResponse
{
    public int Total { get; set; }
    public int Page { get; set; }
    public int Limit { get; set; }
    public List<RatingResponseDto> Ratings { get; set; } = new();
}
