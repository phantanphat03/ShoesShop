using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IOrderService
{
    Task<(bool IsSuccess, string Message, OrderResponseDto? Data)> CreateOrderAsync(int userId, OrderCreateRequestDto payload);
    Task<(bool IsSuccess, string Message, IEnumerable<OrderResponseDto>? Data)> GetMyOrdersAsync(int userId);
    Task<(bool IsSuccess, string Message, OrderResponseDto? Data)> GetOrderDetailAsync(int userId, string orderIdOrCode);
    Task<(bool IsSuccess, string Message)> CancelOrderAsync(int userId, int orderId);

    Task<(bool IsSuccess, string Message, PaginatedOrderResponseDto? Data)> GetAllOrdersAsync(int page, int limit, string? status, string? search, string? dateFrom, string? dateTo);
    Task<(bool IsSuccess, string Message, byte[]? Data)> ExportOrdersCsvAsync(string? status, string? search, string? dateFrom, string? dateTo);
    Task<(bool IsSuccess, string Message, BulkUpdateResultDto? Data)> BulkUpdateStatusAsync(BulkUpdateStatusRequestDto payload);
    Task<(bool IsSuccess, string Message, OrderResponseDto? Data)> GetAdminOrderDetailAsync(int orderId);
    Task<(bool IsSuccess, string Message, OrderResponseDto? Data)> UpdateOrderStatusAsync(int orderId, UpdateStatusRequestDto payload);
    Task<(bool IsSuccess, string Message, OrderResponseDto? Data)> UpdateOrderNoteAsync(int orderId, UpdateNoteRequestDto payload);

    Task<(bool IsSuccess, string Message, string? Data)> GetOrderStatusByCodeAsync(string orderCode);
    Task<(bool IsSuccess, string Message)> MarkOrderAsPaidAsync(string orderCode);
}
