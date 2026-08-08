using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Http;
using ShoesShop.Api.Data;
using ShoesShop.Api.DTOs;
using ShoesShop.Api.Extensions;
using ShoesShop.Api.Interfaces;
using ShoesShop.Api.Models;


namespace ShoesShop.Api.Services
{
    public class OrderService : IOrderService
    {
        private readonly AppDbContext _context;
        private readonly IPayOSService _payosService;
        private readonly IVNPayService _vnpayService;
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<OrderService> _logger;

        public OrderService(
            AppDbContext context,
            IPayOSService payosService,
            IVNPayService vnpayService,
            IServiceScopeFactory scopeFactory,
            ILogger<OrderService> logger)
        {
            _context = context;
            _payosService = payosService;
            _vnpayService = vnpayService;
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        public async Task<ServiceResult<OrderResponseDto>> CreateOrderAsync(int userId, OrderCreateRequestDto payload)
        {
            var cart = await _context.Carts.FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart == null) return ServiceResult<OrderResponseDto>.Failure("CART_NOT_FOUND", ErrorType.NotFound);

            var cartItems = await _context.CartItems
                .Include(ci => ci.Inventory)
                    .ThenInclude(inv => inv.Product)
                .Where(ci => ci.CartId == cart.Id && payload.CartItemIds.Contains(ci.Id))
                .ToListAsync();

            var foundIds = cartItems.Select(ci => ci.Id).ToHashSet();
            var invalidIds = payload.CartItemIds.Except(foundIds).ToList();

            if (invalidIds.Any())
            {
                return ServiceResult<OrderResponseDto>.Failure("INVALID_CART_ITEMS", ErrorType.Validation);
            }

            decimal totalPrice = 0;
            foreach (var item in cartItems)
            {
                var inv = item.Inventory;
                if (inv.Quantity < item.Quantity)
                {
                    return ServiceResult<OrderResponseDto>.Failure("INSUFFICIENT_STOCK", ErrorType.Conflict);
                }
                totalPrice += item.Quantity * inv.Product.Price;
            }

            bool isOnlinePayment = payload.PaymentMethod == "PAYOS" || payload.PaymentMethod == "VNPAY";

            await using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var order = new Order
                {
                    UserId = userId,
                    CustomerName = payload.CustomerName,
                    PhoneNumber = payload.PhoneNumber,
                    Address = payload.Address,
                    TotalPrice = totalPrice,
                    OrderCode = $"{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}{Random.Shared.Next(100, 999)}",
                    PaymentMethod = payload.PaymentMethod,
                    Status = isOnlinePayment ? "PENDING_PAYMENT" : "PENDING",
                    CreatedAt = DateTime.UtcNow
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                foreach (var item in cartItems)
                {
                    var orderItem = new OrderItem
                    {
                        OrderId = order.Id,
                        InventoryId = item.InventoryId,
                        Quantity = item.Quantity,
                        Price = item.Inventory.Product.Price
                    };
                    _context.OrderItems.Add(orderItem);

                    item.Inventory.Quantity -= item.Quantity;
                    _context.Inventories.Update(item.Inventory);
                }

                _context.CartItems.RemoveRange(cartItems);
                await _context.SaveChangesAsync();

                var responseDto = new OrderResponseDto
                {
                    Id = order.Id,
                    OrderCode = order.OrderCode,
                    Status = order.Status,
                    TotalPrice = order.TotalPrice
                };

                if (payload.PaymentMethod == "PAYOS")
                {
                    var paymentResult = await _payosService.CreatePaymentLink(order.Id, totalPrice, order.OrderCode);
                    if (!paymentResult.IsSuccess || paymentResult.Data == null)
                        throw new Exception(paymentResult.MessageCode ?? "Lỗi khi tạo payment link");
                    
                    var paymentDict = paymentResult.Data;
                    
                    responseDto.PaymentUrl = paymentDict.CheckoutUrl;
                    responseDto.QrCode = paymentDict.QrCode;
                    responseDto.ExpiredAt = paymentDict.ExpiredAt?.ToString();

                    _ = Task.Run(() => AutoCancelPayOsOrderAsync(order.Id));
                }
                else if (payload.PaymentMethod == "VNPAY")
                {
                    var vnpayResult = _vnpayService.CreatePaymentUrl(order.OrderCode, totalPrice, "127.0.0.1");
                    if (!vnpayResult.IsSuccess || vnpayResult.Data == null)
                        throw new Exception(vnpayResult.MessageCode ?? "Lỗi khi tạo payment link vnpay");

                    var vnpayUrl = vnpayResult.Data;
                    responseDto.VnPayUrl = vnpayUrl;
                }

                await transaction.CommitAsync();
                return ServiceResult<OrderResponseDto>.Success("CREATE_ORDER_SUCCESS", responseDto);
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                _logger.LogError(ex, "Lỗi khi tạo đơn hàng");
                throw;
            }
        }

