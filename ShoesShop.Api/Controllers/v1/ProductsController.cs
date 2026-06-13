using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;
using ShoesShop.Api.Services;

namespace ShoesShop.Api.Controllers.v1;

[ApiController]
[Route("api/v1/[controller]")]
public class ProductsController : ControllerBase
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
        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpGet("sizes")]
    public async Task<IActionResult> GetAvailableSizes()
    {
        var result = await _productService.GetAvailableSizesAsync();
        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }

    [HttpGet("slug/{slug}")]
    public async Task<IActionResult> GetProductBySlug(string slug)
    {
        var result = await _productService.GetProductBySlugAsync(slug);
        if (!result.IsSuccess)
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = ProductService.MapToProductDetailResponse(result.Data!) });
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetProduct(int id)
    {
        var result = await _productService.GetProductAsync(id);
        if (!result.IsSuccess)
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = ProductService.MapToProductDetailResponse(result.Data!) });
    }

    [HttpGet("{id:int}/recommendations")]
    public async Task<IActionResult> GetRecommendations(int id, [FromQuery] int topN = 10)
    {
        var result = await _recService.GetRecommendationsAsync(id, topN);
        if (!result.IsSuccess)
        {
            if (result.Message.Contains("Không tìm thấy"))
                return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });
        }

        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }
}
