import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { toast } from "sonner";
import { Mail, Lock, Eye, EyeOff, Loader2, Store, ArrowLeft } from "lucide-react";

export function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, loginWithToken, isAuthenticated, isInitialized } = useAuth();
  const { shop_name } = useSettings();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isInitialized, isAuthenticated]);

  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      loginWithToken(token)
        .then(() => {
          toast.success("Đăng nhập tài khoản Google thành công!");
          navigate("/");
        })
        .catch(() => {
          toast.error("Đăng nhập Google thất bại, vui lòng thử lại.");
          navigate("/login");
        });
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = "Email là bắt buộc";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Email không hợp lệ";
    if (!formData.password) newErrors.password = "Mật khẩu là bắt buộc";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    try {
      await login(formData.email, formData.password);
      toast.success("Đăng nhập thành công!");
      navigate("/");
    } catch (error) {
      const data = error?.response?.data;
      const msg = data?.detail || data?.message || data?.error || "Đăng nhập thất bại";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="size-8 animate-spin text-gray-300" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 selection:bg-slate-200 selection:text-slate-900 font-sans">
      <div className="bg-white rounded-[2.5rem] p-10 md:p-12 shadow-sm border border-gray-100 max-w-md w-full relative overflow-hidden transition-all">

        <div className="flex flex-col items-center mb-10">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-900 text-white mb-4 shadow-md">
            <Store className="size-6" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{shop_name}</h1>
          <p className="text-gray-400 font-medium text-sm mt-1">Đăng nhập để tiếp tục mua sắm</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="email">
              <Mail className="size-4 text-gray-400" /> Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="ban@example.com"
              value={formData.email}
              onChange={handleChange}
              className={`w-full h-12 px-4 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[15px] font-medium ${errors.email ? "border-red-200 focus:border-red-500" : ""}`}
            />
            {errors.email && <p className="text-xs text-red-500 font-bold ml-1">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700" htmlFor="password">
                <Lock className="size-4 text-gray-400" /> Mật khẩu
              </label>
              <Link to="/forgot-password" size="sm" className="text-xs font-bold text-slate-400 hover:text-slate-900 transition-colors">
                Quên mật khẩu?
              </Link>
            </div>
            <div className="relative group">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                className={`w-full h-12 pl-4 pr-12 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[15px] font-medium ${errors.password ? "border-red-200 focus:border-red-500" : ""}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-slate-900 transition-colors"
              >
                {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-500 font-bold ml-1">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-md hover:-translate-y-1 disabled:opacity-50 disabled:translate-y-0"
          >
            {isLoading ? <Loader2 className="size-6 animate-spin" /> : null}
            {isLoading ? "ĐANG ĐĂNG NHẬP..." : "ĐĂNG NHẬP"}
          </button>

          <div className="relative py-2 flex items-center">
            <div className="flex-grow border-t border-gray-100"></div>
            <span className="flex-shrink mx-4 text-gray-300 text-xs font-bold uppercase tracking-widest">Hoặc</span>
            <div className="flex-grow border-t border-gray-100"></div>
          </div>

          <a
            href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'}/Auth/login/google`}
            className="w-full h-12 flex items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-all font-bold text-sm text-slate-700 shadow-sm"
          >
            <svg viewBox="0 0 24 24" className="size-5">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Đăng nhập với Google
          </a>
        </form>

        <p className="mt-10 text-center text-sm font-bold text-gray-400">
          Chưa có tài khoản?{" "}
          <Link to="/register" className="text-slate-900 hover:underline transition-all">
            Đăng ký ngay
          </Link>
        </p>

        <button
          onClick={() => navigate("/")}
          className="mt-6 flex items-center justify-center gap-2 w-full text-xs font-bold text-gray-400 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="size-3" /> Quay về trang chủ
        </button>
      </div>
    </div>
  );
}
