using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ShoesShop.Api.Models;

[Table("ShopSettings")]
public class ShopSettings
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }

    [StringLength(100)]
    public string ShopName { get; set; } = "P-SNKRS";

    [StringLength(255)]
    public string ShopEmail { get; set; } = string.Empty;

    [StringLength(20)]
    public string ShopPhone { get; set; } = string.Empty;

    [StringLength(500)]
    public string ShopAddress { get; set; } = string.Empty;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}