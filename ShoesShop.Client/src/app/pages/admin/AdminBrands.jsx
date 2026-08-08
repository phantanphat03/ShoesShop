import { useEffect, useState, useCallback } from "react";
import adminService from "../../services/admin.service";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, Check, X, Search, Loader2 } from "lucide-react";

export function AdminBrands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  const fetchBrands = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllBrands();
      setBrands(Array.isArray(res) ? res : (res.data || []));
    } catch { toast.error("Không thể tải danh sách thương hiệu"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchBrands(); }, [fetchBrands]);

  const handleAdd = async () => {
    if (!newName.trim()) return;
    setAdding(true);
    try {
      await adminService.createBrand(newName.trim());
      toast.success("Đã thêm thương hiệu");
      setNewName(""); setShowAddForm(false); fetchBrands();
    } catch (err) { toast.error(err?.response?.data?.messageCode ?? "Thêm thất bại"); }
    finally { setAdding(false); }
  };

  const handleEdit = async (id) => {
    if (!editName.trim()) return;
    try {
      await adminService.updateBrand(id, editName.trim());
      toast.success("Đã cập nhật"); setEditingId(null); fetchBrands();
    } catch (err) { toast.error(err?.response?.data?.messageCode ?? "Cập nhật thất bại"); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa thương hiệu "${name}"?`)) return;
    try { await adminService.deleteBrand(id); toast.success("Đã xóa"); fetchBrands(); }
    catch (err) { toast.error(err?.response?.data?.messageCode ?? "Xóa thất bại"); }
  };

  const filtered = brands.filter(b => b.name.toLowerCase().includes(search.toLowerCase()));
  const inputCls = "h-10 px-3.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:border-slate-400 transition-colors";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Quản lý thương hiệu</h1>
          <p className="text-gray-400 text-sm mt-0.5">Tổng: <strong className="text-slate-700">{brands.length}</strong> thương hiệu</p>
        </div>
        <button onClick={() => { setShowAddForm(true); setNewName(""); }}
          className="inline-flex items-center gap-2 h-10 px-5 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition-colors shadow-sm">
          <Plus size={15} /> Thêm thương hiệu
        </button>
      </div>

      {showAddForm && (
        <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4">
          <input
            autoFocus
            className={`flex-1 ${inputCls} max-w-xs`}
            placeholder="Nhập tên thương hiệu mới..."
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") handleAdd(); if (e.key === "Escape") { setShowAddForm(false); setNewName(""); } }}
          />
          <button onClick={handleAdd} disabled={adding || !newName.trim()}
            className="inline-flex items-center gap-1.5 h-10 px-4 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 disabled:opacity-40 transition-colors">
            <Check size={14} /> {adding ? "Đang thêm..." : "Xác nhận"}
          </button>
          <button onClick={() => { setShowAddForm(false); setNewName(""); }}
            className="inline-flex items-center gap-1.5 h-10 px-4 border border-gray-200 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors">
            <X size={14} /> Hủy
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 h-10 px-4 bg-white border border-gray-200 rounded-xl max-w-sm">
        <Search size={14} className="text-gray-400 shrink-0" />
        <input className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400"
          placeholder="Tìm thương hiệu..."
          value={search} onChange={e => setSearch(e.target.value)} />
        {search && <button onClick={() => setSearch("")} className="text-gray-400 hover:text-slate-700"><X size={13} /></button>}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-16"><Loader2 className="size-6 text-slate-300 animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">
            {search ? `Không tìm thấy "${search}"` : "Chưa có thương hiệu nào"}
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                {["ID", "Tên thương hiệu", "Thao tác"].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(b => (
                <tr key={b.id} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3.5 text-xs text-gray-400 font-mono w-16">#{b.id}</td>
                  <td className="px-5 py-3.5">
                    {editingId === b.id ? (
                      <input
                        autoFocus
                        className="h-9 px-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-slate-400 transition-colors w-full max-w-xs"
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter") handleEdit(b.id); if (e.key === "Escape") setEditingId(null); }}
                      />
                    ) : (
                      <span className="text-sm font-semibold text-slate-900">{b.name}</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-2">
                      {editingId === b.id ? (
                        <>
                          <button onClick={() => handleEdit(b.id)} className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors">
                            <Check size={12} /> Lưu
                          </button>
                          <button onClick={() => setEditingId(null)} className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
                            <X size={12} /> Hủy
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => { setEditingId(b.id); setEditName(b.name); }}
                            className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors">
                            <Pencil size={12} /> Sửa
                          </button>
                          <button onClick={() => handleDelete(b.id, b.name)}
                            className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                            <Trash2 size={12} /> Xóa
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