        public async Task<ServiceResult<IEnumerable<OrderResponseDto>>> GetMyOrdersAsync(int userId)
        {
            var orders = await _context.Orders
                .Include(o => o.Items)
                    .ThenInclude(oi => oi.Inventory)
                        .ThenInclude(inv => inv.Product)
                .Where(o => o.UserId == userId)
                .OrderByDescending(o => o.CreatedAt)
                .Select(o => new OrderResponseDto
                {
                    Id = o.Id,
                    OrderCode = o.OrderCode,
                    Status = o.Status,
                    TotalPrice = o.TotalPrice,
                    PaymentMethod = o.PaymentMethod,
                    CreatedAt = o.CreatedAt,
                    Items = o.Items.Select(oi => new OrderItemDto
                    {
                        Id = oi.Id,
                        Name = oi.Inventory.Product.Name,
                        ImageURL = oi.Inventory.Product.ImageURL,
                        Size = oi.Inventory.Size,
                        Quantity = oi.Quantity,
                        Price = oi.Price,
                        ItemTotalPrice = oi.Price * oi.Quantity
                    }).ToList()
                })
                .ToListAsync();

            return ServiceResult<IEnumerable<OrderResponseDto>>.Success("GET_MY_ORDERS_SUCCESS", orders);
        }

        public async Task<ServiceResult<OrderResponseDto>> GetOrderDetailAsync(int userId, string orderIdOrCode)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                    .ThenInclude(oi => oi.Inventory)
                        .ThenInclude(inv => inv.Product)
                .FirstOrDefaultAsync(o => (o.Id.ToString() == orderIdOrCode || o.OrderCode == orderIdOrCode) && o.UserId == userId);

            if (order == null)
            {
                return ServiceResult<OrderResponseDto>.Failure("ORDER_NOT_FOUND", ErrorType.NotFound);
            }

            var responseDto = new OrderResponseDto
            {
                Id = order.Id,
                OrderCode = order.OrderCode,
                Status = order.Status,
                TotalPrice = order.TotalPrice,
                CustomerName = order.CustomerName,
                PhoneNumber = order.PhoneNumber,
                Address = order.Address,
                PaymentMethod = order.PaymentMethod,
                AdminNote = order.AdminNote,
                CreatedAt = order.CreatedAt,
                Items = order.Items.Select(oi => new OrderItemDto
                {
                    Id = oi.Id,
                    Name = oi.Inventory.Product.Name,
                    ImageURL = oi.Inventory.Product.ImageURL,
                    Size = oi.Inventory.Size,
                    Quantity = oi.Quantity,
                    Price = oi.Inventory.Product.Price,
                    ItemTotalPrice = oi.Inventory.Product.Price * oi.Quantity
                }).ToList()
            };

            return ServiceResult<OrderResponseDto>.Success("GET_ORDER_DETAIL_SUCCESS", responseDto);
        }

