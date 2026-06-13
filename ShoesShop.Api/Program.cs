using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Middleware;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddApplicationServices();
builder.Services.AddJwtAuthentication(builder.Configuration);
builder.Services.AddHttpClient();

builder.Services.AddFrontendCors();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.Configure<ApiBehaviorOptions>(options =>
{
    options.InvalidModelStateResponseFactory = ctx =>
    {
        var errors = ctx.ModelState
            .Where(e => e.Value?.Errors.Count > 0)
            .SelectMany(e => e.Value!.Errors.Select(err =>
                string.IsNullOrEmpty(err.ErrorMessage) ? "Dữ liệu không hợp lệ." : err.ErrorMessage))
            .ToList();

        var message = errors.Count > 0 ? string.Join("; ", errors) : "Dữ liệu không hợp lệ.";

        return new BadRequestObjectResult(new
        {
            isSuccess = false,
            message,
            data = (object?)null
        });
    };
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();
}

await app.SeedDatabaseAsync();

app.UseMiddleware<ExceptionMiddleware>();

app.UseStatusCodePages(async ctx =>
{
    var res = ctx.HttpContext.Response;
    res.ContentType = "application/json";

    var message = res.StatusCode switch
    {
        404 => "Không tìm thấy tài nguyên yêu cầu.",
        405 => "Phương thức này không được hỗ trợ.",
        _   => "Đã xảy ra lỗi."
    };

    await res.WriteAsJsonAsync(new
    {
        isSuccess = false,
        message,
        data = (object?)null
    });
});

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowReactFrontend");
app.UseStaticFiles();
app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
