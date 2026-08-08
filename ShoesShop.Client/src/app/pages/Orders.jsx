import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import {
  ShoppingBag, Clock, XCircle, CheckCircle2,
  ArrowLeft, Loader2
} from "lucide-react";
import orderService from "../services/order.service";

export function Orders() {
  const navigate = useNavigate();
  const { isAuthenticated, isInitialized } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL");

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      navigate("/login");
    }
  }, [isInitialized, isAuthenticated, navigate]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);
        const data = await orderService.getMyOrders();
        setOrders(data);
      } catch {
        toast.error("Không thể tải danh sách đơn hàng.");
      } finally {
        setIsLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchOrders();
    }
  }, [isAuthenticated]);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này không?")) return;
    try {
      await orderService.cancelOrder(orderId);
      toast.success("Hủy đơn hàng thành công");
      const data = await orderService.getMyOrders();
      setOrders(data);
    } catch (error) {
      toast.error(error?.response?.data?.messageCode ?? "Không thể hủy đơn hàng.");
    }
  };

  const getStatusBadge = (status) => {
    const baseClass = "inline-flex items-center px-3 py-1 rounded-full text-xs font-bold gap-1.5";
    switch (status) {
      case "PENDING":
        return <span className={`${baseClass} bg-amber-50 text-amber-600`}><Clock className="size-3.5" /> Chờ xác nhận</span>;
      case "PENDING_PAYMENT":
        return <span className={`${baseClass} bg-orange-50 text-orange-600`}><Clock className="size-3.5" /> Chờ thanh toán</span>;
      case "PAID":
        return <span className={`${baseClass} bg-blue-50 text-blue-600`}><CheckCircle2 className="size-3.5" /> Đã thanh toán</span>;
      case "PROCESSING":
        return <span className={`${baseClass} bg-indigo-50 text-indigo-600`}><Loader2 className="size-3.5 animate-spin" /> Đang xử lý</span>;
      case "COMPLETED":
        return <span className={`${baseClass} bg-emerald-50 text-emerald-600`}><CheckCircle2 className="size-3.5" /> Đã giao</span>;
      case "CANCELLED":
        return <span className={`${baseClass} bg-red-50 text-red-600`}><XCircle className="size-3.5" /> Đã hủy</span>;
      default:
        return <span className={`${baseClass} bg-gray-100 text-gray-600`}>{status}</span>;
    }
  };

  const filteredOrders = activeTab === "ALL" ? orders : orders.filter(o => o.status === activeTab);

  const TABS = [
    { id: "ALL", label: "Tất cả" },
    { id: "PENDING_PAYMENT", label: "Chờ thanh toán" },
    { id: "PENDING", label: "Chờ xác nhận" },
    { id: "PAID", label: "Đã thanh toán" },
    { id: "PROCESSING", label: "Đang xử lý" },
    { id: "COMPLETED", label: "Đã giao" },
    { id: "CANCELLED", label: "Đã hủy" }
  ];

  if (!isInitialized || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <Loader2 className="size-10 text-slate-900 animate-spin" />
        <p className="text-gray-500 font-medium">Đang tải đơn hàng...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900 pb-24 pt-10 font-sans">
      <div className="mx-auto max-w-[900px] px-4 md:px-6">

        <div className="flex flex-col gap-4 mb-10">
          <button
            onClick={() => navigate("/")}
            className="group flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-slate-900 transition-colors w-fit"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Quay lại Cửa hàng
          </button>
          <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
            Lịch sử đơn hàng
          </h1>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-4 mb-8 scrollbar-hide border-b border-gray-100">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all ${activeTab === tab.id
                ? "bg-slate-900 text-white shadow-md shadow-slate-200"
                : "bg-white text-gray-500 border border-transparent hover:bg-gray-100"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-16 text-center shadow-sm border border-gray-100">
            <div className="bg-gray-50 size-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="size-10 text-gray-300" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Chưa có đơn hàng nào</h2>
            <p className="text-gray-500 mb-10">Bạn chưa thực hiện giao dịch nào trong danh mục này.</p>
            <button
              onClick={() => navigate("/")}
              className="px-8 h-14 rounded-2xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all shadow-md hover:-translate-y-1"
            >
              Mua sắm ngay
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden hover:border-slate-200 transition-all">

                <div className="px-6 py-5 border-b border-gray-50 flex items-center justify-between bg-white">
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-900">{order.orderCode ?? `#${order.id}`}</span>
                    <span className="text-xs font-medium text-gray-400 mt-0.5">
                      Ngày đặt: {new Date(order.createdAt).toLocaleString("vi-VN")}
                    </span>
                  </div>
                  {getStatusBadge(order.status)}
                </div>

                <div className="p-6 space-y-5">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 group">
                      <div className="size-16 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden shrink-0">
                        <img
                          src={item.imageURL}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => { e.target.src = "https://placehold.co/100x100/f3f4f6/9ca3af?text=Sneaker"; }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[15px] font-bold text-slate-900 truncate">{item.name}</h4>
                        <p className="text-xs font-bold text-gray-400 mt-0.5">Size {item.size} • Số lượng: {item.quantity}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[15px] font-black text-slate-900">
                          {Number(item.price * item.quantity).toLocaleString("vi-VN")}₫
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-6 py-5 bg-slate-50/50 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Tổng tiền thanh toán</span>
                    <span className="text-xl font-black text-slate-900">
                      {Number(order.totalPrice).toLocaleString("vi-VN")}₫
                    </span>
                  </div>

                  <div className="flex gap-3">
                    {(order.status === "PENDING" || order.status === "PENDING_PAYMENT") && (
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        className="px-5 h-10 rounded-xl bg-white border border-red-100 text-red-500 text-sm font-bold hover:bg-red-50 transition-all"
                      >
                        Hủy đơn
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
