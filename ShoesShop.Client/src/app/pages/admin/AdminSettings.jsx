import { useEffect, useState } from "react";
import adminService from "../../services/admin.service";
import authService from "../../services/auth.service";
import SettingsService from "../../services/settings.service";
import { toast } from "sonner";
import { Save, Lock } from "lucide-react";

export function AdminSettings() {
  const [form, setForm] = useState({ shop_name: "", shop_email: "", shop_phone: "", shop_address: "" });
  const [saving, setSaving] = useState(false);

  const [pwForm, setPwForm] = useState({ old_password: "", new_password: "", confirm_password: "" });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    SettingsService.getShopSettings().then(res => setForm(res)).catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.updateShopSettings(form);
      toast.success("Đã lưu cài đặt");
    } catch (err) {
      toast.error(err?.response?.data?.messageCode ?? "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handlePwChange = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) {
      toast.error("Mật khẩu mới không khớp");
      return;
    }
    setPwSaving(true);
    try {
      await authService.changePassword(pwForm.old_password, pwForm.new_password, pwForm.confirm_password);
      toast.success("Đã đổi mật khẩu thành công");
      setPwForm({ old_password: "", new_password: "", confirm_password: "" });
    } catch (err) {
      toast.error(err?.response?.data?.messageCode ?? "Đổi mật khẩu thất bại");
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <div style={s.header}>
        <h1 style={s.title}>Cài đặt</h1>
        <p style={s.subtitle}>Thông tin cửa hàng và tài khoản quản trị</p>
      </div>

      <div style={s.grid}>
        <div style={s.card}>
          <div style={s.cardTitle}>Thông tin cửa hàng</div>
          <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={s.field}>
              <label style={s.label}>Tên cửa hàng</label>
              <input style={s.input} placeholder="P-SNKRS" value={form.shop_name ?? ""} onChange={e => setForm(f => ({ ...f, shop_name: e.target.value }))} />
            </div>
            <div style={s.field}>
              <label style={s.label}>Email hỗ trợ</label>
              <input style={s.input} type="email" placeholder="support@shop.com" value={form.shop_email ?? ""} onChange={e => setForm(f => ({ ...f, shop_email: e.target.value }))} />
            </div>
            <div style={s.field}>
              <label style={s.label}>Số điện thoại</label>
              <input style={s.input} placeholder="0909 xxx xxx" value={form.shop_phone ?? ""} onChange={e => setForm(f => ({ ...f, shop_phone: e.target.value }))} />
            </div>
            <div style={s.field}>
              <label style={s.label}>Địa chỉ</label>
              <textarea
                style={{ ...s.input, minHeight: 72, resize: "vertical" }}
                placeholder="123 Nguyễn Trãi, Q.1, TP.HCM"
                value={form.shop_address ?? ""}
                onChange={e => setForm(f => ({ ...f, shop_address: e.target.value }))}
              />
            </div>
            <button type="submit" style={s.saveBtn} disabled={saving}>
              <Save size={15} style={{ marginRight: 6 }} />
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </form>
        </div>

        <div style={s.card}>
          <div style={s.cardTitle}>
            <Lock size={16} style={{ marginRight: 6, verticalAlign: "middle" }} />
            Đổi mật khẩu quản trị
          </div>
          <form onSubmit={handlePwChange} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={s.field}>
              <label style={s.label}>Mật khẩu hiện tại</label>
              <input style={s.input} type="password" value={pwForm.old_password} onChange={e => setPwForm(f => ({ ...f, old_password: e.target.value }))} />
            </div>
            <div style={s.field}>
              <label style={s.label}>Mật khẩu mới</label>
              <input style={s.input} type="password" value={pwForm.new_password} onChange={e => setPwForm(f => ({ ...f, new_password: e.target.value }))} />
            </div>
            <div style={s.field}>
              <label style={s.label}>Xác nhận mật khẩu mới</label>
              <input style={s.input} type="password" value={pwForm.confirm_password} onChange={e => setPwForm(f => ({ ...f, confirm_password: e.target.value }))} />
            </div>
            <p style={{ fontSize: 12, color: "#9ca3af", margin: 0 }}>
              Mật khẩu cần có ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số.
            </p>
            <button type="submit" style={s.saveBtn} disabled={pwSaving}>
              <Lock size={15} style={{ marginRight: 6 }} />
              {pwSaving ? "Đang đổi..." : "Đổi mật khẩu"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const s = {
  header: { marginBottom: 28 },
  title: { fontSize: 26, fontWeight: 800, color: "#1e1b4b", margin: "0 0 4px" },
  subtitle: { fontSize: 14, color: "#6b7280", margin: 0 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 24 },
  card: { background: "#fff", borderRadius: 16, padding: 28, border: "1.5px solid #f3f4f6", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" },
  cardTitle: { fontSize: 16, fontWeight: 700, color: "#1e1b4b", marginBottom: 20, display: "flex", alignItems: "center" },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 13, fontWeight: 600, color: "#374151" },
  input: { padding: "10px 14px", borderRadius: 10, border: "1.5px solid #e5e7eb", fontSize: 14, outline: "none", fontFamily: "inherit" },
  saveBtn: {
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    background: "#0f172a", color: "#fff", border: "none", borderRadius: 10,
    padding: "11px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer", marginTop: 4,
  },
};
