using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;

namespace ShoesShop.Api.Extensions;

public static class DatabaseExtensions
{
    public static async Task ApplyMigrationsAndSeedAsync(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var services = scope.ServiceProvider;
        
        try
        {
            var context = services.GetRequiredService<AppDbContext>();
            var env = services.GetRequiredService<IWebHostEnvironment>();
            var logger = services.GetRequiredService<ILogger<Program>>();

            await context.Database.MigrateAsync();
            await DataSeeder.SeedDataAsync(context, env, logger);
        }
        catch (Exception ex)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(ex, "Có lỗi xảy ra trong quá trình Seed Data.");
        }
    }
}