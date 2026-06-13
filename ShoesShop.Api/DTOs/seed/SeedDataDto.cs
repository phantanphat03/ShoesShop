using System.Text.Json.Serialization;

namespace ShoesShop.Api.DTOs.Seed;

public class BrandSeedDto
{
    public string Name { get; set; } = string.Empty;
    public List<ProductSeedDto> Products { get; set; } = new();
}

public class ProductSeedDto
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Material { get; set; }
    public string? Warranty { get; set; }
    public decimal Price { get; set; }
    public decimal OriginalPrice { get; set; }
    public int Discount { get; set; }
    public string ImageURL { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public List<InventorySeedDto> Inventory { get; set; } = new();
    public List<string> Images { get; set; } = new();
}

public class InventorySeedDto
{
    public string Size { get; set; } = string.Empty;
    public int Quantity { get; set; }
}

public class ImageSeedDto
{
    public string ImageURL { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
}