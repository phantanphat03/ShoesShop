using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IUserService
{
    Task<ServiceResult<object>> GetAllUsersAsync(int page, int limit, string? search);
    Task<ServiceResult<object>> UpdateUserRoleAsync(int id, string roleName);
    Task<ServiceResult<object>> GetUserOrdersAsync(int id);
}
