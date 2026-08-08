import { useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import {
  ArrowLeft, MapPin, Phone, User, Package,
  CheckCircle2, Loader2,
  ShieldCheck, RotateCcw, CreditCard, Banknote,
  Zap, Truck,
} from "lucide-react";
import orderService from "../services/order.service";
import { PayosPaymentView } from "./PayosPayment";

const formatVND = (v) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(v);

const PAYMENT_METHODS = [
  {
    id: "CASH",
    label: "Thanh toán khi nhận hàng",
    sub: "Trả tiền mặt khi nhận hàng",
    icon: Banknote,
    badge: null,
  },
  {
    id: "PAYOS",
    label: "Chuyển khoản QR (PayOS)",
    sub: "Quét mã QR qua app ngân hàng",
    icon: CreditCard,
    badge: { text: "Nhanh", color: "bg-emerald-100 text-emerald-700" },
  },
  {
    id: "VNPAY",
    label: "VNPay",
    sub: "ATM, Visa, Mastercard, QR",
    icon: CreditCard,
    badge: { text: "VNPay", color: "bg-blue-100 text-blue-700" },
  },
];

export function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { items, fetchCart } = useCart();
  const { user } = useAuth();

  const selectedIds = location.state?.cartItemIds ?? items.map((i) => i.id);
  const checkoutItems = useMemo(
    () => items.filter((i) => selectedIds.includes(i.id)),
    [items, selectedIds]
  );

  const [form, setForm] = useState({
    customerName: user?.name ?? "",
    phoneNumber: user?.phone ?? "",
    address: user?.address ?? "",
  });
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  if (items.length === 0 && !orderSuccess) {
    toast.info("Giỏ hàng trống, vui lòng thêm sản phẩm trước khi thanh toán.");
    navigate("/cart");
    return null;
  }

  const subtotal = checkoutItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = checkoutItems.reduce((s, i) => s + i.quantity, 0);

  const validate = () => {
    const e = {};
    if (!form.customerName.trim()) e.customerName = "Vui lòng nhập họ tên";
    if (!form.phoneNumber.trim()) e.phoneNumber = "Vui lòng nhập số điện thoại";
    else if (!/^[0-9]{9,11}$/.test(form.phoneNumber.replace(/\s/g, "")))
      e.phoneNumber = "Số điện thoại không hợp lệ";
    if (!form.address.trim()) e.address = "Vui lòng nhập địa chỉ giao hàng";
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setIsSubmitting(true);
    try {
      const order = await orderService.createOrder({
        cartItemIds: selectedIds,
        customerName: form.customerName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        address: form.address.trim(),
        paymentMethod,
      });
      setOrderSuccess(order);
      await fetchCart();
    } catch (err) {
      toast.error(err?.response?.data?.messageCode ?? "Đặt hàng thất bại!");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderSuccess) {
    if (orderSuccess.vnPayUrl) {
      window.location.href = orderSuccess.vnPayUrl;
      return null;
    }
    if (orderSuccess.paymentUrl || orderSuccess.qrCode) {
      return (
        <PayosPaymentView
          orderId={orderSuccess.id}
          orderCode={orderSuccess.orderCode}
          qrCode={orderSuccess.qrCode}
          paymentUrl={orderSuccess.paymentUrl}
          expiredAt={orderSuccess.expiredAt}
          amount={orderSuccess.totalPrice}
        />
      );
    }
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-[2.5rem] p-10 md:p-14 text-center shadow-sm border border-gray-100 max-w-md w-full">
          <div className="bg-emerald-50 size-24 rounded-full flex items-center justify-center mx-auto mb-7 shadow-sm">
            <CheckCircle2 className="size-12 text-emerald-500" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Đặt hàng thành công!</h1>
          <p className="text-gray-500 mb-2 leading-relaxed">
            Mã đơn hàng: <span className="font-bold text-slate-900">#{orderSuccess.orderCode ?? orderSuccess.id}</span>
          </p>
          <p className="text-gray-400 text-sm mb-8">Chúng tôi sẽ liên hệ xác nhận và giao hàng sớm nhất.</p>
          <div className="flex flex-col gap-3">
            <button
              className="w-full h-14 rounded-2xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all shadow-sm hover:-translate-y-0.5"
              onClick={() => navigate("/orders")}
            >
              Xem đơn hàng
            </button>
            <button
              className="w-full h-12 rounded-2xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition-all"
              onClick={() => navigate("/")}
            >
              Tiếp tục mua sắm
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900 pb-24 pt-10">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">

        <div className="mb-8">
          <button
            onClick={() => navigate("/cart")}
            className="group flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-slate-900 transition-colors mb-3"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Quay lại giỏ hàng
          </button>
          <h1 className="text-4xl font-black tracking-tight">Xác nhận đơn hàng</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          <div className="lg:col-span-7 space-y-5">

            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
              <div className="flex items-center gap-3 px-8 py-5 border-b border-gray-50">
                <div className="size-9 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                  <MapPin className="size-4 text-white" />
                </div>
                <h2 className="text-base font-black uppercase tracking-wider">Thông tin giao hàng</h2>
              </div>

              <div className="px-8 py-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Field
                    icon={User}
                    label="Họ và tên"
                    name="customerName"
                    placeholder="Nguyễn Văn A"
                    value={form.customerName}
                    onChange={handleChange}
                    error={errors.customerName}
                  />
                  <Field
                    icon={Phone}
                    label="Số điện thoại"
                    name="phoneNumber"
                    placeholder="0901 234 567"
                    value={form.phoneNumber}
                    onChange={handleChange}
                    error={errors.phoneNumber}
                  />
                </div>
                <Field
                  icon={MapPin}
                  label="Địa chỉ giao hàng"
                  name="address"
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành..."
                  value={form.address}
                  onChange={handleChange}
                  error={errors.address}
                  textarea
                />

                <div className="flex items-center gap-4 bg-emerald-50 rounded-2xl px-5 py-4 border border-emerald-100">
                  <div className="size-9 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                    <Truck className="size-4 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">Giao hàng tiêu chuẩn</p>
                    <p className="text-xs text-gray-500 mt-0.5">Dự kiến 2–4 ngày làm việc</p>
                  </div>
                  <span className="text-sm font-black text-emerald-600">Miễn phí</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
              <div className="flex items-center gap-3 px-8 py-5 border-b border-gray-50">
                <div className="size-9 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                  <CreditCard className="size-4 text-white" />
                </div>
                <h2 className="text-base font-black uppercase tracking-wider">Phương thức thanh toán</h2>
              </div>

              <div className="px-8 py-6 space-y-3">
                {PAYMENT_METHODS.map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl border-2 transition-all text-left ${
                        active
                          ? "border-slate-900 bg-slate-50 shadow-sm"
                          : "border-gray-100 hover:border-gray-300 bg-white"
                      }`}
                    >
                      <div className={`size-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${active ? "border-slate-900" : "border-gray-300"}`}>
                        {active && <div className="size-2.5 rounded-full bg-slate-900" />}
                      </div>
                      <Icon className={`size-5 shrink-0 ${active ? "text-slate-900" : "text-gray-400"}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold ${active ? "text-slate-900" : "text-gray-700"}`}>{m.label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{m.sub}</p>
                      </div>
                      {m.badge && (
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-tight shrink-0 ${m.badge.color}`}>
                          {m.badge.text}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 sticky top-24">
            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
              <div className="flex items-center gap-3 px-7 py-5 border-b border-gray-50">
                <div className="size-9 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                  <Package className="size-4 text-white" />
                </div>
                <h2 className="text-base font-black uppercase tracking-wider">
                  Đơn hàng ({itemCount} sản phẩm)
                </h2>
              </div>

              <div className="px-7 py-5 space-y-4 max-h-[320px] overflow-y-auto">
                {checkoutItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-4">
                    <div className="relative size-16 rounded-2xl bg-gray-50 border border-gray-100 overflow-hidden shrink-0">
                      <img
                        src={item.imageURL}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.src = "https://placehold.co/64x64/f3f4f6/9ca3af?text=Shoe"; }}
                      />
                      <span className="absolute -top-1.5 -right-1.5 size-5 bg-slate-900 text-white text-[9px] font-black flex items-center justify-center rounded-full border-2 border-white">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{item.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5 font-bold uppercase tracking-widest">Size {item.size}</p>
                    </div>
                    <p className="text-sm font-black text-slate-900 shrink-0">{formatVND(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              <div className="px-7 pt-4 pb-6 border-t border-gray-50 space-y-3">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Tạm tính</span>
                  <span className="font-semibold">{formatVND(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Phí vận chuyển</span>
                  <span className="font-bold text-emerald-600">Miễn phí</span>
                </div>
                <div className="h-px bg-gray-100" />
                <div className="flex justify-between items-baseline">
                  <span className="font-black text-slate-900">Tổng thanh toán</span>
                  <span className="text-2xl font-black text-slate-900 tracking-tight">{formatVND(subtotal)}</span>
                </div>
              </div>

              <div className="px-7 pb-7">
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="w-full h-14 bg-slate-900 text-white rounded-2xl font-black text-base flex items-center justify-center gap-3 hover:bg-slate-800 transition-all hover:-translate-y-0.5 shadow-lg shadow-slate-900/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
                >
                  {isSubmitting
                    ? <><Loader2 className="size-5 animate-spin" /> Đang xử lý...</>
                    : <><CheckCircle2 className="size-5" /> Đặt hàng ngay</>}
                </button>

                <div className="mt-4 flex items-center justify-center gap-5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-tight">
                    <ShieldCheck className="size-3.5 text-emerald-500" /> Bảo mật
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-tight">
                    <RotateCcw className="size-3.5 text-emerald-500" /> 30 ngày đổi trả
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-tight">
                    <Zap className="size-3.5 text-emerald-500" /> Giao nhanh
                  </div>
                </div>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}

function Field({ icon: Icon, label, name, placeholder, value, onChange, error, textarea }) {
  const base = `w-full bg-gray-50 border-2 rounded-xl px-4 text-sm font-medium placeholder-gray-300 text-slate-900 outline-none transition-all
    ${error ? "border-red-200 focus:border-red-400" : "border-transparent focus:border-slate-900 focus:bg-white"}`;
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-xs font-black text-gray-500 uppercase tracking-wide ml-1">
        <Icon className="size-3" />
        {label}
      </label>
      {textarea ? (
        <textarea
          name={name}
          rows={3}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`${base} py-3 resize-none`}
        />
      ) : (
        <input
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`${base} h-11`}
        />
      )}
      {error && <p className="text-xs text-red-500 font-bold ml-1">{error}</p>}
    </div>
  );
}
