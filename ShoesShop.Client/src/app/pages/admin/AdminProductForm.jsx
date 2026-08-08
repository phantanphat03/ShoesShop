import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { ChevronLeft, Save } from "lucide-react";
import adminService from "../../services/admin.service";
import BrandService from "../../services/brand.service";

export function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  const [brands, setBrands] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    material: "",
    warranty: "",
    price: 0,
    originalPrice: 0,
    discount: 0,
    imageURL: "",
    brandId: "",
  });

  const fetchDependencies = useCallback(async () => {
    try {
      const brandRes = await BrandService.getAllBrands();
      setBrands(Array.isArray(brandRes) ? brandRes : brandRes.data || []);
    } catch {
      toast.error("Không thể tải danh sách thương hiệu");
    }
  }, []);

  const fetchProduct = useCallback(async () => {
    try {
      const res = await adminService.getProductById(id);
      const data = res.data || res;
      setFormData({
        name: data.name || "",
        slug: data.slug || "",
        description: data.description || "",
        material: data.material || "",
        warranty: data.warranty || "",
        price: data.price || 0,
        originalPrice: data.originalPrice || 0,
        discount: data.discount || 0,
        imageURL: data.imageURL || "",
        brandId: data.brandId || "",
      });
    } catch {
      toast.error("Không thể tải thông tin sản phẩm");
      navigate("/admin/products");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchDependencies();
    if (isEdit) {
      fetchProduct();
    }
  }, [fetchDependencies, isEdit, fetchProduct]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    let parsedValue = value;

    if (type === "number") {
      parsedValue = parseFloat(value) || 0;
    }

    setFormData((prev) => {
      const updated = { ...prev, [name]: parsedValue };

      if (name === "originalPrice" || name === "discount") {
        const originalPrice = name === "originalPrice" ? parsedValue : prev.originalPrice;
        const discount = name === "discount" ? parsedValue : prev.discount;
        updated.price = originalPrice - (originalPrice * (discount / 100));
      }

      if (name === "name" && !isEdit) {
        updated.slug = value
          .toLowerCase()
          .normalize("NFD")
          .replace(/[̀-ͯ]/g, "")
          .replace(/đ/g, "d")
          .replace(/[^a-z0-9 -]/g, "")
          .replace(/\s+/g, "-")
          .replace(/-+/g, "-");
      }

      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.brandId) {
      toast.error("Vui lòng chọn thương hiệu");
      return;
    }

    if (formData.price <= 0 || formData.originalPrice <= 0) {
      toast.error("Giá sản phẩm phải lớn hơn 0");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        brandId: parseInt(formData.brandId, 10),
      };

      if (isEdit) {
        await adminService.updateProduct(id, payload);
        toast.success("Cập nhật sản phẩm thành công");
      } else {
        await adminService.createProduct(payload);
        toast.success("Thêm sản phẩm thành công");
      }
      navigate("/admin/products");
    } catch (error) {
      const msg = error.response?.data?.messageCode || (isEdit ? "Cập nhật thất bại" : "Thêm thất bại");
      toast.error(typeof msg === "string" ? msg : "Có lỗi xảy ra, vui lòng kiểm tra lại");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={s.center}><div style={s.spinner} /></div>;
  }

  return (
    <div style={{ animation: "fadeIn 0.3s ease", paddingBottom: 40 }}>
      <button style={s.backBtn} onClick={() => navigate("/admin/products")}>
        <ChevronLeft size={16} style={{ marginRight: 4 }} /> Quay lại danh sách
      </button>

      <div style={s.header}>
        <h1 style={s.title}>{isEdit ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}</h1>
        <p style={s.subtitle}>
          {isEdit ? "Cập nhật thông tin chi tiết của sản phẩm" : "Nhập thông tin cho sản phẩm mới"}
        </p>
      </div>

      <form style={s.formCard} onSubmit={handleSubmit}>
        <div style={s.grid}>
          <div style={s.field}>
            <label style={s.label}>Tên sản phẩm *</label>
            <input
              style={s.input}
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="VD: Nike Air Max 270"
              required
            />
          </div>

          <div style={s.field}>
            <label style={s.label}>Slug *</label>
            <input
              style={s.input}
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              placeholder="nike-air-max-270"
              required
            />
          </div>

          <div style={s.field}>
            <label style={s.label}>Giá gốc (VNĐ) *</label>
            <input
              style={s.input}
              name="originalPrice"
              type="number"
              min="1"
              value={formData.originalPrice}
              onChange={handleChange}
              required
            />
          </div>

          <div style={s.field}>
            <label style={s.label}>Giảm giá (%)</label>
            <input
              style={s.input}
              name="discount"
              type="number"
              min="0"
              max="100"
              value={formData.discount}
              onChange={handleChange}
            />
          </div>

          <div style={s.field}>
            <label style={s.label}>Giá bán (VNĐ) — Tự động tính</label>
            <input
              style={{ ...s.input, backgroundColor: "#f9fafb", color: "#6b7280" }}
              name="price"
              type="number"
              value={formData.price}
              readOnly
            />
          </div>

          <div style={s.field}>
            <label style={s.label}>Thương hiệu *</label>
            <select
              style={s.select}
              name="brandId"
              value={formData.brandId}
              onChange={handleChange}
              required
            >
              <option value="" disabled>-- Chọn thương hiệu --</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div style={s.field}>
            <label style={s.label}>Chất liệu</label>
            <input
              style={s.input}
              name="material"
              value={formData.material}
              onChange={handleChange}
              placeholder="VD: Da thật, Lưới thoáng khí..."
            />
          </div>

          <div style={s.field}>
            <label style={s.label}>Bảo hành</label>
            <input
              style={s.input}
              name="warranty"
              value={formData.warranty}
              onChange={handleChange}
              placeholder="VD: 12 tháng"
            />
          </div>

          <div style={{ ...s.field, gridColumn: "1 / -1" }}>
            <label style={s.label}>Mô tả sản phẩm</label>
            <textarea
              style={{ ...s.input, minHeight: 100, resize: "vertical" }}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Nhập mô tả chi tiết về sản phẩm..."
            />
          </div>

          <div style={{ ...s.field, gridColumn: "1 / -1" }}>
            <label style={s.label}>URL hình ảnh *</label>
            <input
              style={s.input}
              name="imageURL"
              value={formData.imageURL}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
              required
            />
            {formData.imageURL && (
              <div style={{ marginTop: 12 }}>
                <img
                  src={formData.imageURL}
                  alt="Xem trước"
                  style={s.imagePreview}
                  onError={(e) => { e.target.style.display = "none"; }}
                  onLoad={(e) => { e.target.style.display = "block"; }}
                />
              </div>
            )}
          </div>
        </div>

        <div style={s.footer}>
          <button
            type="button"
            style={s.cancelBtn}
            onClick={() => navigate("/admin/products")}
            disabled={submitting}
          >
            Hủy bỏ
          </button>
          <button type="submit" style={s.submitBtn} disabled={submitting}>
            {submitting ? (
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={s.smallSpinner} /> Đang lưu...
              </span>
            ) : (
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Save size={16} /> Lưu sản phẩm
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

const s = {
  header: { marginBottom: 24 },
  title: { fontSize: 26, fontWeight: 800, color: "#1e1b4b", margin: "0 0 4px" },
  subtitle: { fontSize: 14, color: "#6b7280", margin: 0 },
  backBtn: {
    display: "inline-flex", alignItems: "center", color: "#6b7280",
    background: "transparent", border: "none", cursor: "pointer",
    fontSize: 14, fontWeight: 600, padding: 0, marginBottom: 20,
    transition: "color 0.2s"
  },
  formCard: {
    background: "#fff", borderRadius: 16, border: "1.5px solid #f3f4f6",
    padding: "32px", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)"
  },
  grid: {
    display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: 24, marginBottom: 32
  },
  field: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontSize: 13, fontWeight: 700, color: "#374151" },
  input: {
    padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e5e7eb",
    fontSize: 14, outline: "none", transition: "border-color 0.2s", width: "100%",
    boxSizing: "border-box"
  },
  select: {
    padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e5e7eb",
    fontSize: 14, outline: "none", transition: "border-color 0.2s", width: "100%",
    boxSizing: "border-box", backgroundColor: "#fff"
  },
  imagePreview: {
    width: 120, height: 120, objectFit: "cover", borderRadius: 12,
    border: "2px solid #f3f4f6"
  },
  footer: {
    display: "flex", justifyContent: "flex-end", gap: 12,
    paddingTop: 24, borderTop: "1.5px solid #f3f4f6"
  },
  cancelBtn: {
    padding: "12px 24px", borderRadius: 10, border: "1.5px solid #e5e7eb",
    background: "#fff", color: "#374151", fontSize: 14, fontWeight: 600,
    cursor: "pointer", transition: "all 0.2s"
  },
  submitBtn: {
    padding: "12px 24px", borderRadius: 10, border: "none",
    background: "linear-gradient(135deg, #7c3aed, #6366f1)", color: "#fff",
    fontSize: 14, fontWeight: 600, cursor: "pointer", transition: "opacity 0.2s",
    display: "flex", alignItems: "center", justifyContent: "center"
  },
  center: { display: "flex", alignItems: "center", justifyContent: "center", padding: 60 },
  spinner: {
    width: 36, height: 36, border: "3px solid #ede9fe",
    borderTopColor: "#7c3aed", borderRadius: "50%", animation: "spin 1s linear infinite"
  },
  smallSpinner: {
    width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "#fff", borderRadius: "50%", animation: "spin 1s linear infinite"
  }
};