        public async Task<ServiceResult<object>> CancelOrderAsync(int userId, int orderId)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                    .ThenInclude(oi => oi.Inventory)
                .FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId);

            if (order == null)
            {
                return ServiceResult<object>.Failure("ORDER_NOT_FOUND", ErrorType.NotFound);
            }

            if (order.Status != "PENDING" && order.Status != "PENDING_PAYMENT")
            {
                return ServiceResult<object>.Failure("CANNOT_CANCEL_ORDER", ErrorType.Conflict);
            }

                foreach (var item in order.Items)
            {
                if (item.Inventory != null)
                {
                    item.Inventory.Quantity += item.Quantity;
                    _context.Inventories.Update(item.Inventory);
                }
            }

            order.Status = "CANCELLED";
            _context.Orders.Update(order);
            await _context.SaveChangesAsync();

            return ServiceResult<object>.Success("CANCEL_ORDER_SUCCESS");
        }

        public async Task<ServiceResult<PaginatedOrderResponseDto>> GetAllOrdersAsync(int page, int limit, string? status, string? search, string? dateFrom, string? dateTo)
        {
            var query = _context.Orders.AsQueryable();

            if (!string.IsNullOrEmpty(status))
                query = query.Where(o => o.Status == status);

            if (!string.IsNullOrEmpty(search))
                query = query.Where(o => o.CustomerName.Contains(search) || o.PhoneNumber.Contains(search) || o.OrderCode.Contains(search));

            if (!string.IsNullOrEmpty(dateFrom) && DateTime.TryParse(dateFrom, out var fromDate))
                query = query.Where(o => o.CreatedAt >= fromDate);

            if (!string.IsNullOrEmpty(dateTo) && DateTime.TryParse(dateTo, out var toDate))
            {
                var toDateEnd = toDate.Date.AddDays(1).AddTicks(-1);
                query = query.Where(o => o.CreatedAt <= toDateEnd);
            }

            var total = await query.CountAsync();
            var orders = await query
                .OrderByDescending(o => o.CreatedAt)
                .Skip((page - 1) * limit)
                .Take(limit)
                .Select(o => new OrderResponseDto
                {
                    Id = o.Id,
                    OrderCode = o.OrderCode,
                    Status = o.Status,
                    TotalPrice = o.TotalPrice,
                    CustomerName = o.CustomerName,
                    PhoneNumber = o.PhoneNumber,
                    Address = o.Address,
                    PaymentMethod = o.PaymentMethod,
                    AdminNote = o.AdminNote,
                    CreatedAt = o.CreatedAt
                })
                .ToListAsync();

            return ServiceResult<PaginatedOrderResponseDto>.Success("GET_ALL_ORDERS_SUCCESS", new PaginatedOrderResponseDto
            {
                Total = total,
                Page = page,
                Limit = limit,
                Orders = orders
            });
        }

        public async Task<ServiceResult<byte[]>> ExportOrdersCsvAsync(string? status, string? search, string? dateFrom, string? dateTo)
        {
            var query = _context.Orders.AsQueryable();

            if (!string.IsNullOrEmpty(status))
                query = query.Where(o => o.Status == status);

            if (!string.IsNullOrEmpty(search))
                query = query.Where(o => o.CustomerName.Contains(search) || o.PhoneNumber.Contains(search) || o.OrderCode.Contains(search));

            if (!string.IsNullOrEmpty(dateFrom) && DateTime.TryParse(dateFrom, out var fromDate))
                query = query.Where(o => o.CreatedAt >= fromDate);

            if (!string.IsNullOrEmpty(dateTo) && DateTime.TryParse(dateTo, out var toDate))
            {
                var toDateEnd = toDate.Date.AddDays(1).AddTicks(-1);
                query = query.Where(o => o.CreatedAt <= toDateEnd);
            }

            var orders = await query
                .OrderByDescending(o => o.CreatedAt)
                .ToListAsync();

            var sb = new System.Text.StringBuilder();
            sb.AppendLine("Mã đơn,Khách hàng,SĐT,Địa chỉ,Trạng thái,Tổng tiền (VND),Ngày tạo,Ghi chú");

            foreach (var o in orders)
            {
                var orderCode = !string.IsNullOrEmpty(o.OrderCode) ? o.OrderCode : $"#{o.Id}";
                var createdAtStr = o.CreatedAt.ToString("dd/MM/yyyy HH:mm");
                var address = $"\"{o.Address?.Replace("\"", "\"\"")}\"";
                var note = $"\"{o.AdminNote?.Replace("\"", "\"\"")}\"";
                
                sb.AppendLine($"{orderCode},{o.CustomerName},{o.PhoneNumber},{address},{o.Status},{(int)o.TotalPrice},{createdAtStr},{note}");
            }

            var bytes = System.Text.Encoding.UTF8.GetPreamble().Concat(System.Text.Encoding.UTF8.GetBytes(sb.ToString())).ToArray();
            return ServiceResult<byte[]>.Success("EXPORT_CSV_SUCCESS", bytes);
        }

        private static readonly Dictionary<string, List<string>> AllowedTransitions = new()
        {
            { "PENDING", new List<string> { "PROCESSING", "CANCELLED" } },
            { "PENDING_PAYMENT", new List<string> { "CANCELLED" } },
            { "PAID", new List<string> { "PROCESSING", "COMPLETED" } },
            { "PROCESSING", new List<string> { "COMPLETED", "CANCELLED" } }
        };

        public async Task<ServiceResult<BulkUpdateResultDto>> BulkUpdateStatusAsync(BulkUpdateStatusRequestDto payload)
        {
            int updated = 0;
            int skipped = 0;
            
            var orders = await _context.Orders
                .Include(o => o.Items)
                    .ThenInclude(i => i.Inventory)
                        .ThenInclude(inv => inv.Product)
                .Where(o => payload.OrderIds.Contains(o.Id))
                .ToListAsync();

            foreach (var order in orders)
            {
                if (!AllowedTransitions.TryGetValue(order.Status, out var allowed) || !allowed.Contains(payload.Status))
                {
                    skipped++;
                    continue;
                }

                if (payload.Status == "COMPLETED")
                {
                    foreach (var item in order.Items)
                    {
                        if (item.Inventory?.Product != null)
                        {
                            item.Inventory.Product.SoldCount += item.Quantity;
                            _context.Products.Update(item.Inventory.Product);
                        }
                    }
                }
                
                if (payload.Status == "CANCELLED")
                {
                    foreach (var item in order.Items)
                    {
                        if (item.Inventory != null)
                        {
                            item.Inventory.Quantity += item.Quantity;
                            _context.Inventories.Update(item.Inventory);
                        }
                    }
                }

                order.Status = payload.Status;
                _context.Orders.Update(order);
                updated++;
            }

            if (updated > 0)
                await _context.SaveChangesAsync();

            return ServiceResult<BulkUpdateResultDto>.Success("BULK_UPDATE_SUCCESS", new BulkUpdateResultDto { Updated = updated, Skipped = skipped });
        }

        public async Task<ServiceResult<OrderResponseDto>> GetAdminOrderDetailAsync(int orderId)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                    .ThenInclude(oi => oi.Inventory)
                        .ThenInclude(inv => inv.Product)
                .FirstOrDefaultAsync(o => o.Id == orderId);

            if (order == null)
            {
                return ServiceResult<OrderResponseDto>.Failure("ORDER_NOT_FOUND", ErrorType.NotFound);
            }

            var responseDto = new OrderResponseDto
            {
                Id = order.Id,
                OrderCode = order.OrderCode,
                Status = order.Status,
                TotalPrice = order.TotalPrice,
                CustomerName = order.CustomerName,
                PhoneNumber = order.PhoneNumber,
                Address = order.Address,
                PaymentMethod = order.PaymentMethod,
                AdminNote = order.AdminNote,
                CreatedAt = order.CreatedAt,
                Items = order.Items.Select(i => new OrderItemDto
                {
                    Id = i.Id,
                    Name = i.Inventory?.Product?.Name ?? "",
                    ImageURL = i.Inventory?.Product?.ImageURL ?? "",
                    Size = i.Inventory?.Size ?? "",
                    Quantity = i.Quantity,
                    Price = i.Price,
                    ItemTotalPrice = i.Price * i.Quantity
                }).ToList()
            };

            return ServiceResult<OrderResponseDto>.Success("GET_ADMIN_ORDER_DETAIL_SUCCESS", responseDto);
        }

        public async Task<ServiceResult<OrderResponseDto>> UpdateOrderStatusAsync(int orderId, UpdateStatusRequestDto payload)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                    .ThenInclude(oi => oi.Inventory)
                        .ThenInclude(inv => inv.Product)
                .FirstOrDefaultAsync(o => o.Id == orderId);

            if (order == null)
                return ServiceResult<OrderResponseDto>.Failure("ORDER_NOT_FOUND", ErrorType.NotFound);

            if (!AllowedTransitions.TryGetValue(order.Status, out var allowed) || !allowed.Contains(payload.Status))
                return ServiceResult<OrderResponseDto>.Failure("INVALID_STATUS_TRANSITION", ErrorType.Validation);

            if (payload.Status == "COMPLETED")
            {
                foreach (var item in order.Items)
                {
                    if (item.Inventory?.Product != null)
                    {
                        item.Inventory.Product.SoldCount += item.Quantity;
                        _context.Products.Update(item.Inventory.Product);
                    }
                }
            }

            if (payload.Status == "CANCELLED")
            {
                foreach (var item in order.Items)
                {
                    if (item.Inventory != null)
                    {
                        item.Inventory.Quantity += item.Quantity;
                        _context.Inventories.Update(item.Inventory);
                    }
                }
            }

            order.Status = payload.Status;
            _context.Orders.Update(order);
            await _context.SaveChangesAsync();

            var updatedOrderResult = await GetAdminOrderDetailAsync(order.Id);
            return ServiceResult<OrderResponseDto>.Success("UPDATE_ORDER_STATUS_SUCCESS", updatedOrderResult.Data);
        }

        public async Task<ServiceResult<OrderResponseDto>> UpdateOrderNoteAsync(int orderId, UpdateNoteRequestDto payload)
        {
            var order = await _context.Orders.FirstOrDefaultAsync(o => o.Id == orderId);
            if (order == null)
                return ServiceResult<OrderResponseDto>.Failure("ORDER_NOT_FOUND", ErrorType.NotFound);

            order.AdminNote = payload.Note;
            _context.Orders.Update(order);
            await _context.SaveChangesAsync();

            var updatedOrderResult = await GetAdminOrderDetailAsync(order.Id);
            return ServiceResult<OrderResponseDto>.Success("UPDATE_ORDER_NOTE_SUCCESS", updatedOrderResult.Data);
        }

        public async Task<ServiceResult<string>> GetOrderStatusByCodeAsync(string orderCode)
        {
            var order = await _context.Orders.FirstOrDefaultAsync(o => o.OrderCode == orderCode);
            if (order == null)
                return ServiceResult<string>.Failure("ORDER_NOT_FOUND", ErrorType.NotFound);

            return ServiceResult<string>.Success("GET_ORDER_STATUS_SUCCESS", order.Status);
        }

        public async Task<ServiceResult<object>> MarkOrderAsPaidAsync(string orderCode)
        {
            var order = await _context.Orders.FirstOrDefaultAsync(o => o.OrderCode == orderCode);
            if (order == null) return ServiceResult<object>.Failure("ORDER_NOT_FOUND", ErrorType.NotFound);

            if (order.Status == "PENDING_PAYMENT")
            {
                order.Status = "PAID";
                _context.Orders.Update(order);
                await _context.SaveChangesAsync();
                return ServiceResult<object>.Success("MARK_ORDER_AS_PAID_SUCCESS");
            }

            return ServiceResult<object>.Failure("ORDER_NOT_PENDING_PAYMENT", ErrorType.Conflict);
        }

        public async Task<ServiceResult<object>> CheckPayosStatusAsync(long orderCode)
        {
            var statusResult = await GetOrderStatusByCodeAsync(orderCode.ToString());
            var status = statusResult.Data;
            if (status == null) return ServiceResult<object>.Failure("NOT_FOUND", ErrorType.NotFound);

            if (status != "PENDING_PAYMENT") return ServiceResult<object>.Success("CHECK_PAYOS_STATUS_SUCCESS", new { status = status });

            try
            {
                var infoResult = await _payosService.GetPaymentLinkInformation(orderCode);
                var info = infoResult.Data;
                if (!infoResult.IsSuccess || info == null) return ServiceResult<object>.Success("CHECK_PAYOS_STATUS_SUCCESS", new { status = status, payosStatus = "null_response" });

                var payosStatus = info.Status.ToString();
                var paidStatuses = new[] { "paid", "completed", "approved", "received" };
                bool isPaid = paidStatuses.Contains(payosStatus.ToLowerInvariant());

                if (isPaid)
                {
                    await MarkOrderAsPaidAsync(orderCode.ToString());
                    return ServiceResult<object>.Success("CHECK_PAYOS_STATUS_SUCCESS", new { status = "PAID", payosStatus = payosStatus });
                }
                return ServiceResult<object>.Success("CHECK_PAYOS_STATUS_SUCCESS", new { status = status, payosStatus = payosStatus });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Lỗi khi check status PayOS: {OrderCode}", orderCode);
                return ServiceResult<object>.Failure("CHECK_PAYOS_ERROR", ErrorType.InternalServerError);
            }
        }

        public async Task<ServiceResult<object>> ConfirmPayosReturnAsync(long orderCode)
        {
            var statusResult = await GetOrderStatusByCodeAsync(orderCode.ToString());
            var status = statusResult.Data;
            if (status == null) return ServiceResult<object>.Success("CONFIRM_PAYOS_RETURN_SUCCESS", new { confirmed = false });

            if (status == "PAID") return ServiceResult<object>.Success("CONFIRM_PAYOS_RETURN_SUCCESS", new { confirmed = true, status = "PAID" });
            if (status != "PENDING_PAYMENT") return ServiceResult<object>.Success("CONFIRM_PAYOS_RETURN_SUCCESS", new { confirmed = false });

            try
            {
                var infoResult = await _payosService.GetPaymentLinkInformation(orderCode);
                var info = infoResult.Data;
                if (!infoResult.IsSuccess || info == null) return ServiceResult<object>.Success("CONFIRM_PAYOS_RETURN_SUCCESS", new { confirmed = false });

                var payosStatus = info.Status.ToString();
                var paidStatuses = new[] { "paid", "completed", "approved", "received" };
                bool isPaid = paidStatuses.Contains(payosStatus.ToLowerInvariant());

                if (isPaid)
                {
                    await MarkOrderAsPaidAsync(orderCode.ToString());
                    return ServiceResult<object>.Success("CONFIRM_PAYOS_RETURN_SUCCESS", new { confirmed = true, status = "PAID", payosStatus = payosStatus });
                }
                return ServiceResult<object>.Success("CONFIRM_PAYOS_RETURN_SUCCESS", new { confirmed = false, payosStatus = payosStatus });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Lỗi khi confirm return PayOS: {OrderCode}", orderCode);
                return ServiceResult<object>.Failure("CONFIRM_PAYOS_ERROR", ErrorType.InternalServerError);
            }
        }

        public async Task<ServiceResult<object>> CheckVnpayStatusAsync(string orderCode)
        {
            var statusResult = await GetOrderStatusByCodeAsync(orderCode);
            var status = statusResult.Data;
            if (status == null) return ServiceResult<object>.Failure("NOT_FOUND", ErrorType.NotFound);

            return ServiceResult<object>.Success("CHECK_VNPAY_STATUS_SUCCESS", new { status = status });
        }

        public async Task<ServiceResult<object>> VnpayConfirmReturnAsync(Dictionary<string, string> queryParams)
        {
            var queryCollection = new QueryCollection(queryParams.ToDictionary(k => k.Key, v => new Microsoft.Extensions.Primitives.StringValues(v.Value)));

            var verifyResult = _vnpayService.VerifyReturnParams(queryCollection);
            if (!verifyResult.IsSuccess || !verifyResult.Data)
                return ServiceResult<object>.Success("VNPAY_CONFIRM_RETURN_SUCCESS", new { confirmed = false, reason = "invalid_signature" });

            string responseCode = queryParams.ContainsKey("vnp_ResponseCode") ? queryParams["vnp_ResponseCode"] : "";
            string orderCode = queryParams.ContainsKey("vnp_TxnRef") ? queryParams["vnp_TxnRef"] : "";

            if (responseCode != "00")
                return ServiceResult<object>.Success("VNPAY_CONFIRM_RETURN_SUCCESS", new { confirmed = false, reason = $"vnpay_code:{responseCode}" });

            var statusResult = await GetOrderStatusByCodeAsync(orderCode);
            var status = statusResult.Data;
            if (status == null)
                return ServiceResult<object>.Success("VNPAY_CONFIRM_RETURN_SUCCESS", new { confirmed = false, reason = "order_not_found" });

            if (status == "PAID")
                return ServiceResult<object>.Success("VNPAY_CONFIRM_RETURN_SUCCESS", new { confirmed = true, status = "PAID" });

            if (status == "PENDING_PAYMENT")
            {
                await MarkOrderAsPaidAsync(orderCode);
                return ServiceResult<object>.Success("VNPAY_CONFIRM_RETURN_SUCCESS", new { confirmed = true, status = "PAID" });
            }

            return ServiceResult<object>.Success("VNPAY_CONFIRM_RETURN_SUCCESS", new { confirmed = false, reason = $"wrong_status:{status}" });
        }
        public async Task<ServiceResult<object>> HandlePayosWebhookAsync(PayOS.Models.Webhooks.Webhook body)
        {
            var verifyResult = await _payosService.VerifyPaymentWebhookData(body);
            if (verifyResult.IsSuccess && verifyResult.Data != null)
            {
                if (verifyResult.Data.Code == "00")
                {
                    await MarkOrderAsPaidAsync(verifyResult.Data.OrderCode.ToString());
                }
                return ServiceResult<object>.Success("PAYOS_WEBHOOK_SUCCESS");
            }
            return ServiceResult<object>.Failure(verifyResult.MessageCode, ErrorType.Validation);
        }

        public async Task<ServiceResult<object>> HandleVnpayIpnAsync(Microsoft.AspNetCore.Http.IQueryCollection queryParams)
        {
            var verifyResult = _vnpayService.VerifyReturnParams(queryParams);
            if (!verifyResult.IsSuccess || !verifyResult.Data)
                return ServiceResult<object>.Failure("INVALID_SIGNATURE", ErrorType.Validation);

            string responseCode = queryParams["vnp_ResponseCode"].ToString();
            string orderCode = queryParams["vnp_TxnRef"].ToString();

            if (responseCode == "00" && !string.IsNullOrEmpty(orderCode))
                await MarkOrderAsPaidAsync(orderCode);

            return ServiceResult<object>.Success("VNPAY_IPN_SUCCESS");
        }

        private async Task AutoCancelPayOsOrderAsync(int orderId)
        {
            await Task.Delay(TimeSpan.FromMinutes(5));

            try
            {
                using var scope = _scopeFactory.CreateScope();
                var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

                var order = await context.Orders
                    .Include(o => o.Items)
                        .ThenInclude(oi => oi.Inventory)
                    .FirstOrDefaultAsync(o => o.Id == orderId);

                if (order != null && order.Status == "PENDING_PAYMENT")
                {
                    foreach (var item in order.Items)
                    {
                        if (item.Inventory != null)
                        {
                            item.Inventory.Quantity += item.Quantity;
                            context.Inventories.Update(item.Inventory);
                        }
                    }

                    order.Status = "CANCELLED";
                    context.Orders.Update(order);
                    await context.SaveChangesAsync();

                    _logger.LogInformation($"🚨 Đã tự động hủy đơn {orderId} do quá hạn thanh toán PayOS.");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Lỗi trong quá trình chạy ngầm tự động hủy đơn hàng {orderId}");
            }
        }
    }
}