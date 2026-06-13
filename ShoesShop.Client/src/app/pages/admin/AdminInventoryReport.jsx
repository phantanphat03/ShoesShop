import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router";
import adminService from "../../services/admin.service";
import { toast } from "sonner";
import { Search, AlertTriangle, CheckCircle, XCircle, ArrowRight } from "lucide-react";

const STATUS_CONFIG = {
  in_stock:    { label: "Còn hàng",  color: "#16a34a", bg: "#dcfce7", icon: CheckCircle },
  low_stock:   { label: "Sắp hết",   color: "#d97706", bg: "#fef3c7", icon: AlertTriangle },
  out_of_stock:{ label: "Hết hàng",  color: "#dc2626", bg: "#fee2e2", icon: XCircle },
};

export function AdminInventoryReport() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getInventoryReport({
        filter: filter !== "all" ? filter : undefined,
        search: search || undefined,
      });
      setData(res);
    } catch {
      toast.error("Không thể tải báo cáo tồn kho");
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => { fetchReport(); }, [fetchReport]);

  const FILTERS = [
    { value: "all",          label: "Tất cả" },
    { value: "out_of_stock", label: "Hết hàng" },
    { value: "low_stock",    label: "Sắp hết (<5)" },
  ];

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Báo cáo tồn kho</h1>
          {data && (
            <p style={s.subtitle}>
              Tổng <strong>{data.total}</strong> sản phẩm &nbsp;·&nbsp;
              <span style={{ color: "#dc2626" }}>Hết hàng: <strong>{data.outOfStockCount}</strong></span> &nbsp;·&nbsp;
              <span style={{ color: "#d97706" }}>Sắp hết: <strong>{data.lowStockCount}</strong></span>
            </p>
          )}
        </div>
      </div>

      <div style={s.filterBar}>
        <div style={s.searchBox}>
          <Search size={15} color="#9ca3af" style={{ marginRight: 8 }} />
          <input style={s.searchInput} placeholder="Tìm sản phẩm..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {FILTERS.map(f => (
            <button key={f.value}
              style={{ ...s.filterBtn, ...(filter === f.value ? s.filterBtnActive : {}) }}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={s.center}><div style={s.spinner} /></div>
      ) : !data?.products?.length ? (
        <div style={s.empty}>Không có sản phẩm nào</div>
      ) : (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                {["", "Sản phẩm", "Thương hiệu", "Trạng thái", "Tổng tồn kho", "Phân bổ cỡ", ""].map(h => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.products.map(p => {
                const cfg = STATUS_CONFIG[p.status];
                const Icon = cfg.icon;
                return (
                  <tr key={p.id} style={s.tr}>
                    <td style={{ ...s.td, width: 52 }}>
                      <img src={p.imageURL} alt={p.name} style={s.img}
                        onError={e => { e.target.src = "https://placehold.co/44x44/f3f4f6/9ca3af?text=IMG"; }} />
                    </td>
                    <td style={{ ...s.td, fontWeight: 600, maxWidth: 200 }}>
                      <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                    </td>
                    <td style={{ ...s.td, color: "#6b7280" }}>{p.brand}</td>
                    <td style={s.td}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600, color: cfg.color, background: cfg.bg }}>
                        <Icon size={11} /> {cfg.label}
                      </span>
                    </td>
                    <td style={{ ...s.td, fontWeight: 700, fontSize: 16 }}>
                      <span style={{ color: p.totalStock === 0 ? "#dc2626" : p.totalStock < 10 ? "#d97706" : "#16a34a" }}>
                        {p.totalStock}
                      </span>
                    </td>
                    <td style={s.td}>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {p.sizes.map(sz => (
                          <span key={sz.size} style={{
                            padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                            background: sz.quantity === 0 ? "#fee2e2" : sz.quantity < 5 ? "#fef3c7" : "#f3f4f6",
                            color: sz.quantity === 0 ? "#dc2626" : sz.quantity < 5 ? "#d97706" : "#374151",
                          }}>
                            {sz.size}: {sz.quantity}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={s.td}>
                      <button style={s.actionBtn} onClick={() => navigate(`/admin/products/${p.id}/inventory`)}>
                        <ArrowRight size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const s = {
  header: { marginBottom: 20 },
  title: { fontSize: 26, fontWeight: 800, color: "#1e1b4b", margin: "0 0 4px" },
  subtitle: { fontSize: 14, color: "#6b7280", margin: 0 },
  filterBar: { display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" },
  searchBox: { flex: 1, display: "flex", alignItems: "center", background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: 10, padding: "0 14px", minWidth: 200 },
  searchInput: { flex: 1, border: "none", outline: "none", fontSize: 14, background: "transparent", padding: "10px 0" },
  filterBtn: { padding: "8px 16px", borderRadius: 8, border: "1.5px solid #e5e7eb", background: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", color: "#6b7280" },
  filterBtnActive: { background: "#7c3aed", color: "#fff", borderColor: "#7c3aed" },
  tableWrap: { background: "#fff", borderRadius: 16, border: "1.5px solid #f3f4f6", overflow: "hidden" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { background: "#f9fafb" },
  th: { padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#6b7280", textTransform: "uppercase" },
  tr: { borderTop: "1px solid #f3f4f6" },
  td: { padding: "13px 16px", fontSize: 14, color: "#374151" },
  img: { width: 44, height: 44, borderRadius: 8, objectFit: "cover", background: "#f3f4f6" },
  actionBtn: { background: "#f3f4f6", border: "none", borderRadius: 7, padding: "6px 8px", cursor: "pointer", color: "#6b7280", display: "inline-flex", alignItems: "center" },
  center: { display: "flex", alignItems: "center", justifyContent: "center", padding: 60 },
  spinner: { width: 36, height: 36, border: "3px solid #ede9fe", borderTopColor: "#7c3aed", borderRadius: "50%", animation: "spin 1s linear infinite" },
  empty: { textAlign: "center", padding: 60, color: "#9ca3af", fontSize: 15, background: "#fff", borderRadius: 16 },
};
