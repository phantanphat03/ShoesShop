import { useEffect, useState, useCallback } from "react";
import adminService from "../../services/admin.service";
import { toast } from "sonner";
import { Search, ChevronLeft, ChevronRight, ShieldCheck, User, ShoppingBag, X, Loader2 } from "lucide-react";

const STATUS_TW = { PENDING:"bg-amber-50 text-amber-600", PENDING_PAYMENT:"bg-orange-50 text-orange-600", PROCESSING:"bg-indigo-50 text-indigo-600", COMPLETED:"bg-emerald-50 text-emerald-600", CANCELLED:"bg-red-50 text-red-600", PAID:"bg-teal-50 text-teal-700" };
const STATUS_LABELS = { PENDING:"Chờ xác nhận", PENDING_PAYMENT:"Chờ thanh toán", PROCESSING:"Đang xử lý", COMPLETED:"Đã giao", CANCELLED:"Đã hủy", PAID:"Đã thanh toán" };

export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const limit = 20;

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllUsers({ page, limit, search: search || undefined });
      setUsers(res.users); setTotal(res.total);
    } catch { toast.error("Không thể tải danh sách người dùng"); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleViewOrders = async (user) => {
    setSelectedUser(user); setOrdersLoading(true);
    try { const orders = await adminService.getUserOrders(user.id); setUserOrders(orders); }
    catch { toast.error("Không thể tải lịch sử mua hàng"); }
    finally { setOrdersLoading(false); }
  };

  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Đổi quyền thành "${newRole}"?`)) return;
    try { await adminService.updateUserRole(userId, newRole); toast.success("Đã cập nhật quyền"); fetchUsers(); }
    catch (err) { toast.error(err?.response?.data?.messageCode ?? "Cập nhật thất bại"); }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-black text-slate-900">Quản lý người dùng</h1>
        <p className="text-gray-400 text-sm mt-0.5">Tổng: <strong className="text-slate-700">{total}</strong> tài khoản</p>
      </div>

      <div className="flex items-center gap-2 h-10 px-4 bg-white border border-gray-200 rounded-xl max-w-md">
        <Search size={14} className="text-gray-400 shrink-0" />
        <input className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400"
          placeholder="Tìm theo tên hoặc email..."
          value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-16"><Loader2 className="size-6 text-slate-300 animate-spin" /></div>
        ) : users.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">Không có người dùng nào</div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                {["ID", "Tên", "Email", "SĐT", "Xác thực", "Quyền", "Ngày tham gia", "Thao tác"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3.5 text-xs text-gray-400 font-mono">#{u.id}</td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-slate-900">{u.name}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-500">{u.email}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-500">{u.phone || "—"}</td>
                  <td className="px-4 py-3.5">
                    {u.isVerified
                      ? <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">✓ Đã xác thực</span>
                      : <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-600">✗ Chưa xác thực</span>}
                  </td>
                  <td className="px-4 py-3.5">
                    {u.role === "Admin"
                      ? <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-900 text-white"><ShieldCheck size={10} />ADMIN</span>
                      : <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600"><User size={10} />NGƯỜI DÙNG</span>}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-gray-400">{u.createdAt ? new Date(u.createdAt).toLocaleDateString("vi-VN") : "—"}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex gap-1.5 flex-wrap">
                      <button onClick={() => handleViewOrders(u)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors">
                        <ShoppingBag size={11} /> Đơn hàng
                      </button>
                      {u.role !== "Admin" && (
                        <button onClick={() => handleRoleChange(u.id, "Admin")} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors">
                          Thăng Admin
                        </button>
                      )}
                      {u.role !== "User" && (
                        <button onClick={() => handleRoleChange(u.id, "User")} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                          Hạ xuống User
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="h-9 w-9 flex items-center justify-center rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 transition-colors"><ChevronLeft size={15} /></button>
          <span className="text-sm font-semibold text-slate-700">{page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="h-9 w-9 flex items-center justify-center rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 transition-colors"><ChevronRight size={15} /></button>
        </div>
      )}

      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedUser(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto p-7 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-lg font-black text-slate-900">Lịch sử mua hàng</h2>
                <p className="text-sm text-gray-400 mt-0.5">{selectedUser.name} — {selectedUser.email}</p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="p-2 rounded-xl bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"><X size={15} /></button>
            </div>
            {ordersLoading ? (
              <div className="flex justify-center py-10"><Loader2 className="size-6 text-slate-300 animate-spin" /></div>
            ) : userOrders.length === 0 ? (
              <p className="text-center text-gray-400 py-10 text-sm">Chưa có đơn hàng nào</p>
            ) : (
              <div className="flex flex-col gap-2">
                {userOrders.map(o => (
                  <div key={o.id} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{o.orderCode ?? `#${o.id}`}</p>
                      <p className="text-xs text-gray-400">{o.createdAt ? new Date(o.createdAt).toLocaleDateString("vi-VN") : "—"} · {o.itemCount} sản phẩm</p>
                    </div>
                    <span className="text-sm font-bold text-slate-900 shrink-0">{Number(o.totalPrice).toLocaleString("vi-VN")}₫</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${STATUS_TW[o.status] || "bg-gray-100 text-gray-600"}`}>
                      {STATUS_LABELS[o.status] || o.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
