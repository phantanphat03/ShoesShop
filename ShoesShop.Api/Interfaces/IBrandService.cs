using ShoesShop.Api.DTOs;
using ShoesShop.Api.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ShoesShop.Api.Interfaces;

public interface IBrandService
{
    Task<ServiceResult<IEnumerable<BrandResponse>>> GetBrandsAsync();
    Task<ServiceResult<BrandResponse>> GetBrandAsync(int brandId);
    Task<ServiceResult<BrandResponse>> CreateBrandAsync(string name);
    Task<ServiceResult<BrandResponse>> UpdateBrandAsync(int brandId, string name);
    Task<ServiceResult<object>> DeleteBrandAsync(int brandId);
}
