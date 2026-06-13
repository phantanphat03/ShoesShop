using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ShoesShop.Api.Models;

[Table("Images")]
public class Image
{
    [Key]
    public int Id { get; set; }

    public int ProductId { get; set; }

    [Required]
    public string ImageURL { get; set; } = string.Empty;

    public int DisplayOrder { get; set; }

    [ForeignKey(nameof(ProductId))]
    public Product Product { get; set; } = null!;
}