namespace ShoesShop.Api.DTOs;

public class OrderCreateRequestDto
{
    public List<int> CartItemIds { get; set; } = new();
    public string CustomerName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = "COD";
}

public class OrderItemDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string ImageURL { get; set; } = string.Empty;
    public string Size { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal Price { get; set; }
    public decimal ItemTotalPrice { get; set; }
}

public class OrderResponseDto
{
    public int Id { get; set; }
    public string OrderCode { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal TotalPrice { get; set; }
    
    public string CustomerName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = string.Empty;
    public string? AdminNote { get; set; }
    public DateTime CreatedAt { get; set; }

    public List<OrderItemDto> Items { get; set; } = new();

    public string? PaymentUrl { get; set; }
    public string? QrCode { get; set; }
    public string? ExpiredAt { get; set; }
    public string? VnPayUrl { get; set; }
}

public class PaginatedOrderResponseDto
{
    public int Total { get; set; }
    public int Page { get; set; }
    public int Limit { get; set; }
    public List<OrderResponseDto> Orders { get; set; } = new();
}

public class BulkUpdateStatusRequestDto
{
    public List<int> OrderIds { get; set; } = new();
    public string Status { get; set; } = string.Empty;
}

public class UpdateStatusRequestDto
{
    public string Status { get; set; } = string.Empty;
}

public class UpdateNoteRequestDto
{
    public string Note { get; set; } = string.Empty;
}

public class BulkUpdateResultDto
{
    public int Updated { get; set; }
    public int Skipped { get; set; }
}