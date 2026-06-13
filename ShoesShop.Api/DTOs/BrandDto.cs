namespace ShoesShop.Api.DTOs;

public class BrandResponse
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
}

public class BrandCreateRequest
{
    public string Name { get; set; } = string.Empty;
}

public class BrandUpdateRequest
{
    public string Name { get; set; } = string.Empty;
}
