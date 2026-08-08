using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Interfaces;

public interface IOrderService
{
    Task<ServiceResult<OrderResponseDto>> CreateOrderAsync(int userId, OrderCreateRequestDto payload);
    Task<ServiceResult<IEnumerable<OrderResponseDto>>> GetMyOrdersAsync(int userId);
    Task<ServiceResult<OrderResponseDto>> GetOrderDetailAsync(int userId, string orderIdOrCode);
    Task<ServiceResult<object>> CancelOrderAsync(int userId, int orderId);

    Task<ServiceResult<PaginatedOrderResponseDto>> GetAllOrdersAsync(int page, int limit, string? status, string? search, string? dateFrom, string? dateTo);
    Task<ServiceResult<byte[]>> ExportOrdersCsvAsync(string? status, string? search, string? dateFrom, string? dateTo);
    Task<ServiceResult<BulkUpdateResultDto>> BulkUpdateStatusAsync(BulkUpdateStatusRequestDto payload);
    Task<ServiceResult<OrderResponseDto>> GetAdminOrderDetailAsync(int orderId);
    Task<ServiceResult<OrderResponseDto>> UpdateOrderStatusAsync(int orderId, UpdateStatusRequestDto payload);
    Task<ServiceResult<OrderResponseDto>> UpdateOrderNoteAsync(int orderId, UpdateNoteRequestDto payload);

    Task<ServiceResult<string>> GetOrderStatusByCodeAsync(string orderCode);
    Task<ServiceResult<object>> MarkOrderAsPaidAsync(string orderCode);

    Task<ServiceResult<object>> CheckPayosStatusAsync(long orderCode);
    Task<ServiceResult<object>> ConfirmPayosReturnAsync(long orderCode);
    Task<ServiceResult<object>> CheckVnpayStatusAsync(string orderCode);
    Task<ServiceResult<object>> VnpayConfirmReturnAsync(Dictionary<string, string> queryParams);
    Task<ServiceResult<object>> HandlePayosWebhookAsync(PayOS.Models.Webhooks.Webhook body);
    Task<ServiceResult<object>> HandleVnpayIpnAsync(Microsoft.AspNetCore.Http.IQueryCollection queryParams);
}
