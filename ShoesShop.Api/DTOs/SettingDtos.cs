using System.Text.Json.Serialization;

namespace ShoesShop.Api.DTOs;

public class SettingsDto
{
    [JsonPropertyName("shop_name")]
    public string ShopName { get; set; } = string.Empty;
    
    [JsonPropertyName("shop_email")]
    public string ShopEmail { get; set; } = string.Empty;
    
    [JsonPropertyName("shop_phone")]
    public string ShopPhone { get; set; } = string.Empty;
    
    [JsonPropertyName("shop_address")]
    public string ShopAddress { get; set; } = string.Empty;
}
