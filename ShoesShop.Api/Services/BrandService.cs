using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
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

    public async Task<(bool IsSuccess, string Message, List<Brand>? Data)> GetBrandsAsync()
    {
        var brands = await _context.Brands.AsNoTracking().ToListAsync();
        return (true, "Thành công", brands);
    }

    public async Task<(bool IsSuccess, string Message, Brand? Data)> GetBrandAsync(int brandId)
    {
        var brand = await _context.Brands.AsNoTracking().FirstOrDefaultAsync(b => b.Id == brandId);
        if (brand == null)
            return (false, "Không tìm thấy thương hiệu.", null);

        return (true, "Thành công", brand);
    }

    public async Task<(bool IsSuccess, string Message, Brand? Data)> CreateBrandAsync(string name)
    {
        var normalized = name?.Trim();
        if (string.IsNullOrWhiteSpace(normalized))
            return (false, "Tên thương hiệu không được để trống.", null);

        if (await _context.Brands.AnyAsync(b => b.Name == normalized))
            return (false, "Tên thương hiệu đã tồn tại.", null);

        var brand = new Brand { Name = normalized };
        _context.Brands.Add(brand);
        await _context.SaveChangesAsync();
        return (true, "Tạo thương hiệu thành công", brand);
    }

    public async Task<(bool IsSuccess, string Message, Brand? Data)> UpdateBrandAsync(int brandId, string name)
    {
        var brand = await _context.Brands.FindAsync(brandId);
        if (brand == null)
            return (false, "Không tìm thấy thương hiệu.", null);

        var normalized = name?.Trim();
        if (string.IsNullOrWhiteSpace(normalized))
            return (false, "Tên thương hiệu không được để trống.", null);

        if (await _context.Brands.AnyAsync(b => b.Name == normalized && b.Id != brandId))
            return (false, "Tên thương hiệu đã tồn tại.", null);

        brand.Name = normalized;
        await _context.SaveChangesAsync();
        return (true, "Cập nhật thương hiệu thành công", brand);
    }

    public async Task<(bool IsSuccess, string Message)> DeleteBrandAsync(int brandId)
    {
        var brand = await _context.Brands.Include(b => b.Products).FirstOrDefaultAsync(b => b.Id == brandId);
        if (brand == null)
            return (false, "Không tìm thấy thương hiệu.");

        if (brand.Products.Any())
            return (false, "Không thể xóa — thương hiệu này vẫn còn sản phẩm. Hãy xóa hoặc chuyển sản phẩm trước.");

        _context.Brands.Remove(brand);
        await _context.SaveChangesAsync();
        return (true, "Xóa thương hiệu thành công");
    }
}
