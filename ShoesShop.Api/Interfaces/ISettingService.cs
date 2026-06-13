using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface ISettingService
{
    Task<(bool IsSuccess, string Message, SettingsDto? Data)> GetSettingsAsync();
    Task<(bool IsSuccess, string Message, SettingsDto? Data)> UpdateSettingsAsync(SettingsDto dto);
}
