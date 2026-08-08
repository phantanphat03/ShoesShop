import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { ChevronLeft, Plus, Trash2, Save, X, Pencil, Package } from "lucide-react";
import InventoryService from "../../services/inventory.service";
import adminService from "../../services/admin.service";

export function AdminProductInventory() {
  const { id: productId } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [inventories, setInventories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isAdding, setIsAdding] = useState(false);
  const [newSize, setNewSize] = useState("");
  const [newQuantity, setNewQuantity] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editSize, setEditSize] = useState("");
  const [editQuantity, setEditQuantity] = useState("");

  const fetchProductAndInventories = useCallback(async () => {
    try {
      setLoading(true);
      const [prodRes, invRes] = await Promise.all([
        adminService.getProductById(productId),
        InventoryService.getByProductId(productId)
      ]);
      setProduct(prodRes.data || prodRes);
      setInventories(Array.isArray(invRes) ? invRes : (invRes?.data || []));
    } catch {
      toast.error("Không thể tải dữ liệu tồn kho");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchProductAndInventories();
  }, [fetchProductAndInventories]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newSize.trim() || newQuantity === "") return;
    try {
      await InventoryService.createInventory(productId, {
        size: newSize.trim(),
        quantity: parseInt(newQuantity, 10)
      });
      toast.success("Đã thêm cỡ giày thành công");
      setIsAdding(false);
      setNewSize("");
      setNewQuantity("");
      fetchProductAndInventories();
    } catch (err) {
      toast.error(err.response?.data?.messageCode || "Lỗi khi thêm cỡ giày");
    }
  };

  const handleEditClick = (inv) => {
    setEditingId(inv.id);
    setEditSize(inv.size);
    setEditQuantity(inv.quantity);
  };

  const handleSaveEdit = async (invId) => {
    if (!editSize.trim() || editQuantity === "") return;
    try {
      await InventoryService.updateInventory(invId, {
        size: editSize.trim(),
        quantity: parseInt(editQuantity, 10)
      });
      toast.success("Cập nhật thành công");
      setEditingId(null);
      fetchProductAndInventories();
    } catch (err) {
      toast.error(err.response?.data?.messageCode || "Lỗi khi cập nhật");
    }
  };

  const handleDelete = async (invId) => {
    if (!window.confirm("Xác nhận xóa cỡ giày này?")) return;
    try {
      await InventoryService.deleteInventory(invId);
      toast.success("Đã xóa cỡ giày");
      fetchProductAndInventories();
    } catch {
      toast.error("Lỗi khi xóa cỡ giày");
    }
  };

  if (loading) {
    return <div style={s.center}><div style={s.spinner} /></div>;
  }

  return (
    <div style={{ animation: "fadeIn 0.3s ease", paddingBottom: 40 }}>
      <button style={s.backBtn} onClick={() => navigate("/admin/products")}>
        <ChevronLeft size={16} style={{ marginRight: 4 }} /> Quay lại sản phẩm
      </button>

      <div style={s.header}>
        <h1 style={s.title}>Quản lý tồn kho (Cỡ giày)</h1>
        <p style={s.subtitle}>
          Sản phẩm: <strong>{product?.name}</strong>
        </p>
      </div>

      <div style={s.card}>
        <div style={s.cardHeader}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Package size={20} color="#7c3aed" />
            <h2 style={{ fontSize: 18, margin: 0, fontWeight: 700 }}>Danh sách cỡ giày</h2>
          </div>
          {!isAdding && (
            <button style={s.addBtn} onClick={() => setIsAdding(true)}>
              <Plus size={16} style={{ marginRight: 4 }} /> Thêm cỡ
            </button>
          )}
        </div>

        {isAdding && (
          <div style={s.addForm}>
            <input
              style={s.input}
              placeholder="Nhập cỡ (VD: 42, M, L...)"
              value={newSize}
              onChange={e => setNewSize(e.target.value)}
            />
            <input
              style={s.input}
              type="number"
              min="0"
              placeholder="Số lượng"
              value={newQuantity}
              onChange={e => setNewQuantity(e.target.value)}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button style={s.saveBtn} onClick={handleAdd}><Save size={14} /> Lưu</button>
              <button style={s.cancelBtn} onClick={() => setIsAdding(false)}><X size={14} /> Hủy</button>
            </div>
          </div>
        )}

        {inventories.length === 0 && !isAdding ? (
          <div style={s.empty}>Chưa có cỡ giày nào cho sản phẩm này.</div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                <th style={s.th}>Cỡ giày</th>
                <th style={s.th}>Số lượng</th>
                <th style={{ ...s.th, width: 120, textAlign: "right" }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {inventories.map(inv => (
                <tr key={inv.id} style={s.tr}>
                  {editingId === inv.id ? (
                    <>
                      <td style={s.td}>
                        <input
                          style={s.inputSmall}
                          value={editSize}
                          onChange={e => setEditSize(e.target.value)}
                        />
                      </td>
                      <td style={s.td}>
                        <input
                          style={s.inputSmall}
                          type="number"
                          min="0"
                          value={editQuantity}
                          onChange={e => setEditQuantity(e.target.value)}
                        />
                      </td>
                      <td style={{ ...s.td, textAlign: "right" }}>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          <button style={s.iconSaveBtn} onClick={() => handleSaveEdit(inv.id)}>
                            <Save size={14} />
                          </button>
                          <button style={s.iconCancelBtn} onClick={() => setEditingId(null)}>
                            <X size={14} />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ ...s.td, fontWeight: 600 }}>{inv.size}</td>
                      <td style={s.td}>
                        {inv.quantity === 0 ? (
                          <span style={{ color: "#dc2626", fontWeight: 600 }}>Hết hàng</span>
                        ) : (
                          <span>{inv.quantity}</span>
                        )}
                      </td>
                      <td style={{ ...s.td, textAlign: "right" }}>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          <button style={s.editBtn} onClick={() => handleEditClick(inv)}>
                            <Pencil size={14} />
                          </button>
                          <button style={s.deleteBtn} onClick={() => handleDelete(inv.id)}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const s = {
  header: { marginBottom: 24 },
  title: { fontSize: 26, fontWeight: 800, color: "#1e1b4b", margin: "0 0 4px" },
  subtitle: { fontSize: 16, color: "#4b5563", margin: 0 },
  backBtn: {
    display: "inline-flex", alignItems: "center", color: "#6b7280",
    background: "transparent", border: "none", cursor: "pointer",
    fontSize: 14, fontWeight: 600, padding: 0, marginBottom: 20,
    transition: "color 0.2s"
  },
  card: {
    background: "#fff", borderRadius: 16, border: "1.5px solid #f3f4f6",
    overflow: "hidden", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)"
  },
  cardHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "20px 24px", borderBottom: "1.5px solid #f3f4f6"
  },
  addBtn: {
    display: "flex", alignItems: "center", background: "#f3f4f6",
    color: "#374151", border: "none", borderRadius: 8, padding: "8px 14px",
    fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.2s"
  },
  addForm: {
    display: "flex", gap: 12, padding: "20px 24px", background: "#f9fafb",
    borderBottom: "1.5px solid #f3f4f6", alignItems: "center"
  },
  input: {
    padding: "10px 14px", borderRadius: 8, border: "1.5px solid #e5e7eb",
    fontSize: 14, flex: 1, outline: "none"
  },
  inputSmall: {
    padding: "6px 10px", borderRadius: 6, border: "1.5px solid #e5e7eb",
    fontSize: 14, width: "100px", outline: "none"
  },
  saveBtn: {
    display: "flex", alignItems: "center", gap: 4, background: "#10b981",
    color: "#fff", border: "none", borderRadius: 8, padding: "10px 14px",
    fontSize: 13, fontWeight: 600, cursor: "pointer"
  },
  cancelBtn: {
    display: "flex", alignItems: "center", gap: 4, background: "#f3f4f6",
    color: "#374151", border: "none", borderRadius: 8, padding: "10px 14px",
    fontSize: 13, fontWeight: 600, cursor: "pointer"
  },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "#f9fafb" },
  th: { padding: "14px 24px", textAlign: "left", fontSize: 13, fontWeight: 700, color: "#6b7280", textTransform: "uppercase" },
  tr: { borderTop: "1px solid #f3f4f6" },
  td: { padding: "14px 24px", fontSize: 14, color: "#374151", verticalAlign: "middle" },
  editBtn: {
    background: "#ede9fe", color: "#7c3aed", border: "none", borderRadius: 6,
    padding: "8px", cursor: "pointer", display: "flex"
  },
  deleteBtn: {
    background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 6,
    padding: "8px", cursor: "pointer", display: "flex"
  },
  iconSaveBtn: {
    background: "#d1fae5", color: "#059669", border: "none", borderRadius: 6,
    padding: "8px", cursor: "pointer", display: "flex"
  },
  iconCancelBtn: {
    background: "#f3f4f6", color: "#4b5563", border: "none", borderRadius: 6,
    padding: "8px", cursor: "pointer", display: "flex"
  },
  empty: { textAlign: "center", padding: 60, color: "#9ca3af", fontSize: 15 },
  center: { display: "flex", alignItems: "center", justifyContent: "center", padding: 60 },
  spinner: {
    width: 36, height: 36, border: "3px solid #ede9fe",
    borderTopColor: "#7c3aed", borderRadius: "50%", animation: "spin 1s linear infinite"
  }
};
