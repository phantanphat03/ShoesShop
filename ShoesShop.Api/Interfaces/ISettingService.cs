using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface ISettingService
{
    Task<ServiceResult<SettingsDto>> GetSettingsAsync();
    Task<ServiceResult<SettingsDto>> UpdateSettingsAsync(SettingsDto dto);
}
