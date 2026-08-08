using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;
using ShoesShop.Api.Services;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ShoesShop.Api.Controllers.v1;

[Route("api/v1/[controller]")]
public class ProductsController : BaseApiController
{
    private readonly IProductService _productService;
    private readonly IRecommendationService _recService;

    public ProductsController(IProductService productService, IRecommendationService recService)
    {
        _productService = productService;
        _recService = recService;
    }

    [HttpGet]
    public async Task<IActionResult> GetProducts(
        int page = 1,
        int limit = 10,
        string? search = null,
        [FromQuery] List<int>? brand = null,
        decimal? minPrice = null,
        decimal? maxPrice = null,
        string? sortBy = null,
        [FromQuery] List<string>? sizes = null)
    {
        var result = await _productService.GetProductsAsync(
            page: page, limit: limit, search: search,
            brandIds: brand, minPrice: minPrice, maxPrice: maxPrice,
            sortBy: sortBy, sizes: sizes);
        return HandleResult(result);
    }

    [HttpGet("sizes")]
    public async Task<IActionResult> GetAvailableSizes()
    {
        var result = await _productService.GetAvailableSizesAsync();
        return HandleResult(result);
    }

    [HttpGet("slug/{slug}")]
    public async Task<IActionResult> GetProductBySlug(string slug)
    {
        var result = await _productService.GetProductBySlugAsync(slug);
        return HandleResult(result);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetProduct(int id)
    {
        var result = await _productService.GetProductAsync(id);
        return HandleResult(result);
    }

    [HttpGet("{id:int}/recommendations")]
    public async Task<IActionResult> GetRecommendations(int id, [FromQuery] int topN = 10)
    {
        var result = await _recService.GetRecommendationsAsync(id, topN);
        return HandleResult(result);
    }
}
