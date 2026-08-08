using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1.Admin;

[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class SettingsController : BaseApiController
{
    private readonly ISettingService _settingService;

    public SettingsController(ISettingService settingService)
    {
        _settingService = settingService;
    }

    [HttpPut]
    public async Task<IActionResult> UpdateSettings([FromBody] SettingsDto dto)
    {
        var result = await _settingService.UpdateSettingsAsync(dto);
        return HandleResult(result);
    }
}
