using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.DTOs.Seed;
using ShoesShop.Api.Models;

namespace ShoesShop.Api.Data;

public static class DataSeeder
{
    public static async Task SeedDataAsync(AppDbContext context, IWebHostEnvironment env, ILogger logger)
    {
        try
        {
            await context.Database.MigrateAsync();

            if (!await context.Roles.AnyAsync())
            {
                logger.LogInformation("Đang nạp dữ liệu Hệ thống (Roles, ShopSettings)...");
                var now = DateTime.UtcNow;

                context.Roles.AddRange(
                    new Role { Name = "User", Description = "Khách hàng", CreatedAt = now, UpdatedAt = now },
                    new Role { Name = "Admin", Description = "Quản trị viên", CreatedAt = now, UpdatedAt = now }
                );

                context.ShopSettings.Add(
                    new ShopSettings { ShopName = "P-SNKRS", ShopEmail = "contact@psnkrs.com", UpdatedAt = now }
                );

                context.Users.Add(
                    new User
                    {
                        Name = "Admin",
                        Email = "admin@gmail.com",
                        Password = BCrypt.Net.BCrypt.HashPassword("admin12345"),
                        RoleId = 2,
                        IsVerified = true,
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                );

                await context.SaveChangesAsync();
            }

            if (!await context.Brands.AnyAsync())
            {
                logger.LogInformation("Đang nạp dữ liệu Sản phẩm từ file JSON...");

                var jsonFilePath = Path.Combine(env.ContentRootPath, "Data", "data.json");
                if (!File.Exists(jsonFilePath))
                {
                    logger.LogWarning($"Không tìm thấy file JSON tại: {jsonFilePath}");
                    return;
                }

                var jsonData = await File.ReadAllTextAsync(jsonFilePath);
                var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
                var seedProducts = JsonSerializer.Deserialize<Dictionary<string, ProductSeedDto>>(jsonData, options);

                if (seedProducts == null || !seedProducts.Any()) return;

                var brandsToInsert = new List<Brand>();

                var groupedProducts = seedProducts.Values
                    .Where(p => !string.IsNullOrWhiteSpace(p.Brand))
                    .GroupBy(p => p.Brand.Trim(), StringComparer.OrdinalIgnoreCase);

                foreach (var brandGroup in groupedProducts)
                {
                    var brand = new Brand { Name = brandGroup.Key, Products = new List<Product>() };

                    foreach (var pDto in brandGroup)
                    {
                        var product = new Product
                        {
                            Name = pDto.Name,
                            Slug = pDto.Slug,
                            Description = pDto.Description,
                            Material = pDto.Material,
                            Warranty = pDto.Warranty,
                            Price = pDto.Price,
                            OriginalPrice = pDto.OriginalPrice,
                            Discount = pDto.Discount,
                            ImageURL = pDto.ImageURL,
                            CreatedAt = DateTime.UtcNow,
                            UpdatedAt = DateTime.UtcNow,
                            Inventories = pDto.Inventory.Select(i => new Inventory
                            {
                                Size = i.Size,
                                Quantity = i.Quantity
                            }).ToList(),
                            Images = new List<Image>()
                        };

                        for (var index = 0; index < pDto.Images.Count; index++)
                        {
                            var imageUrl = pDto.Images[index];
                            product.Images.Add(new Image
                            {
                                ImageURL = imageUrl,
                                DisplayOrder = index
                            });
                        }

                        brand.Products.Add(product);
                    }
                    brandsToInsert.Add(brand);
                }

                await context.Brands.AddRangeAsync(brandsToInsert);
                await context.SaveChangesAsync();

                logger.LogInformation("Hoàn tất nạp dữ liệu JSON và tải ảnh!");
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Đã xảy ra lỗi nghiêm trọng trong quá trình Seeding.");
        }
    }

    private static async Task<string> DownloadImageAsync(HttpClient client, string url, string saveDir, string fileNamePrefix, ILogger logger)
    {
        if (string.IsNullOrWhiteSpace(url) || !url.StartsWith("http")) return url;

        try
        {
            var uri = new Uri(url);
            var extension = Path.GetExtension(uri.AbsolutePath);
            if (string.IsNullOrEmpty(extension)) extension = ".jpg";

            var fileName = $"{fileNamePrefix}{extension}";
            var savePath = Path.Combine(saveDir, fileName);

            var imageBytes = await client.GetByteArrayAsync(url);
            await File.WriteAllBytesAsync(savePath, imageBytes);

            return $"/images/products/{fileName}";
        }
        catch (OperationCanceledException)
        {
            logger.LogWarning("Tải ảnh timeout hoặc bị hủy: {Url}", url);
            return url;
        }
        catch (HttpRequestException ex)
        {
            logger.LogWarning(ex, "Lỗi HTTP khi tải ảnh: {Url}", url);
            return url;
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Lỗi không xác định khi tải ảnh: {Url}", url);
            return url;
        }
    }
}