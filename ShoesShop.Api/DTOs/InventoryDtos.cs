using System.ComponentModel.DataAnnotations;

namespace ShoesShop.Api.DTOs;

public class InventoryCreateDto
{
    [Required(ErrorMessage = "Size không được để trống")]
    [MaxLength(50)]
    public string Size { get; set; } = string.Empty;

    [Required]
    [Range(0, int.MaxValue, ErrorMessage = "Số lượng không được âm")]
    public int Quantity { get; set; }
}

public class InventoryResponseDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string Size { get; set; } = string.Empty;
    public int Quantity { get; set; }
}