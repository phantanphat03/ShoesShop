using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[ApiController]
[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class BrandsController : ControllerBase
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
        return Ok(new { isSuccess = true, message = result.Message, data = result.Data!.Select(b => new BrandResponse { Id = b.Id, Name = b.Name }) });
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetBrand(int id)
    {
        var result = await _brandService.GetBrandAsync(id);
        if (!result.IsSuccess)
            return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });

        return Ok(new { isSuccess = true, message = result.Message, data = new BrandResponse { Id = result.Data!.Id, Name = result.Data.Name } });
    }

    [HttpPost]
    public async Task<IActionResult> CreateBrand([FromBody] BrandCreateRequest request)
    {
        var result = await _brandService.CreateBrandAsync(request.Name);
        if (!result.IsSuccess)
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });

        var response = new BrandResponse { Id = result.Data!.Id, Name = result.Data.Name };
        return CreatedAtAction(nameof(GetBrand), new { id = response.Id }, new { isSuccess = true, message = result.Message, data = response });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateBrand(int id, [FromBody] BrandUpdateRequest request)
    {
        var result = await _brandService.UpdateBrandAsync(id, request.Name);
        if (!result.IsSuccess)
        {
            if (result.Message.Contains("Không tìm thấy"))
                return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });
        }

        return Ok(new { isSuccess = true, message = result.Message, data = new BrandResponse { Id = result.Data!.Id, Name = result.Data.Name } });
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteBrand(int id)
    {
        var result = await _brandService.DeleteBrandAsync(id);
        if (!result.IsSuccess)
        {
            if (result.Message.Contains("Không tìm thấy"))
                return NotFound(new { isSuccess = false, message = result.Message, data = (object?)null });
            return BadRequest(new { isSuccess = false, message = result.Message, data = (object?)null });
        }

        return NoContent();
    }
}
