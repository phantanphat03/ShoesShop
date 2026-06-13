namespace ShoesShop.Api.DTOs;

public class CartResponseDto
{
    public int CartId { get; set; }
    public decimal TotalPrice { get; set; }
    public List<CartItemDto> Items { get; set; } = new();
}

public class CartItemDto
{
    public int Id { get; set; }
    public int InventoryId { get; set; }
    public int Quantity { get; set; }

    public string ProductName { get; set; } = string.Empty;
    public int ProductId { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string Size { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string ImageURL { get; set; } = string.Empty;
    public int StockAvailable { get; set; }
}

public class CartItemRequestDto
{
    public int InventoryId { get; set; }
    public int Quantity { get; set; }
}