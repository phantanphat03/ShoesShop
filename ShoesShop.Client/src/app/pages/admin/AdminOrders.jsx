import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router";
import adminService from "../../services/admin.service";
import { toast } from "sonner";
import {
  Search, ChevronLeft, ChevronRight, RefreshCw,
  Eye, X, Download, Loader2,
} from "lucide-react";

const STATUS_OPTIONS = ["", "PENDING", "PENDING_PAYMENT", "PROCESSING", "COMPLETED", "CANCELLED", "PAID"];
const STATUS_LABELS = {
  "": "Tất cả", PENDING: "Chờ xác nhận", PENDING_PAYMENT: "Chờ thanh toán",
  PROCESSING: "Đang xử lý", COMPLETED: "Đã giao", CANCELLED: "Đã hủy", PAID: "Đã thanh toán",
};
const STATUS_TW = {
  PENDING: "bg-amber-50 text-amber-600", PENDING_PAYMENT: "bg-orange-50 text-orange-600",
  PROCESSING: "bg-indigo-50 text-indigo-600", COMPLETED: "bg-emerald-50 text-emerald-600",
  CANCELLED: "bg-red-50 text-red-600", PAID: "bg-teal-50 text-teal-700",
};
const STATUS_DOT = {
  PENDING: "#d97706", PENDING_PAYMENT: "#ea580c", PROCESSING: "#4f46e5",
  COMPLETED: "#16a34a", CANCELLED: "#dc2626", PAID: "#0f766e",
};
const UPDATE_OPTIONS = ["PENDING", "PROCESSING", "COMPLETED", "CANCELLED"];

