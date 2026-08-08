using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;
using ShoesShop.Api.Models;

namespace ShoesShop.Api.Services;

public class SettingService : ISettingService
{
    private readonly AppDbContext _context;

    public SettingService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ServiceResult<SettingsDto>> GetSettingsAsync()
    {
        var settings = await _context.ShopSettings.FirstOrDefaultAsync(s => s.Id == 1);
        if (settings == null)
            return ServiceResult<SettingsDto>.Success("GET_SETTINGS_SUCCESS", new SettingsDto { ShopName = "P-SNKRS" });

        return ServiceResult<SettingsDto>.Success("GET_SETTINGS_SUCCESS", new SettingsDto
        {
            ShopName = settings.ShopName,
            ShopEmail = settings.ShopEmail,
            ShopPhone = settings.ShopPhone,
            ShopAddress = settings.ShopAddress
        });
    }

    public async Task<ServiceResult<SettingsDto>> UpdateSettingsAsync(SettingsDto dto)
    {
        var settings = await _context.ShopSettings.FirstOrDefaultAsync(s => s.Id == 1);
        if (settings == null)
        {
            settings = new ShopSettings { Id = 1, ShopName = "P-SNKRS" };
            _context.ShopSettings.Add(settings);
        }

        if (dto.ShopName != null) settings.ShopName = dto.ShopName;
        if (dto.ShopEmail != null) settings.ShopEmail = dto.ShopEmail;
        if (dto.ShopPhone != null) settings.ShopPhone = dto.ShopPhone;
        if (dto.ShopAddress != null) settings.ShopAddress = dto.ShopAddress;

        settings.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return ServiceResult<SettingsDto>.Success("UPDATE_SETTINGS_SUCCESS", new SettingsDto
        {
            ShopName = settings.ShopName,
            ShopEmail = settings.ShopEmail,
            ShopPhone = settings.ShopPhone,
            ShopAddress = settings.ShopAddress
        });
    }
}
