import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Search, Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Package, Loader2 } from "lucide-react";
import adminService from "../../services/admin.service";

const PRODUCT_STATUS_LABELS = { DRAFT: "Nháp", ACTIVE: "Đang bán", DISCONTINUED: "Ngừng bán" };
const PRODUCT_STATUS_TW = {
  DRAFT:        "bg-gray-100 text-gray-600",
  ACTIVE:       "bg-emerald-50 text-emerald-700",
  DISCONTINUED: "bg-red-50 text-red-600",
};

export function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 15;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getProducts({ page, limit, search: search || undefined });
      setProducts(res.data || []);
      setTotal(res.pagination?.totalItems || 0);
    } catch { toast.error("Không thể tải danh sách sản phẩm"); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa sản phẩm này?")) return;
    try { await adminService.deleteProduct(id); toast.success("Đã xóa sản phẩm"); fetchProducts(); }
    catch { toast.error("Xóa thất bại"); }
  };

  const handleStatusChange = async (id, newStatus) => {
    try { await adminService.updateProductStatus(id, newStatus); toast.success(`Đã chuyển sang: ${PRODUCT_STATUS_LABELS[newStatus]}`); fetchProducts(); }
    catch { toast.error("Thao tác thất bại"); }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Quản lý sản phẩm</h1>
          <p className="text-gray-400 text-sm mt-0.5">Tổng: <strong className="text-slate-700">{total}</strong> sản phẩm</p>
        </div>
        <button onClick={() => navigate("/admin/products/new")}
          className="inline-flex items-center gap-2 h-10 px-5 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition-colors shadow-sm">
          <Plus size={15} /> Thêm sản phẩm
        </button>
      </div>

      <div className="flex items-center gap-2 h-10 px-4 bg-white border border-gray-200 rounded-xl max-w-md">
        <Search size={14} className="text-gray-400 shrink-0" />
        <input className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400"
          placeholder="Tìm theo tên sản phẩm..."
          value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-16"><Loader2 className="size-6 text-slate-300 animate-spin" /></div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">Không có sản phẩm nào</div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                {["", "Tên sản phẩm", "Giá gốc", "Giá bán", "Giảm", "Thương hiệu", "Trạng thái", "Thao tác"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <img src={p.imageURL} alt={p.name} className="size-12 rounded-xl object-cover bg-gray-100"
                      onError={e => { e.target.src = "https://placehold.co/48x48/f3f4f6/9ca3af?text=IMG"; }} />
                  </td>
                  <td className="px-4 py-3 max-w-[200px]">
                    <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400 truncate">{p.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-400 line-through">{Number(p.originalPrice).toLocaleString("vi-VN")}₫</td>
                  <td className="px-4 py-3 text-sm font-bold text-slate-900">{Number(p.price).toLocaleString("vi-VN")}₫</td>
                  <td className="px-4 py-3">
                    {p.discount > 0 && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-red-50 text-red-600">-{p.discount}%</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">{p.brand}</td>
                  <td className="px-4 py-3">
                    <select
                      value={p.productStatus || "ACTIVE"}
                      onChange={e => handleStatusChange(p.id, e.target.value)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-lg border-none cursor-pointer outline-none ${PRODUCT_STATUS_TW[p.productStatus] || "bg-gray-100 text-gray-600"}`}
                    >
                      {Object.entries(PRODUCT_STATUS_LABELS).map(([v, label]) => (
                        <option key={v} value={v}>{label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button onClick={() => navigate(`/admin/products/${p.id}/inventory`)} title="Tồn kho"
                        className="p-1.5 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-100 transition-colors">
                        <Package size={13} />
                      </button>
                      <button onClick={() => navigate(`/admin/products/${p.id}/edit`)}
                        className="p-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => handleDelete(p.id)}
                        className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
                        <Trash2 size={13} />
                      </button>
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
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
            className="h-9 w-9 flex items-center justify-center rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 transition-colors">
            <ChevronLeft size={15} />
          </button>
          <span className="text-sm font-semibold text-slate-700">{page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
            className="h-9 w-9 flex items-center justify-center rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 transition-colors">
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
