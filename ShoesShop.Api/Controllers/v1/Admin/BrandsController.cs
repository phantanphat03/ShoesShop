using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class BrandsController : BaseApiController
{
    private readonly IBrandService _brandService;

    public BrandsController(IBrandService brandService)
    {
        _brandService = brandService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllBrands()
    {
        var result = await _brandService.GetBrandsAsync();
        return HandleResult(result);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetBrand(int id)
    {
        var result = await _brandService.GetBrandAsync(id);
        return HandleResult(result);
    }

    [HttpPost]
    public async Task<IActionResult> CreateBrand([FromBody] BrandCreateRequest request)
    {
        var result = await _brandService.CreateBrandAsync(request.Name);
        return HandleResult(result, StatusCodes.Status201Created);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateBrand(int id, [FromBody] BrandUpdateRequest request)
    {
        var result = await _brandService.UpdateBrandAsync(id, request.Name);
        return HandleResult(result);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteBrand(int id)
    {
        var result = await _brandService.DeleteBrandAsync(id);
        return HandleResult(result, StatusCodes.Status204NoContent);
    }
}
