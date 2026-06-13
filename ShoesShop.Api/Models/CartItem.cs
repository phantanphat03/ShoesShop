using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ShoesShop.Api.Models;

[Table("CartItems")]
public class CartItem
{
    [Key]
    public int Id { get; set; }

    public int CartId { get; set; }
    public int InventoryId { get; set; }
    public int Quantity { get; set; } = 1;

    [ForeignKey(nameof(CartId))]
    public Cart Cart { get; set; } = null!;

    [ForeignKey(nameof(InventoryId))]
    public Inventory Inventory { get; set; } = null!;
}