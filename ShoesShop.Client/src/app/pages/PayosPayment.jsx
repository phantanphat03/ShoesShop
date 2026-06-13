import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft, Clock, ShieldCheck, ExternalLink,
  Receipt, Loader2, CheckCircle2, RefreshCw,
} from "lucide-react";
import orderService from "../services/order.service";
import { toast } from "sonner";

const formatVND = (v) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(v);

export function PayosPayment() {
  const location = useLocation();
  return <PayosPaymentView {...(location.state || {})} />;
}

export function PayosPaymentView({ orderId, orderCode, qrCode, paymentUrl, expiredAt, amount }) {
  const navigate = useNavigate();

  const initTimer = expiredAt
    ? Math.max(0, Math.floor((Number(expiredAt) * 1000 - Date.now()) / 1000))
    : 0;
  const [timeLeft, setTimeLeft] = useState(initTimer);
  const [pollStatus, setPollStatus] = useState("waiting");

  const isExpired = timeLeft <= 0;

  useEffect(() => {
    if (!expiredAt || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(Math.max(0, Math.floor((Number(expiredAt) * 1000 - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, [expiredAt, timeLeft]);

  useEffect(() => {
    if (!orderCode || isExpired) return;

    const poll = setInterval(async () => {
      setPollStatus("checking");
      try {
        const res = await orderService.checkPaymentStatus(orderCode);
        const paymentStatus = res?.status;
        if (paymentStatus === "PAID" || paymentStatus === "COMPLETED") {
          clearInterval(poll);
          setPollStatus("paid");
          setTimeout(() => navigate(`/payment/result?orderCode=${orderCode}&status=PAID`), 800);
        } else {
          setPollStatus("waiting");
        }
      } catch {
        setPollStatus("waiting");
      }
    }, 3000);

    return () => clearInterval(poll);
  }, [orderCode, isExpired, navigate]);

  const handleCancel = async () => {
    try {
      if (orderId && !isExpired) {
        await orderService.cancelOrder(orderId);
        toast.info("Đã hủy đơn hàng chờ thanh toán");
      }
    } catch {
    }
    navigate("/cart");
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const timerWarn = timeLeft < 120;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[440px]">

        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">

          <div className="flex items-center justify-between px-7 pt-6 pb-5 border-b border-gray-50">
            <button
              onClick={handleCancel}
              className="group flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
              Quay lại
            </button>
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 uppercase tracking-wide">
              <ShieldCheck className="size-4" />
              Thanh toán an toàn
            </div>
          </div>

          <div className="px-8 py-7 flex flex-col items-center">

            <h1 className="text-2xl font-black text-slate-900 tracking-tight text-center mb-1">
              Quét mã QR để thanh toán
            </h1>
            <p className="text-sm text-gray-400 text-center mb-6">
              Mở ứng dụng ngân hàng và quét mã bên dưới
            </p>

            <div className="flex flex-col items-center mb-6">
              <span className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">
                Số tiền thanh toán
              </span>
              <span className="text-3xl font-black text-slate-900 tracking-tight">
                {formatVND(amount)}
              </span>
            </div>

            <div className="mb-6 w-full flex justify-center">
              {isExpired ? (
                <div className="w-full text-center rounded-2xl bg-red-50 border-2 border-dashed border-red-200 py-10 px-6 text-red-500 font-bold text-sm">
                  Mã QR đã hết hạn. Vui lòng tạo đơn hàng mới.
                </div>
              ) : qrCode ? (
                <div className="p-4 bg-white rounded-2xl border-2 border-gray-100 shadow-sm">
                  <QRCodeSVG value={qrCode} size={210} level="M" includeMargin />
                </div>
              ) : (
                <div className="w-full text-center rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 py-10 px-6 text-gray-400 text-sm font-semibold">
                  Không thể tải mã QR — vui lòng bấm mở ứng dụng bên dưới
                </div>
              )}
            </div>

            <div
              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-full mb-6 font-semibold text-sm transition-colors ${
                isExpired
                  ? "bg-red-50 text-red-500"
                  : timerWarn
                  ? "bg-orange-50 text-orange-500"
                  : "bg-slate-50 text-slate-700"
              }`}
            >
              <Clock className="size-4 shrink-0" />
              <span>Hết hạn sau</span>
              <span
                className={`font-black text-base tabular-nums ${
                  isExpired ? "text-red-600" : timerWarn ? "text-orange-600" : "text-slate-900"
                }`}
              >
                {formatTime(timeLeft)}
              </span>
            </div>

            <div className="w-full bg-gray-50 rounded-2xl px-5 py-4 mb-7 space-y-2.5 border border-gray-100">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400 font-medium">Mã đơn hàng</span>
                <span className="font-black text-slate-900">{orderCode ?? `#${orderId}`}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400 font-medium">Trạng thái</span>
                {pollStatus === "paid" ? (
                  <span className="flex items-center gap-1.5 font-bold text-emerald-600">
                    <CheckCircle2 className="size-4" /> Đã thanh toán!
                  </span>
                ) : pollStatus === "checking" ? (
                  <span className="flex items-center gap-1.5 font-bold text-blue-500">
                    <Loader2 className="size-3.5 animate-spin" /> Đang kiểm tra...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 font-bold text-amber-500">
                    <RefreshCw className="size-3.5 animate-spin" /> Chờ thanh toán
                  </span>
                )}
              </div>
            </div>

            <div className="w-full flex flex-col gap-3">
              <button
                disabled={isExpired || !paymentUrl}
                onClick={() => window.location.href = paymentUrl}
                className="w-full h-13 flex items-center justify-center gap-2.5 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all hover:-translate-y-0.5 shadow-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:translate-y-0 py-3.5"
              >
                <ExternalLink className="size-4" />
                Mở ứng dụng PayOS
              </button>
              <button
                onClick={() => navigate("/orders")}
                className="w-full h-12 flex items-center justify-center gap-2 border border-gray-200 text-gray-500 font-semibold text-sm rounded-2xl hover:bg-gray-50 transition-all"
              >
                <Receipt className="size-4" />
                Xem đơn hàng của tôi
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-5 font-medium px-2">
          Trang sẽ tự chuyển sang kết quả sau khi xác nhận thanh toán thành công.
        </p>
      </div>
    </div>
  );
}
