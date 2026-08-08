using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;
using ShoesShop.Api.Models;

namespace ShoesShop.Api.Services;

public class BrandService : IBrandService
{
    private readonly AppDbContext _context;

    public BrandService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ServiceResult<IEnumerable<BrandResponse>>> GetBrandsAsync()
    {
        var brands = await _context.Brands.AsNoTracking().ToListAsync();
        var response = brands.Select(b => new BrandResponse { Id = b.Id, Name = b.Name });
        return ServiceResult<IEnumerable<BrandResponse>>.Success("GET_BRANDS_SUCCESS", response);
    }

    public async Task<ServiceResult<BrandResponse>> GetBrandAsync(int brandId)
    {
        var brand = await _context.Brands.AsNoTracking().FirstOrDefaultAsync(b => b.Id == brandId);
        if (brand == null)
            return ServiceResult<BrandResponse>.Failure("BRAND_NOT_FOUND", ErrorType.NotFound);

        return ServiceResult<BrandResponse>.Success("GET_BRAND_SUCCESS", new BrandResponse { Id = brand.Id, Name = brand.Name });
    }

    public async Task<ServiceResult<BrandResponse>> CreateBrandAsync(string name)
    {
        var normalized = name?.Trim();
        if (string.IsNullOrWhiteSpace(normalized))
            return ServiceResult<BrandResponse>.Failure("BRAND_NAME_REQUIRED", ErrorType.Validation);

        if (await _context.Brands.AnyAsync(b => b.Name == normalized))
            return ServiceResult<BrandResponse>.Failure("BRAND_NAME_EXISTS", ErrorType.Conflict);

        var brand = new Brand { Name = normalized };
        _context.Brands.Add(brand);
        await _context.SaveChangesAsync();
        return ServiceResult<BrandResponse>.Success("CREATE_BRAND_SUCCESS", new BrandResponse { Id = brand.Id, Name = brand.Name });
    }

    public async Task<ServiceResult<BrandResponse>> UpdateBrandAsync(int brandId, string name)
    {
        var brand = await _context.Brands.FindAsync(brandId);
        if (brand == null)
            return ServiceResult<BrandResponse>.Failure("BRAND_NOT_FOUND", ErrorType.NotFound);

        var normalized = name?.Trim();
        if (string.IsNullOrWhiteSpace(normalized))
            return ServiceResult<BrandResponse>.Failure("BRAND_NAME_REQUIRED", ErrorType.Validation);

        if (await _context.Brands.AnyAsync(b => b.Name == normalized && b.Id != brandId))
            return ServiceResult<BrandResponse>.Failure("BRAND_NAME_EXISTS", ErrorType.Conflict);

        brand.Name = normalized;
        await _context.SaveChangesAsync();
        return ServiceResult<BrandResponse>.Success("UPDATE_BRAND_SUCCESS", new BrandResponse { Id = brand.Id, Name = brand.Name });
    }

    public async Task<ServiceResult<object>> DeleteBrandAsync(int brandId)
    {
        var brand = await _context.Brands.Include(b => b.Products).FirstOrDefaultAsync(b => b.Id == brandId);
        if (brand == null)
            return ServiceResult<object>.Failure("BRAND_NOT_FOUND", ErrorType.NotFound);

        if (brand.Products.Any())
            return ServiceResult<object>.Failure("BRAND_HAS_PRODUCTS", ErrorType.Conflict);

        _context.Brands.Remove(brand);
        await _context.SaveChangesAsync();
        return ServiceResult<object>.Success("DELETE_BRAND_SUCCESS");
    }
}
