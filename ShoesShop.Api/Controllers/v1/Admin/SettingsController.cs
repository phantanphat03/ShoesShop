using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[ApiController]
[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class SettingsController : ControllerBase
{
    private readonly ISettingService _settingService;

    public SettingsController(ISettingService settingService)
    {
        _settingService = settingService;
    }

    [HttpPut]
    public async Task<ActionResult<SettingsDto>> UpdateSettings([FromBody] SettingsDto dto)
    {
        var result = await _settingService.UpdateSettingsAsync(dto);
        return Ok(new { isSuccess = true, message = result.Message, data = result.Data });
    }
}
