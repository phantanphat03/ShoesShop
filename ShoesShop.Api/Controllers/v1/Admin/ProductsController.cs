using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;
using ShoesShop.Api.Services;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace ShoesShop.Api.Controllers.v1.Admin;

[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class ProductsController : BaseApiController
{
    private readonly IProductService _productService;

    public ProductsController(IProductService productService)
    {
        _productService = productService;
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetProduct(int id)
    {
        var result = await _productService.GetProductAsync(id);
        return HandleResult(result);
    }

    [HttpPost]
    public async Task<IActionResult> CreateProduct([FromBody] ProductCreateRequest request)
    {
        var result = await _productService.CreateProductAsync(request);
        return HandleResult(result);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateProduct(int id, [FromBody] ProductUpdateRequest request)
    {
        var result = await _productService.UpdateProductAsync(id, request);
        return HandleResult(result);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        var result = await _productService.DeleteProductAsync(id);
        return HandleResult(result);
    }

    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> UpdateProductStatus(int id, [FromBody] Dictionary<string, string> payload)
    {
        var result = await _productService.UpdateProductStatusAsync(id, payload);
        return HandleResult(result);
    }
}
