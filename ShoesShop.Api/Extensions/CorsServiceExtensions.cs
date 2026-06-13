namespace ShoesShop.Api.Extensions;

public static class CorsServiceExtensions
{
    public static IServiceCollection AddFrontendCors(this IServiceCollection services)
    {
        services.AddCors(options =>
        {
            options.AddPolicy("AllowReactFrontend", policy =>
            {
                policy.WithOrigins(
                        "http://localhost",
                        "http://localhost:80",
                        "http://localhost:3000",
                        "http://localhost:5173",
                        "https://shoeshop.com"
                      )
                      .AllowAnyHeader()
                      .AllowAnyMethod()
                      .AllowCredentials();
            });
        });

        return services;
    }
}