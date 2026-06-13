using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Models;

namespace ShoesShop.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Role> Roles { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<SocialAccount> SocialAccounts { get; set; }
    public DbSet<Cart> Carts { get; set; }
    public DbSet<CartItem> CartItems { get; set; }
    public DbSet<Brand> Brands { get; set; }
    public DbSet<Product> Products { get; set; }
    public DbSet<Image> Images { get; set; }
    public DbSet<Inventory> Inventories { get; set; }
    public DbSet<Rating> Ratings { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderStatusLog> OrderStatusLogs { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }
    public DbSet<ShopSettings> ShopSettings { get; set; }
    public DbSet<Session> Sessions { get; set; }
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Role>().HasIndex(r => r.Name).IsUnique();
        modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();
        modelBuilder.Entity<Cart>().HasIndex(c => c.UserId).IsUnique();
        modelBuilder.Entity<Brand>().HasIndex(b => b.Name).IsUnique();
        modelBuilder.Entity<Product>().HasIndex(p => p.Slug).IsUnique();
        modelBuilder.Entity<Order>().HasIndex(o => o.OrderCode).IsUnique();

        modelBuilder.Entity<SocialAccount>()
            .HasIndex(s => new { s.UserId, s.Provider }).IsUnique().HasDatabaseName("uq_user_provider");
        
        modelBuilder.Entity<SocialAccount>()
            .HasIndex(s => new { s.Provider, s.ProviderAccountId }).IsUnique().HasDatabaseName("uq_provider_account_id");

        modelBuilder.Entity<CartItem>()
            .HasIndex(c => new { c.CartId, c.InventoryId }).IsUnique().HasDatabaseName("uq_cart_inventory");

        modelBuilder.Entity<Image>()
            .HasIndex(i => new { i.ProductId, i.DisplayOrder }).IsUnique().HasDatabaseName("uq_product_order");

        modelBuilder.Entity<Inventory>()
            .HasIndex(p => new { p.ProductId, p.Size }).IsUnique().HasDatabaseName("uq_product_size");

        modelBuilder.Entity<Rating>()
            .HasIndex(r => new { r.UserId, r.ProductId }).IsUnique().HasDatabaseName("unique_user_product_rating");
        
        modelBuilder.Entity<Rating>()
            .ToTable(t => t.HasCheckConstraint("check_rating_range", "[RatingValue] >= 1 AND [RatingValue] <= 5"));

        modelBuilder.Entity<User>()
            .HasMany(u => u.Sessions)
            .WithOne(s => s.User)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<User>()
            .HasMany(u => u.SocialAccounts)
            .WithOne(s => s.User)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<User>()
            .HasMany(u => u.Ratings)
            .WithOne(r => r.User)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Product>()
            .HasMany(p => p.Images)
            .WithOne(i => i.Product)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Product>()
            .HasMany(p => p.Ratings)
            .WithOne(r => r.Product)
            .OnDelete(DeleteBehavior.Cascade);
    }
}