export function AdminOrders() {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [checkedIds, setCheckedIds] = useState(new Set());
  const [bulkStatus, setBulkStatus] = useState("");
  const [detailLoading, setDetailLoading] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const limit = 15;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllOrders({
        page, limit, status: status || undefined, search: search || undefined,
        date_from: dateFrom || undefined, date_to: dateTo || undefined,
      });
      setOrders(res.orders);
      setTotal(res.total);
    } catch { toast.error("Không thể tải danh sách đơn hàng"); }
    finally { setLoading(false); }
  }, [page, status, search, dateFrom, dateTo]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await adminService.updateOrderStatus(orderId, newStatus);
      toast.success(`Đã cập nhật → ${STATUS_LABELS[newStatus]}`);
      fetchOrders();
      if (selectedOrder?.id === orderId) setSelectedOrder(p => ({ ...p, status: newStatus }));
    } catch (err) { toast.error(err?.response?.data?.messageCode ?? "Cập nhật thất bại"); }
  };

  const handleViewDetail = async (orderId) => {
    setDetailLoading(true);
    try {
      const detail = await adminService.getOrderDetail(orderId);
      setSelectedOrder(detail);
      setNoteText(detail.adminNote || "");
    } catch { toast.error("Không thể tải chi tiết đơn hàng"); }
    finally { setDetailLoading(false); }
  };

  const toggleCheck = (id) => setCheckedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => checkedIds.size === orders.length ? setCheckedIds(new Set()) : setCheckedIds(new Set(orders.map(o => o.id)));

  const handleBulkUpdate = async () => {
    if (!bulkStatus || !checkedIds.size) return;
    try {
      const res = await adminService.bulkUpdateOrderStatus([...checkedIds], bulkStatus);
      toast.success(`Đã cập nhật ${res.updated} đơn, bỏ qua ${res.skipped}`);
      setCheckedIds(new Set()); setBulkStatus(""); fetchOrders();
    } catch { toast.error("Cập nhật hàng loạt thất bại"); }
  };

  const handleSaveNote = async () => {
    if (!selectedOrder) return;
    setNoteSaving(true);
    try {
      await adminService.updateOrderNote(selectedOrder.id, noteText);
      setSelectedOrder(p => ({ ...p, adminNote: noteText }));
      toast.success("Đã lưu ghi chú");
    } catch { toast.error("Lưu thất bại"); }
    finally { setNoteSaving(false); }
  };

  const totalPages = Math.ceil(total / limit);
  const inputCls = "h-10 px-4 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:border-slate-400 transition-colors";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Quản lý đơn hàng</h1>
          <p className="text-gray-400 text-sm mt-0.5">Tổng: <strong className="text-slate-700">{total}</strong> đơn hàng</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchOrders} className="inline-flex items-center gap-2 h-10 px-4 border border-gray-200 rounded-xl text-sm font-semibold text-slate-700 bg-white hover:bg-gray-50 transition-colors">
            <RefreshCw size={14} /> Làm mới
          </button>
          <button
            className="inline-flex items-center gap-2 h-10 px-4 border border-emerald-200 rounded-xl text-sm font-semibold text-emerald-700 bg-white hover:bg-emerald-50 transition-colors"
            onClick={async () => {
              try {
                const blob = await adminService.exportOrdersCSV({ status: status || undefined, search: search || undefined, date_from: dateFrom || undefined, date_to: dateTo || undefined });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a"); a.href = url; a.download = "don-hang.csv"; a.click();
                URL.revokeObjectURL(url);
              } catch { toast.error("Xuất CSV thất bại"); }
            }}
          >
            <Download size={14} /> Xuất CSV
          </button>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px] flex items-center gap-2 h-10 px-4 bg-white border border-gray-200 rounded-xl">
          <Search size={14} className="text-gray-400 shrink-0" />
          <input className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400"
            placeholder="Tìm tên hoặc số điện thoại..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className={inputCls} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
          {STATUS_OPTIONS.map(v => <option key={v} value={v}>{STATUS_LABELS[v]}</option>)}
        </select>
        <input type="date" className={inputCls} value={dateFrom} title="Từ ngày" onChange={e => { setDateFrom(e.target.value); setPage(1); }} />
        <span className="self-center text-gray-300 text-sm">—</span>
        <input type="date" className={inputCls} value={dateTo} title="Đến ngày" onChange={e => { setDateTo(e.target.value); setPage(1); }} />
      </div>

      {checkedIds.size > 0 && (
        <div className="flex items-center gap-3 bg-violet-50 border border-violet-100 rounded-2xl px-4 py-3 flex-wrap">
          <span className="text-sm font-bold text-violet-700">Đã chọn {checkedIds.size} đơn</span>
          <select className={inputCls} value={bulkStatus} onChange={e => setBulkStatus(e.target.value)}>
            <option value="">-- Chọn trạng thái --</option>
            {UPDATE_OPTIONS.map(v => <option key={v} value={v}>{STATUS_LABELS[v]}</option>)}
          </select>
          <button onClick={handleBulkUpdate} disabled={!bulkStatus}
            className="h-10 px-4 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 disabled:opacity-40 transition-colors">
            Áp dụng
          </button>
          <button onClick={() => { setCheckedIds(new Set()); setBulkStatus(""); }}
            className="h-10 px-4 bg-white border border-gray-200 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors">
            Bỏ chọn
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-16"><Loader2 className="size-6 text-slate-300 animate-spin" /></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">Không có đơn hàng nào</div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                {["", "Mã đơn", "Khách hàng", "SĐT", "Tổng tiền", "Trạng thái", "Cập nhật", "Ngày tạo", ""].map((h, i) => (
                  <th key={i} className="px-4 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wide">
                    {i === 0 ? <input type="checkbox" checked={checkedIds.size === orders.length && orders.length > 0} onChange={toggleAll} className="cursor-pointer" /> : h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id} className={`border-t border-gray-50 hover:bg-gray-50/50 transition-colors ${checkedIds.has(order.id) ? "bg-violet-50/40" : ""}`}>
                  <td className="px-4 py-3.5">
                    <input type="checkbox" checked={checkedIds.has(order.id)} onChange={() => toggleCheck(order.id)} className="cursor-pointer" />
                  </td>
                  <td className="px-4 py-3.5 text-sm font-mono font-semibold text-slate-700">{order.orderCode ?? `#${order.id}`}</td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-slate-900">{order.customerName}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-500">{order.phoneNumber}</td>
                  <td className="px-4 py-3.5 text-sm font-bold text-slate-900">{Number(order.totalPrice).toLocaleString("vi-VN")}₫</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_TW[order.status] || "bg-gray-100 text-gray-600"}`}>
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <select className="h-8 px-2 rounded-lg border border-gray-200 text-xs bg-white focus:outline-none focus:border-slate-400 cursor-pointer"
                      value={order.status} onChange={e => handleStatusChange(order.id, e.target.value)}>
                      {UPDATE_OPTIONS.map(v => <option key={v} value={v}>{STATUS_LABELS[v]}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-gray-400">{order.createdAt ? new Date(order.createdAt).toLocaleDateString("vi-VN") : "—"}</td>
                  <td className="px-4 py-3.5">
                    <button onClick={() => handleViewDetail(order.id)}
                      className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-900 hover:text-white transition-colors">
                      <Eye size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
            className="h-9 w-9 flex items-center justify-center rounded-xl border border-gray-200 bg-white text-slate-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">
            <ChevronLeft size={15} />
          </button>
          <span className="text-sm font-semibold text-slate-700">{page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
            className="h-9 w-9 flex items-center justify-center rounded-xl border border-gray-200 bg-white text-slate-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">
            <ChevronRight size={15} />
          </button>
        </div>
      )}

      {(selectedOrder || detailLoading) && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 shadow-2xl" onClick={e => e.stopPropagation()}>

            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Chi tiết đơn {selectedOrder?.orderCode ?? `#${selectedOrder?.id}`}
                </h2>
                {selectedOrder?.status && (
                  <span className={`mt-1.5 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_TW[selectedOrder.status] || "bg-gray-100 text-gray-600"}`}>
                    {STATUS_LABELS[selectedOrder.status]}
                  </span>
                )}
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 rounded-xl bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors">
                <X size={16} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex justify-center py-10"><Loader2 className="size-6 text-slate-300 animate-spin" /></div>
            ) : selectedOrder && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 bg-gray-50 rounded-2xl p-4">
                  {[
                    ["Khách hàng", selectedOrder.customerName],
                    ["Số điện thoại", selectedOrder.phoneNumber],
                    ["Địa chỉ", selectedOrder.address],
                    ["Ngày đặt", selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString("vi-VN") : "—"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
                      <p className="text-sm font-medium text-slate-700">{value}</p>
                    </div>
                  ))}
                </div>

                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Sản phẩm đặt mua</p>
                  <div className="flex flex-col gap-2">
                    {selectedOrder.items?.map(item => (
                      <div key={item.id} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                        <img src={item.imageURL} alt={item.name} className="size-14 rounded-xl object-cover bg-gray-200 shrink-0"
                          onError={e => { e.target.src = "https://placehold.co/56x56/f3f4f6/9ca3af?text=Shoe"; }} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{item.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">Cỡ {item.size} × {item.quantity}</p>
                        </div>
                        <p className="text-sm font-bold text-slate-900 shrink-0">{Number(item.itemTotalPrice).toLocaleString("vi-VN")}₫</p>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedOrder.status_logs?.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Lịch sử trạng thái</p>
                    <div className="flex flex-col">
                      {selectedOrder.status_logs.map((log, i) => (
                        <div key={i} className="flex gap-3 items-start">
                          <div className="flex flex-col items-center w-5 shrink-0">
                            <div className="size-2.5 rounded-full mt-1 shrink-0" style={{ background: STATUS_DOT[log.toStatus] || "#94a3b8" }} />
                            {i < selectedOrder.status_logs.length - 1 && <div className="w-0.5 flex-1 bg-gray-100 min-h-[20px]" />}
                          </div>
                          <div className="pb-4">
                            <p className="text-sm font-semibold" style={{ color: STATUS_DOT[log.toStatus] || "#374151" }}>
                              {STATUS_LABELS[log.toStatus] || log.toStatus}
                            </p>
                            {log.fromStatus && <p className="text-xs text-gray-400">từ {STATUS_LABELS[log.fromStatus]}</p>}
                            <p className="text-xs text-gray-400">{log.createdAt ? new Date(log.createdAt).toLocaleString("vi-VN") : ""}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Ghi chú nội bộ</p>
                  <textarea rows={3} value={noteText} onChange={e => setNoteText(e.target.value)}
                    placeholder="Ghi chú cho nhân viên (khách không thấy)..."
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm resize-none focus:outline-none focus:border-slate-400 transition-colors" />
                  <button onClick={handleSaveNote} disabled={noteSaving}
                    className="mt-2 h-9 px-4 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 disabled:opacity-40 transition-colors">
                    {noteSaving ? "Đang lưu..." : "Lưu ghi chú"}
                  </button>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <span className="text-xs text-gray-400">Tổng thanh toán: </span>
                    <span className="text-xl font-black text-slate-900">{Number(selectedOrder.totalPrice).toLocaleString("vi-VN")}₫</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-400">Đổi trạng thái:</span>
                    <select className="h-9 px-3 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-slate-400 cursor-pointer"
                      value={selectedOrder.status} onChange={e => handleStatusChange(selectedOrder.id, e.target.value)}>
                      {UPDATE_OPTIONS.map(v => <option key={v} value={v}>{STATUS_LABELS[v]}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
