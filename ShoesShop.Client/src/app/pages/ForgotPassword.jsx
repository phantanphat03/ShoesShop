import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { Mail, ArrowLeft, Loader2, Store, CheckCircle2, ShieldQuestion } from "lucide-react";
import authService from "../services/auth.service";
import { useSettings } from "../context/SettingsContext";

export function ForgotPassword() {
  const navigate = useNavigate();
  const { shop_name } = useSettings();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Email là bắt buộc");
      return;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Email không hợp lệ");
      return;
    }
    setError("");
    setIsLoading(true);

    try {
      const response = await authService.forgotPassword(email);
      toast.success(response?.messageCode || "Yêu cầu khôi phục mật khẩu đã được gửi!");
      setIsSuccess(true);
    } catch (err) {
      const msg = err?.response?.data?.messageCode || "Gửi yêu cầu thất bại";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 selection:bg-slate-200 selection:text-slate-900 font-sans">
      <div className="bg-white rounded-[2.5rem] p-10 md:p-12 shadow-sm border border-gray-100 max-w-md w-full transition-all">

        <div className="flex flex-col items-center mb-10">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-900 text-white mb-4 shadow-md">
            <Store className="size-6" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{shop_name}</h1>
          <p className="text-gray-400 font-medium text-sm mt-1">Khôi phục quyền truy cập tài khoản</p>
        </div>

        {isSuccess ? (
          <div className="text-center animate-in fade-in zoom-in duration-300">
            <div className="bg-emerald-50 size-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <CheckCircle2 className="size-10 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Đã gửi yêu cầu!</h2>
            <p className="text-gray-500 text-sm leading-relaxed mb-10">
              Chúng tôi đã gửi một liên kết khôi phục mật khẩu đến <span className="font-bold text-slate-900">{email}</span>. Vui lòng kiểm tra hộp thư của bạn.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => navigate("/login")}
                className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-md hover:-translate-y-1"
              >
                QUAY LẠI ĐĂNG NHẬP
              </button>
              <button
                onClick={async () => {
                  setIsResending(true);
                  try {
                    await authService.resendResetPassword(email);
                    toast.success("Email khôi phục đã được gửi lại.");
                  } catch (err) {
                    toast.error("Gửi lại thất bại.");
                  } finally {
                    setIsResending(false);
                  }
                }}
                disabled={isResending}
                className="w-full h-12 rounded-2xl border-2 border-gray-200 text-slate-900 font-bold hover:bg-gray-50 hover:-translate-y-0.5 transition-all duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isResending ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" /> Đang gửi...
                  </span>
                ) : (
                  "Gửi lại email"
                )}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8" noValidate>
            <div className="space-y-4">
              <div className="flex flex-col gap-1 text-center mb-2">
                <h2 className="text-xl font-bold text-slate-800">Quên mật khẩu?</h2>
                <p className="text-sm text-gray-400 px-4">Nhập email bạn đã đăng ký, chúng tôi sẽ gửi liên kết để đặt lại mật khẩu.</p>
              </div>

              <div className="space-y-2 text-left">
                <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="email">
                  <Mail className="size-4 text-gray-400" /> Địa chỉ Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="ban@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  className={`w-full h-12 px-4 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[15px] font-medium ${error ? "border-red-200 focus:border-red-500" : ""}`}
                />
                {error && <p className="text-[11px] text-red-500 font-bold ml-1">{error}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-md hover:-translate-y-1 disabled:opacity-50 disabled:translate-y-0"
            >
              {isLoading ? <Loader2 className="size-6 animate-spin" /> : <ShieldQuestion className="size-6" />}
              {isLoading ? "ĐANG XỬ LÝ..." : "GỬI YÊU CẦU"}
            </button>

            <div className="flex flex-col items-center gap-4 pt-4">
              <p className="text-center text-sm font-bold text-gray-400">
                Bạn đã nhớ mật khẩu?{" "}
                <Link to="/login" className="text-slate-900 hover:underline transition-all">
                  Đăng nhập
                </Link>
              </p>

              <button
                onClick={() => navigate("/")}
                className="flex items-center justify-center gap-2 text-xs font-bold text-gray-400 hover:text-slate-900 transition-colors"
              >
                <ArrowLeft className="size-3" /> Quay về trang chủ
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
