namespace ShoesShop.Api.DTOs;

public enum ErrorType
{
    None,           // Không có lỗi
    Validation,     // Dữ liệu không hợp lệ (400)
    NotFound,       // Không tìm thấy (404)
    Conflict,       // Xung đột dữ liệu (409)
    Unauthorized,   // Chưa đăng nhập (401)
    Forbidden,      // Không có quyền (403)
    InternalServerError // Lỗi hệ thống (500)
}
