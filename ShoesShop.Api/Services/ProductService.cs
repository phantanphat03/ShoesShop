using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;
using ShoesShop.Api.Models;

namespace ShoesShop.Api.Services;

public class ProductService : IProductService
{
    private readonly AppDbContext _context;

    public ProductService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ServiceResult<List<string>>> GetAvailableSizesAsync()
    {
        var sizes = await _context.Inventories
            .AsNoTracking()
            .Select(i => i.Size)
            .Distinct()
            .OrderBy(s => s)
            .ToListAsync();
        return ServiceResult<List<string>>.Success("GET_SIZES_SUCCESS", sizes);
    }

    public async Task<ServiceResult<PaginatedProductResponse>> GetProductsAsync(
        int page = 1,
        int limit = 10,
        string? search = null,
        List<int>? brandIds = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        string? sortBy = null,
        List<string>? sizes = null)
    {
        var query = _context.Products
            .AsNoTracking()
            .Include(p => p.Brand)
            .Include(p => p.Inventories)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var trimmed = search.Trim();
            query = query.Where(p => p.Name.Contains(trimmed) || (p.Description ?? string.Empty).Contains(trimmed));
        }

        if (brandIds != null && brandIds.Any())
            query = query.Where(p => brandIds.Contains(p.BrandId));

        if (minPrice.HasValue)
            query = query.Where(p => p.Price >= minPrice.Value);

        if (maxPrice.HasValue)
            query = query.Where(p => p.Price <= maxPrice.Value);

        if (sizes != null && sizes.Any())
            query = query.Where(p => p.Inventories.Any(i => sizes.Contains(i.Size)));

        query = sortBy?.ToLowerInvariant() switch
        {
            "newest"     => query.OrderByDescending(p => p.CreatedAt),
            "oldest"     => query.OrderBy(p => p.CreatedAt),
            "price_asc"  => query.OrderBy(p => p.Price),
            "price_desc" => query.OrderByDescending(p => p.Price),
            "name_asc"   => query.OrderBy(p => p.Name),
            "name_desc"  => query.OrderByDescending(p => p.Name),
            _            => query.OrderByDescending(p => p.CreatedAt),
        };

        var totalItems = await query.CountAsync();
        var totalPages = (int)Math.Ceiling(totalItems / (double)limit);
        var priceStats = new PriceStatsDto();

        if (totalItems > 0)
        {
            priceStats.MinPrice = await query.MinAsync(p => p.Price);
            priceStats.MaxPrice = await query.MaxAsync(p => p.Price);
        }

        var products = await query
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync();

