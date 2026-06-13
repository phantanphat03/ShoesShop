import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import {
  CheckCircle2, XCircle, Loader2, ShoppingBag,
  RotateCcw, Receipt, ArrowLeft, Package,
} from "lucide-react";
import orderService from "../services/order.service";

const formatVND = (v) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(v);

const VNP_ERRORS = {
  "01": "Giao dịch chưa hoàn tất",
  "02": "Giao dịch bị lỗi",
  "04": "Giao dịch đảo (Khách hàng đã bị trừ tiền tại Ngân hàng nhưng GD chưa thành công ở VNPAY)",
  "05": "VNPAY đang xử lý giao dịch này",
  "06": "VNPAY đã gửi yêu cầu hoàn tiền",
  "07": "Giao dịch bị nghi ngờ gian lận",
  "09": "GD Hoàn trả bị từ chối",
  "15": "Giao dịch đã quá thời gian chờ thanh toán",
  "24": "Khách hàng hủy giao dịch",
  "51": "Tài khoản không đủ số dư",
  "65": "Tài khoản vượt hạn mức giao dịch trong ngày",
  "75": "Ngân hàng thanh toán đang bảo trì",
  "79": "Nhập sai mật khẩu thanh toán quá số lần quy định",
  "99": "Lỗi không xác định",
};

export function PaymentResult() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const allParams = Object.fromEntries(searchParams.entries());

  const isVnpay = "vnp_ResponseCode" in allParams;

  const responseCode = allParams.vnp_ResponseCode;
  const vnpOrderCode = allParams.vnp_TxnRef;
  const vnpAmount    = allParams.vnp_Amount ? Number(allParams.vnp_Amount) / 100 : 0;

  const payosOrderCode = allParams.orderCode;
  const payosStatus    = allParams.status;
  const cancel         = allParams.cancel;

  const orderCode = isVnpay ? vnpOrderCode : payosOrderCode;
  const isSuccess = isVnpay
    ? responseCode === "00"
    : payosStatus === "PAID" && cancel !== "true";
  const isCancelled = !isVnpay && cancel === "true";

  const failReason = isVnpay
    ? (VNP_ERRORS[responseCode] || `Mã lỗi: ${responseCode}`)
    : isCancelled
      ? "Bạn đã huỷ giao dịch. Đơn hàng được lưu với trạng thái chờ thanh toán — bạn có thể thanh toán lại sau."
      : "Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại hoặc chọn phương thức khác.";

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(!!orderCode);

  useEffect(() => {
    if (!orderCode) { setLoading(false); return; }

    const init = async () => {
      try {
        if (isSuccess) {
          if (isVnpay) {
            try { await orderService.confirmVnpayReturn(allParams); } catch { }
          } else {
            try { await orderService.confirmPaymentReturn(orderCode); } catch { }
          }
        }

        await new Promise(r => setTimeout(r, 400));

        let data = null;
        try {
          data = await orderService.getOrderById(orderCode);
        } catch {
          const orders = await orderService.getMyOrders().catch(() => []);
          data = orders?.find(o => o.orderCode === orderCode) ?? null;
        }
        setOrder(data);
      } catch {
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [orderCode, isSuccess, isVnpay]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="size-10 text-slate-400 animate-spin" />
          <p className="text-gray-400 font-medium">Đang xác nhận thanh toán…</p>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-[2.5rem] p-12 text-center shadow-sm border border-gray-100 max-w-md w-full">
          <div className="size-24 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-7 shadow-sm">
            <CheckCircle2 className="size-12 text-emerald-500" />
          </div>

          <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-3">
            Thanh toán thành công!
          </h1>
          <p className="text-gray-400 text-sm leading-relaxed mb-7">
            Đơn hàng <span className="font-bold text-slate-900">#{order?.orderCode ?? orderCode}</span> đã được
            xác nhận. Cảm ơn bạn đã tin tưởng mua sắm!
          </p>

          {(order || (isVnpay && vnpAmount > 0)) && (
            <div className="bg-gray-50 rounded-2xl border border-gray-100 px-5 py-4 mb-7 text-left space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400 font-medium flex items-center gap-1.5">
                  <Receipt className="size-3.5" /> Mã đơn
                </span>
                <span className="font-black text-slate-900">#{order?.orderCode ?? orderCode}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400 font-medium flex items-center gap-1.5">
                  <Package className="size-3.5" /> Tổng tiền
                </span>
                <span className="font-black text-slate-900">
                  {formatVND(order?.totalPrice ?? vnpAmount)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400 font-medium">Trạng thái</span>
                <span className="bg-emerald-100 text-emerald-700 font-black text-xs px-3 py-1 rounded-full uppercase tracking-wide">
                  Đã thanh toán
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              className="w-full h-14 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all hover:-translate-y-0.5 shadow-sm flex items-center justify-center gap-2.5"
              onClick={() => navigate("/orders")}
            >
              <Receipt className="size-4" />
              Xem đơn hàng của tôi
            </button>
            <button
              className="w-full h-12 border border-gray-200 text-gray-500 rounded-2xl font-semibold text-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
              onClick={() => navigate("/")}
            >
              <ShoppingBag className="size-4" />
              Tiếp tục mua sắm
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-[2.5rem] p-12 text-center shadow-sm border border-gray-100 max-w-md w-full">
        <div className="size-24 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-7 shadow-sm">
          <XCircle className="size-12 text-red-400" />
        </div>

        <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-3">
          {isCancelled ? "Thanh toán đã bị huỷ" : "Thanh toán thất bại"}
        </h1>
        <p className="text-gray-400 text-sm leading-relaxed mb-7">{failReason}</p>

        {orderCode && (
          <div className="bg-gray-50 rounded-2xl border border-gray-100 px-5 py-4 mb-7 text-left">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400 font-medium flex items-center gap-1.5">
                <Receipt className="size-3.5" /> Mã đơn
              </span>
              <span className="font-black text-slate-900">#{order?.orderCode ?? orderCode}</span>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <button
            className="w-full h-14 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all hover:-translate-y-0.5 shadow-sm flex items-center justify-center gap-2.5"
            onClick={() => navigate("/orders")}
          >
            <RotateCcw className="size-4" />
            Xem đơn hàng của tôi
          </button>
          <button
            className="w-full h-12 border border-gray-200 text-gray-500 rounded-2xl font-semibold text-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="size-4" />
            Quay lại
          </button>
        </div>
      </div>
    </div>
  );
}
