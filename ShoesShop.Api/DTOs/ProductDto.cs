using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace ShoesShop.Api.DTOs;

public class ProductBaseDto
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Material { get; set; }
    public string? Warranty { get; set; }
    public decimal Price { get; set; }
    public decimal OriginalPrice { get; set; }
    public int Discount { get; set; }
    public string ImageURL { get; set; } = string.Empty;
    public int BrandId { get; set; }
}

public class ProductResponse : ProductBaseDto
{
    public int Id { get; set; }
    public string? Brand { get; set; }
    public string ProductStatus { get; set; } = "ACTIVE";
    public bool InStock { get; set; }
    public int SoldCount { get; set; }
    public double RatingAverage { get; set; }
    public int RatingCount { get; set; }
}

public class ImageResponse
{
    public int Id { get; set; }
    public string ImageURL { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
}

public class ProductDetailResponse : ProductResponse
{
    public List<ImageResponse> Images { get; set; } = new();
}

public class ProductCreateRequest : ProductBaseDto
{
}

public class ProductUpdateRequest : ProductBaseDto
{
}

public class PaginationDto
{
    public int TotalItems { get; set; }
    public int TotalPages { get; set; }
    public int CurrentPage { get; set; }
    public int Limit { get; set; }
}

public class PriceStatsDto
{
    public decimal MinPrice { get; set; }
    public decimal MaxPrice { get; set; }
}

public class PaginatedProductResponse
{
    public PriceStatsDto PriceStats { get; set; } = new();
    public List<ProductResponse> Data { get; set; } = new();
    public PaginationDto Pagination { get; set; } = new();
}
