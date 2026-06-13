using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ShoesShop.Api.Models;

[Table("Products")]
public class Product
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(255)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(255)]
    public string Slug { get; set; } = string.Empty;

    public string? Description { get; set; }

    [StringLength(255)]
    public string? Material { get; set; }

    [StringLength(100)]
    public string? Warranty { get; set; }

    public decimal Price { get; set; }
    public decimal OriginalPrice { get; set; }
    public int Discount { get; set; }

    [Required]
    public string ImageURL { get; set; } = string.Empty;

    public int BrandId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [StringLength(20)]
    public string ProductStatus { get; set; } = "ACTIVE";
    
    public int SoldCount { get; set; } = 0;
    public double RatingAverage { get; set; } = 0.0;
    public int RatingCount { get; set; } = 0;

    [ForeignKey(nameof(BrandId))]
    public Brand Brand { get; set; } = null!;
    public ICollection<Inventory> Inventories { get; set; } = new List<Inventory>();
    public ICollection<Rating> Ratings { get; set; } = new List<Rating>();
    public ICollection<Image> Images { get; set; } = new List<Image>();
}