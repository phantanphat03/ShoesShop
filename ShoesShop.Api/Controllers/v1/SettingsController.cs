using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Controllers.v1;

[Route("api/v1/[controller]")]
public class SettingsController : BaseApiController
{
    private readonly ISettingService _settingService;

    public SettingsController(ISettingService settingService)
    {
        _settingService = settingService;
    }

    [HttpGet]
    public async Task<IActionResult> GetSettings()
    {
        var result = await _settingService.GetSettingsAsync();
        return HandleResult(result);
    }
}