        return ServiceResult<PaginatedProductResponse>.Success("GET_PRODUCTS_SUCCESS", new PaginatedProductResponse
        {
            PriceStats = priceStats,
            Data = products.Select(MapToProductResponse).ToList(),
            Pagination = new PaginationDto
            {
                TotalItems = totalItems,
                TotalPages = totalPages,
                CurrentPage = page,
                Limit = limit,
            }
        });
    }

    public async Task<ServiceResult<ProductDetailResponse>> GetProductAsync(int productId)
    {
        var product = await _context.Products
            .AsNoTracking()
            .Include(p => p.Brand)
            .Include(p => p.Images)
            .Include(p => p.Inventories)
            .FirstOrDefaultAsync(p => p.Id == productId);

        if (product == null)
            return ServiceResult<ProductDetailResponse>.Failure("PRODUCT_NOT_FOUND", ErrorType.NotFound);

        return ServiceResult<ProductDetailResponse>.Success("GET_PRODUCT_SUCCESS", MapToProductDetailResponse(product));
    }

    public async Task<ServiceResult<ProductDetailResponse>> GetProductBySlugAsync(string slug)
    {
        var product = await _context.Products
            .AsNoTracking()
            .Include(p => p.Brand)
            .Include(p => p.Images)
            .Include(p => p.Inventories)
            .FirstOrDefaultAsync(p => p.Slug == slug);

        if (product == null)
            return ServiceResult<ProductDetailResponse>.Failure("PRODUCT_NOT_FOUND", ErrorType.NotFound);

        return ServiceResult<ProductDetailResponse>.Success("GET_PRODUCT_SUCCESS", MapToProductDetailResponse(product));
    }

    public async Task<ServiceResult<ProductResponse>> CreateProductAsync(ProductCreateRequest request)
    {
        if (!await _context.Brands.AnyAsync(b => b.Id == request.BrandId))
            return ServiceResult<ProductResponse>.Failure("BRAND_NOT_FOUND", ErrorType.NotFound);

        var product = new Product
        {
            Name = request.Name.Trim(),
            Slug = request.Slug.Trim(),
            Description = request.Description,
            Material = request.Material,
            Warranty = request.Warranty,
            Price = request.Price,
            OriginalPrice = request.OriginalPrice,
            Discount = request.Discount,
            ImageURL = request.ImageURL,
            BrandId = request.BrandId,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
            ProductStatus = "ACTIVE"
        };

        _context.Products.Add(product);
        await _context.SaveChangesAsync();
        return ServiceResult<ProductResponse>.Success("CREATE_PRODUCT_SUCCESS", MapToProductResponse(product));
    }

    public async Task<ServiceResult<ProductResponse>> UpdateProductAsync(int productId, ProductUpdateRequest request)
    {
        var product = await _context.Products.FindAsync(productId);
        if (product == null)
            return ServiceResult<ProductResponse>.Failure("PRODUCT_NOT_FOUND", ErrorType.NotFound);

        if (!await _context.Brands.AnyAsync(b => b.Id == request.BrandId))
            return ServiceResult<ProductResponse>.Failure("BRAND_NOT_FOUND", ErrorType.NotFound);

        product.Name = request.Name.Trim();
        product.Slug = request.Slug.Trim();
        product.Description = request.Description;
        product.Material = request.Material;
        product.Warranty = request.Warranty;
        product.Price = request.Price;
        product.OriginalPrice = request.OriginalPrice;
        product.Discount = request.Discount;
        product.ImageURL = request.ImageURL;
        product.BrandId = request.BrandId;
        product.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return ServiceResult<ProductResponse>.Success("UPDATE_PRODUCT_SUCCESS", MapToProductResponse(product));
    }

    public async Task<ServiceResult<object>> DeleteProductAsync(int productId)
    {
        var product = await _context.Products.FindAsync(productId);
        if (product == null)
            return ServiceResult<object>.Failure("PRODUCT_NOT_FOUND", ErrorType.NotFound);

        _context.Products.Remove(product);
        await _context.SaveChangesAsync();
        return ServiceResult<object>.Success("DELETE_PRODUCT_SUCCESS");
    }

    public async Task<ServiceResult<ProductResponse>> UpdateProductStatusAsync(int productId, Dictionary<string, string> payload)
    {
        if (!payload.TryGetValue("status", out var status))
            return ServiceResult<ProductResponse>.Failure("Không tìm thấy trường status.", ErrorType.Validation);

        var allowed = new[] { "DRAFT", "ACTIVE", "DISCONTINUED" };
        var normalized = status?.Trim().ToUpperInvariant();
        if (!allowed.Contains(normalized))
            return ServiceResult<ProductResponse>.Failure("INVALID_STATUS", ErrorType.Validation);

        var product = await _context.Products.FindAsync(productId);
        if (product == null)
            return ServiceResult<ProductResponse>.Failure("PRODUCT_NOT_FOUND", ErrorType.NotFound);

        product.ProductStatus = normalized!;
        product.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return ServiceResult<ProductResponse>.Success("UPDATE_STATUS_SUCCESS", MapToProductResponse(product));
    }

    public static ProductResponse MapToProductResponse(Product product) => new()
    {
        Id = product.Id,
        Name = product.Name,
        Slug = product.Slug,
        Description = product.Description,
        Material = product.Material,
        Warranty = product.Warranty,
        Price = product.Price,
        OriginalPrice = product.OriginalPrice,
        Discount = product.Discount,
        ImageURL = product.ImageURL,
        BrandId = product.BrandId,
        Brand = product.Brand?.Name,
        ProductStatus = product.ProductStatus,
        InStock = product.Inventories.Any(i => i.Quantity > 0),
        SoldCount = product.SoldCount,
        RatingAverage = product.RatingAverage,
        RatingCount = product.RatingCount
    };

    public static ProductDetailResponse MapToProductDetailResponse(Product product) => new()
    {
        Id = product.Id,
        Name = product.Name,
        Slug = product.Slug,
        Description = product.Description,
        Material = product.Material,
        Warranty = product.Warranty,
        Price = product.Price,
        OriginalPrice = product.OriginalPrice,
        Discount = product.Discount,
        ImageURL = product.ImageURL,
        BrandId = product.BrandId,
        Brand = product.Brand?.Name,
        ProductStatus = product.ProductStatus,
        InStock = product.Inventories.Any(i => i.Quantity > 0),
        SoldCount = product.SoldCount,
        RatingAverage = product.RatingAverage,
        RatingCount = product.RatingCount,
        Images = product.Images.Select(i => new ImageResponse
        {
            Id = i.Id,
            ImageURL = i.ImageURL,
            DisplayOrder = i.DisplayOrder
        }).OrderBy(i => i.DisplayOrder).ToList()
    };
}
