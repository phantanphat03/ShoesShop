using ShoesShop.Api.Interfaces;
using ShoesShop.Api.Services;

namespace ShoesShop.Api.Extensions;

public static class ApplicationServiceExtensions
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IBrandService, BrandService>();
        services.AddScoped<IProductService, ProductService>();
        services.AddScoped<ITokenService, TokenService>();
        services.AddScoped<IEmailService, EmailService>();
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<ICartService, CartService>();
        services.AddScoped<IInventoryService, InventoryService>();
        services.AddScoped<IPayOSService, PayOSService>();
        services.AddScoped<IVNPayService, VNPayService>();
        services.AddScoped<IRatingService, RatingService>();
        services.AddScoped<ISettingService, SettingService>();
        services.AddScoped<IStatsService, StatsService>();
        services.AddScoped<IRecommendationService, RecommendationService>();
        services.AddScoped<IUserService, UserService>();

        return services;
    }
}