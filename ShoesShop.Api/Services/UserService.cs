using Microsoft.EntityFrameworkCore;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Interfaces;

namespace ShoesShop.Api.Services;

public class UserService : IUserService
{
    private readonly AppDbContext _context;

    public UserService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ServiceResult<object>> GetAllUsersAsync(int page, int limit, string? search)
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

        return ServiceResult<object>.Success("GET_ALL_USERS_SUCCESS", new { users, total });
    }

    public async Task<ServiceResult<object>> UpdateUserRoleAsync(int id, string roleName)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null)
            return ServiceResult<object>.Failure("USER_NOT_FOUND", ErrorType.NotFound);

        var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == roleName);
        if (role == null)
            return ServiceResult<object>.Failure("ROLE_NOT_FOUND", ErrorType.NotFound);

        user.RoleId = role.Id;
        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return ServiceResult<object>.Success("UPDATE_USER_ROLE_SUCCESS");
    }

    public async Task<ServiceResult<object>> GetUserOrdersAsync(int id)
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

        return ServiceResult<object>.Success("GET_USER_ORDERS_SUCCESS", orders);
    }
}
