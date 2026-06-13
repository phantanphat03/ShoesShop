import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router";
import { CheckCircle2, XCircle, Info, Loader2, Store, ArrowRight } from "lucide-react";
import authService from "../services/auth.service";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { toast } from "sonner";

const STATUS = {
  LOADING: "loading",
  SUCCESS: "success",
  ALREADY: "already",
  ERROR:   "error",
};

export function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const { shop_name } = useSettings();
  const [status, setStatus] = useState(STATUS.LOADING);
  const [errorMsg, setErrorMsg] = useState("");
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      setStatus(STATUS.ERROR);
      setErrorMsg("Liên kết xác thực không hợp lệ hoặc thiếu mã xác nhận.");
      return;
    }

    authService.verifyEmail(token)
      .then(async (res) => {
        if (res?.already_verified) { setStatus(STATUS.ALREADY); return; }
        const token = res?.data?.accessToken || res?.data?.access_token;
        if (token) {
          await loginWithToken(token);
          toast.success("Xác thực thành công! Chào mừng bạn!");
        }
        setStatus(STATUS.SUCCESS);
      })
      .catch((err) => {
        const data = err?.response?.data;
        setStatus(STATUS.ERROR);
        setErrorMsg(data?.detail || data?.message || "Liên kết đã hết hạn hoặc không hợp lệ.");
      });
  }, [searchParams]);

  useEffect(() => {
    if (status !== STATUS.SUCCESS) return;
    if (countdown <= 0) { navigate("/"); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [status, countdown, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans selection:bg-slate-200">

      <div className="bg-white rounded-[2.5rem] p-10 md:p-12 shadow-sm border border-gray-100 max-w-md w-full text-center">

        <div className="flex items-center justify-center gap-2.5 mb-10">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-md">
            <Store className="size-5" />
          </div>
          <span className="text-2xl font-black text-slate-900 tracking-tight">{shop_name}</span>
        </div>

        {status === STATUS.LOADING && (
          <div className="flex flex-col items-center gap-5">
            <div className="size-20 rounded-full bg-slate-50 flex items-center justify-center">
              <Loader2 className="size-9 text-slate-400 animate-spin" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 mb-2">Đang xác thực...</h1>
              <p className="text-gray-400 text-sm">Vui lòng chờ trong giây lát.</p>
            </div>
          </div>
        )}

        {status === STATUS.SUCCESS && (
          <div className="flex flex-col items-center gap-5">
            <div className="size-20 rounded-full bg-emerald-50 flex items-center justify-center shadow-sm">
              <CheckCircle2 className="size-10 text-emerald-500" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 mb-2">Xác thực thành công!</h1>
              <p className="text-gray-400 text-sm leading-relaxed">
                Tài khoản đã được kích hoạt và bạn đã đăng nhập tự động.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-slate-50 rounded-2xl px-5 py-3">
              <div className="size-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-lg">
                {countdown}
              </div>
              <span className="text-sm text-gray-400">Chuyển về trang chủ trong {countdown}s...</span>
            </div>

            <Link to="/"
              className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black text-base flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-md hover:-translate-y-0.5">
              Về trang chủ ngay <ArrowRight className="size-4" />
            </Link>
          </div>
        )}

        {status === STATUS.ALREADY && (
          <div className="flex flex-col items-center gap-5">
            <div className="size-20 rounded-full bg-blue-50 flex items-center justify-center shadow-sm">
              <Info className="size-10 text-blue-500" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 mb-2">Đã xác thực rồi</h1>
              <p className="text-gray-400 text-sm leading-relaxed">
                Tài khoản của bạn đã được xác thực từ trước. Hãy đăng nhập để tiếp tục.
              </p>
            </div>
            <Link to="/login"
              className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black text-base flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-md hover:-translate-y-0.5">
              Đến trang đăng nhập <ArrowRight className="size-4" />
            </Link>
          </div>
        )}

        {status === STATUS.ERROR && (
          <div className="flex flex-col items-center gap-5">
            <div className="size-20 rounded-full bg-red-50 flex items-center justify-center shadow-sm">
              <XCircle className="size-10 text-red-500" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 mb-2">Xác thực thất bại</h1>
              <p className="text-gray-400 text-sm leading-relaxed">{errorMsg}</p>
            </div>
            <Link to="/register"
              className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black text-base flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-md hover:-translate-y-0.5">
              Đăng ký lại <ArrowRight className="size-4" />
            </Link>
            <Link to="/login"
              className="text-sm text-gray-400 hover:text-slate-900 transition-colors font-medium">
              Quay về đăng nhập
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
