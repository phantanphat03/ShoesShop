using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[Route("api/v1/[controller]")]
public class BrandsController : BaseApiController
{
    private readonly IBrandService _brandService;

    public BrandsController(IBrandService brandService)
    {
        _brandService = brandService;
    }

    [HttpGet]
    public async Task<IActionResult> GetBrands()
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
}
