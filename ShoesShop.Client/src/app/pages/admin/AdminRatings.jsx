import { useEffect, useState, useCallback } from "react";
import adminService from "../../services/admin.service";
import { toast } from "sonner";
import { Star, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

export function AdminRatings() {
  const [ratings, setRatings] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [minRating, setMinRating] = useState("");
  const limit = 20;

  const fetchRatings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllRatings({
        page, limit,
        min_rating: minRating || undefined,
      });
      setRatings(res.ratings);
      setTotal(res.total);
    } catch {
      toast.error("Không thể tải danh sách đánh giá");
    } finally {
      setLoading(false);
    }
  }, [page, minRating]);

  useEffect(() => { fetchRatings(); }, [fetchRatings]);

  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa đánh giá này?")) return;
    try {
      await adminService.deleteRating(id);
      toast.success("Đã xóa đánh giá");
      fetchRatings();
    } catch (err) {
      toast.error(err?.response?.data?.messageCode ?? "Xóa thất bại");
    }
  };

  const totalPages = Math.ceil(total / limit);

  const StarDisplay = ({ value }) => (
    <div style={{ display: "flex", gap: 2 }}>
      {[1,2,3,4,5].map(s => (
        <Star key={s} size={13}
          style={{ color: s <= value ? "#f59e0b" : "#e5e7eb", fill: s <= value ? "#f59e0b" : "#e5e7eb" }}
        />
      ))}
    </div>
  );

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Quản lý đánh giá</h1>
          <p style={s.subtitle}>Tổng: <strong>{total}</strong> đánh giá</p>
        </div>
      </div>

      <div style={s.filterBar}>
        <select style={s.select} value={minRating} onChange={e => { setMinRating(e.target.value); setPage(1); }}>
          <option value="">Tất cả sao</option>
          <option value="1">1 sao (tệ nhất)</option>
          <option value="2">≤ 2 sao</option>
          <option value="3">≤ 3 sao</option>
        </select>
      </div>

      <div style={s.tableWrap}>
        {loading ? (
          <div style={s.center}><div style={s.spinner} /></div>
        ) : ratings.length === 0 ? (
          <div style={s.empty}>Không có đánh giá nào</div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                {["Sản phẩm", "Người dùng", "Đánh giá", "Bình luận", "Ngày", ""].map(h => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ratings.map(r => (
                <tr key={r.id} style={s.tr}>
                  <td style={{ ...s.td, maxWidth: 200 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {r.productName}
                    </div>
                  </td>
                  <td style={{ ...s.td, color: "#6b7280" }}>{r.userName}</td>
                  <td style={s.td}><StarDisplay value={r.ratingValue} /></td>
                  <td style={{ ...s.td, maxWidth: 280, color: "#374151", fontSize: 13 }}>
                    <div style={{ overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {r.comment || <span style={{ color: "#9ca3af", fontStyle: "italic" }}>Không có bình luận</span>}
                    </div>
                  </td>
                  <td style={{ ...s.td, color: "#9ca3af", fontSize: 12 }}>
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString("vi-VN") : "—"}
                  </td>
                  <td style={s.td}>
                    <button style={s.deleteBtn} onClick={() => handleDelete(r.id)}>
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div style={s.pagination}>
          <button style={s.pageBtn} disabled={page === 1} onClick={() => setPage(p => p - 1)}><ChevronLeft size={16} /></button>
          <span style={s.pageInfo}>{page} / {totalPages}</span>
          <button style={s.pageBtn} disabled={page === totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight size={16} /></button>
        </div>
      )}
    </div>
  );
}

const s = {
  header: { marginBottom: 20 },
  title: { fontSize: 26, fontWeight: 800, color: "#1e1b4b", margin: "0 0 4px" },
  subtitle: { fontSize: 14, color: "#6b7280", margin: 0 },
  filterBar: { display: "flex", gap: 12, marginBottom: 16 },
  select: { border: "1.5px solid #e5e7eb", borderRadius: 10, padding: "10px 14px", fontSize: 14, background: "#fff", cursor: "pointer" },
  tableWrap: { background: "#fff", borderRadius: 16, border: "1.5px solid #f3f4f6", overflow: "hidden" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "#f9fafb" },
  th: { padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#6b7280", textTransform: "uppercase" },
  tr: { borderTop: "1px solid #f3f4f6" },
  td: { padding: "13px 16px", fontSize: 14, color: "#374151" },
  deleteBtn: { background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 7, padding: "6px 8px", cursor: "pointer", display: "inline-flex", alignItems: "center" },
  center: { display: "flex", alignItems: "center", justifyContent: "center", padding: 60 },
  spinner: { width: 36, height: 36, border: "3px solid #ede9fe", borderTopColor: "#7c3aed", borderRadius: "50%", animation: "spin 1s linear infinite" },
  empty: { textAlign: "center", padding: 60, color: "#9ca3af", fontSize: 15 },
  pagination: { display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 20 },
  pageBtn: { background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: 8, padding: "6px 10px", cursor: "pointer", display: "flex", alignItems: "center" },
  pageInfo: { fontSize: 14, fontWeight: 600, color: "#374151" },
};
