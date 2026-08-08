import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import authService from "../services/auth.service";
import { toast } from "sonner";
import { Mail, ArrowLeft, Loader2, Inbox } from "lucide-react";

export function PendingVerification() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isInitialized } = useAuth();
  const email = location.state?.email || "";
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isInitialized, isAuthenticated, navigate]);

  const handleResend = async () => {
    if (!email) {
      toast.error("Không tìm thấy địa chỉ email. Vui lòng đăng ký lại.");
      return;
    }
    setResending(true);
    try {
      await authService.resendVerification(email);
      toast.success("Đã gửi lại email xác nhận! Vui lòng kiểm tra hộp thư.");
    } catch (err) {
      const msg = err?.response?.data?.messageCode || "Gửi lại thất bại. Vui lòng thử lại sau.";
      toast.error(msg);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 selection:bg-slate-200 selection:text-slate-900 font-sans">
      <div className="bg-white rounded-[2.5rem] p-10 md:p-12 shadow-sm border border-gray-100 max-w-lg w-full text-center transition-all">

        <div className="relative flex justify-center mb-6">
          <div className="absolute inset-0 bg-slate-100 rounded-full scale-150 blur-2xl opacity-50"></div>
          <div className="relative bg-white size-24 rounded-full flex items-center justify-center shadow-sm border border-gray-50">
            <Mail className="size-12 text-slate-900" />
          </div>
        </div>

        <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Xác thực Email</h2>
        <p className="text-gray-500 font-medium mb-6 px-4">
          Chúng tôi đã gửi mã kích hoạt tài khoản đến địa chỉ:
        </p>

        {email && (
          <div className="inline-block bg-slate-900 text-white px-6 py-2 rounded-full font-bold text-sm mb-8 shadow-md">
            {email}
          </div>
        )}

        <div className="bg-slate-50 rounded-3xl p-6 mb-8 text-left border border-slate-100">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 ml-1">Các bước tiếp theo</h3>
          <div className="space-y-4">
            {[
              { num: "1", text: "Mở hộp thư đến của bạn" },
              { num: "2", text: "Tìm email xác nhận" },
              { num: "3", text: "Nhấn nút 'Xác thực ngay'" },
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="size-8 rounded-full bg-white border-2 border-slate-900 text-slate-900 flex items-center justify-center font-black text-sm shrink-0 shadow-sm">
                  {step.num}
                </div>
                <p className="text-sm font-bold text-slate-700">{step.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleResend}
            disabled={resending}
            className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-md hover:-translate-y-1 disabled:opacity-50 disabled:translate-y-0"
          >
            {resending ? <Loader2 className="size-6 animate-spin" /> : <Inbox className="size-6" />}
            {resending ? "ĐANG GỬI LẠI..." : "GỬI LẠI EMAIL XÁC NHẬN"}
          </button>

          <p className="text-xs font-bold text-gray-400 px-6 leading-relaxed">
            Không thấy email? Hãy kiểm tra thư mục <span className="text-slate-600">Spam</span> hoặc <span className="text-slate-600">Quảng cáo</span>.
          </p>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-50">
          <button
            onClick={() => navigate("/login")}
            className="flex items-center justify-center gap-2 w-full text-sm font-bold text-gray-400 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="size-4" /> Quay lại đăng nhập
          </button>
        </div>
      </div>
    </div>
  );
}
