using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using System.Text.Json.Serialization;

namespace ShoesShop.Api.Controllers.v1.Admin;

[ApiController]
[Route("api/v1/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _context;

    public UsersController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllUsers(
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20,
        [FromQuery] string? search = null)
    {
        var query = _context.Users.Include(u => u.Role).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(u => u.Name.Contains(search) || u.Email.Contains(search));

        var total = await query.CountAsync();
        var users = await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * limit)
            .Take(limit)
            .Select(u => new
            {
                u.Id,
                u.Name,
                u.Email,
                u.Phone,
                u.IsVerified,
                Role = u.Role.Name,
                u.CreatedAt,
            })
            .ToListAsync();

        return Ok(new { isSuccess = true, message = "Thành công", data = new { users, total } });
    }

    [HttpPut("{id}/role")]
    public async Task<IActionResult> UpdateUserRole(int id, [FromBody] UpdateRoleRequest request)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null)
            return NotFound(new { isSuccess = false, message = "Không tìm thấy người dùng", data = (object?)null });

        var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == request.RoleName);
        if (role == null)
            return BadRequest(new { isSuccess = false, message = $"Role '{request.RoleName}' không tồn tại", data = (object?)null });

        user.RoleId = role.Id;
        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new { isSuccess = true, message = "Đã cập nhật role", data = (object?)null });
    }

    [HttpGet("{id}/orders")]
    public async Task<IActionResult> GetUserOrders(int id)
    {
        var orders = await _context.Orders
            .Where(o => o.UserId == id)
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new
            {
                o.Id,
                o.OrderCode,
                o.Status,
                o.TotalPrice,
                o.PaymentMethod,
                o.CreatedAt,
            })
            .ToListAsync();

        return Ok(new { isSuccess = true, message = "Thành công", data = orders });
    }
}

public class UpdateRoleRequest
{
    [JsonPropertyName("role_name")]
    public string RoleName { get; set; } = string.Empty;
}
