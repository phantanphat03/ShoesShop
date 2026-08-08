import { useNavigate } from "react-router";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import {
  Minus, Plus, Trash2, ShoppingBag, ArrowLeft,
  Loader2, Edit3, Package,
  CheckSquare, Square, ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import { useState, useMemo } from "react";

const formatVND = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(price);
};

export function Cart() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { items, isLoading, updateQuantity, removeFromCart, clearCart } = useCart();
  const [loadingItemId, setLoadingItemId] = useState(null);
  const [isClearing, setIsClearing] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  useMemo(() => {
    setSelectedIds(new Set(items.map((i) => i.id)));
  }, [items.length]);

  const handleUpdateQuantity = async (itemId, newQty) => {
    if (newQty <= 0) { await handleRemove(itemId); return; }
    try {
      setLoadingItemId(itemId);
      await updateQuantity(itemId, newQty);
    } catch (error) {
      toast.error(error?.response?.data?.messageCode ?? "Không thể cập nhật số lượng!");
    } finally {
      setLoadingItemId(null);
    }
  };

  const handleRemove = async (itemId) => {
    try {
      setLoadingItemId(itemId);
      await removeFromCart(itemId);
      toast.success("Đã xóa sản phẩm khỏi giỏ hàng");
    } catch {
      toast.error("Không thể xóa sản phẩm!");
    } finally {
      setLoadingItemId(null);
    }
  };

  const handleClear = async () => {
    if (!window.confirm("Xóa toàn bộ sản phẩm trong giỏ hàng?")) return;
    try {
      setIsClearing(true);
      await clearCart();
      toast.success("Đã xóa toàn bộ giỏ hàng");
    } catch {
      toast.error("Không thể xóa giỏ hàng!");
    } finally {
      setIsClearing(false);
    }
  };

  const toggleSelectAll = () => {
    if (items.length > 0 && selectedIds.size === items.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(items.map((i) => i.id)));
  };

  const toggleItem = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedItems = items.filter((i) => selectedIds.has(i.id));
  const selectedTotal = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  if (!isAuthenticated || items.length === 0) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="bg-white rounded-[2.5rem] p-12 text-center shadow-sm border border-gray-100 max-w-md w-full">
          <div className="bg-gray-50 size-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="size-10 text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            {!isAuthenticated ? "Vui lòng đăng nhập" : "Giỏ hàng trống"}
          </h2>
          <p className="text-gray-500 mb-8 leading-relaxed">
            {!isAuthenticated
              ? "Đăng nhập để xem và quản lý những đôi giày yêu thích của bạn."
              : "Hãy khám phá và thêm những đôi giày phong cách nhất vào giỏ hàng ngay thôi!"}
          </p>
          <button
            className="w-full h-14 rounded-2xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all shadow-sm hover:-translate-y-1"
            onClick={() => navigate(!isAuthenticated ? "/login" : "/")}
          >
            {!isAuthenticated ? "Đăng nhập ngay" : "Tiếp tục mua sắm"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900 pb-20 pt-10">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <button
              onClick={() => navigate("/")}
              className="group flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-slate-900 transition-colors mb-2"
            >
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
              Tiếp tục mua sắm
            </button>
            <h1 className="text-4xl font-black tracking-tight flex items-center gap-4">
              Giỏ hàng
              <span className="text-lg font-bold bg-slate-900 text-white px-4 py-1 rounded-full">{itemCount}</span>
            </h1>
          </div>

          <button
            onClick={handleClear}
            disabled={isClearing}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all border bg-white text-red-500 border-red-100 hover:bg-red-50"
          >
            {isClearing ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
            Xóa tất cả
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
              <button onClick={toggleSelectAll} className="flex items-center gap-3 group">
                <div className={`transition-colors ${selectedIds.size === items.length ? "text-slate-900" : "text-gray-300"}`}>
                  {selectedIds.size === items.length ? <CheckSquare className="size-6" /> : <Square className="size-6" />}
                </div>
                <span className="text-[15px] font-bold">Chọn tất cả ({items.length})</span>
              </button>
            </div>

            {items.map((item) => (
              <div
                key={item.id}
                className={`relative bg-white rounded-[2rem] p-5 md:p-6 shadow-sm border transition-all flex flex-col md:flex-row gap-6 ${selectedIds.has(item.id) ? "border-slate-900 ring-1 ring-slate-900" : "border-gray-100"
                  }`}
              >
                <button
                  onClick={() => toggleItem(item.id)}
                  className="absolute top-6 left-6 md:static self-start shrink-0 pt-1"
                >
                  {selectedIds.has(item.id)
                    ? <CheckSquare className="size-6 text-slate-900" />
                    : <Square className="size-6 text-gray-200" />}
                </button>

                <div className="w-full md:w-28 aspect-square rounded-2xl bg-gray-50 border border-gray-100 overflow-hidden shrink-0">
                  <img
                    src={item.imageURL}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = "https://placehold.co/200x200/f3f4f6/9ca3af?text=Sneaker"; }}
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between gap-4">
                    <div>
                      <h3 className="text-[17px] font-bold text-slate-900 mb-1 leading-tight">{item.productName}</h3>
                      <div className="flex flex-wrap gap-2 mb-2">
                        <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-lg text-xs font-bold">
                          Size {item.size}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => item.slug && navigate(`/product/${item.slug}`, { state: { productId: item.productId, fromCart: true, editSize: item.size, editQuantity: item.quantity } })}
                        className="size-9 flex items-center justify-center rounded-xl bg-gray-50 text-gray-400 hover:text-slate-900 transition-all"
                      >
                        <Edit3 className="size-4" />
                      </button>
                      <button
                        onClick={() => handleRemove(item.id)}
                        className="size-9 flex items-center justify-center rounded-xl bg-red-50 text-red-400 hover:text-red-600 transition-all"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-end justify-between mt-4">
                    <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-gray-50">
                      <button
                        className="size-9 flex items-center justify-center hover:bg-white transition-colors disabled:opacity-30"
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1 || loadingItemId === item.id}
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="w-8 text-center font-bold text-slate-900 text-sm">
                        {loadingItemId === item.id ? <Loader2 className="size-3 animate-spin mx-auto" /> : item.quantity}
                      </span>
                      <button
                        className="size-9 flex items-center justify-center hover:bg-white transition-colors disabled:opacity-30"
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stockAvailable || loadingItemId === item.id}
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-[17px] font-black text-slate-900">{formatVND(item.price * item.quantity)}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 sticky top-24">
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold flex items-center gap-2 mb-6 uppercase tracking-wider">
                <Package className="size-5" /> Tóm tắt đơn hàng
              </h2>

              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-gray-500 font-medium">
                  <span>Sản phẩm chọn ({selectedItems.length})</span>
                  <span>{formatVND(selectedTotal)}</span>
                </div>
                <div className="flex justify-between text-gray-500 font-medium">
                  <span>Phí vận chuyển</span>
                  <span className="text-emerald-600 font-bold">Miễn phí</span>
                </div>
                <div className="h-px bg-gray-100 my-4" />
                <div className="flex justify-between items-end">
                  <span className="text-slate-900 font-bold">Tổng cộng</span>
                  <span className="text-2xl font-black text-slate-900">{formatVND(selectedTotal)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate("/checkout", { state: { cartItemIds: [...selectedIds] } })}
                disabled={selectedIds.size === 0}
                className="w-full h-14 bg-slate-900 text-white rounded-2xl font-bold text-base flex items-center justify-center gap-2 hover:bg-slate-800 transition-all hover:-translate-y-1 shadow-md disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                Tiến hành thanh toán
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
