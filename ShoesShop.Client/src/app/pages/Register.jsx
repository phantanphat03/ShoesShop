import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import { User, Mail, Lock, Eye, EyeOff, Loader2, Store, CheckCircle2, XCircle } from "lucide-react";
import { useSettings } from "../context/SettingsContext";

export function Register() {
  const navigate = useNavigate();
  const { register, isAuthenticated, isInitialized } = useAuth();
  const { shop_name } = useSettings();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isInitialized, isAuthenticated]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Họ tên là bắt buộc";
    if (!formData.email) newErrors.email = "Email là bắt buộc";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Email không hợp lệ";
    if (!formData.password) newErrors.password = "Mật khẩu là bắt buộc";
    else if (formData.password.length < 8) newErrors.password = "Mật khẩu phải có ít nhất 8 ký tự";
    if (!formData.confirmPassword) newErrors.confirmPassword = "Vui lòng xác nhận mật khẩu";
    else if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Mật khẩu không khớp";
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
      const result = await register(formData.name, formData.email, formData.password, formData.confirmPassword);
      toast.success(result?.message || "Đăng ký thành công! Vui lòng xác thực email.");
      navigate("/pending-verification", { state: { email: formData.email } });
    } catch (error) {
      const data = error?.response?.data;
      const msg = data?.detail || data?.message || data?.error || "Đăng ký thất bại. Vui lòng thử lại.";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = (pwd) => {
    if (!pwd) return null;
    let score = 0;
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (score <= 1) return { label: "Yếu", color: "bg-red-400", width: "25%" };
    if (score <= 2) return { label: "Trung bình", color: "bg-orange-400", width: "50%" };
    if (score <= 3) return { label: "Khá", color: "bg-yellow-400", width: "75%" };
    return { label: "Mạnh", color: "bg-emerald-400", width: "100%" };
  };

  const strength = getPasswordStrength(formData.password);

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="size-8 animate-spin text-gray-300" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 selection:bg-slate-200 selection:text-slate-900 font-sans">
      <div className="bg-white rounded-[2.5rem] p-10 md:p-12 shadow-sm border border-gray-100 max-w-lg w-full transition-all">

        <div className="flex flex-col items-center mb-8">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-900 text-white mb-4 shadow-md">
            <Store className="size-6" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Tạo tài khoản</h1>
          <p className="text-gray-400 font-medium text-sm mt-1">Trở thành thành viên của {shop_name}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="name">
              <User className="size-4 text-gray-400" /> Họ và tên
            </label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Nguyễn Văn A"
              value={formData.name}
              onChange={handleChange}
              className={`w-full h-11 px-4 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[14px] font-medium ${errors.name ? "border-red-100 focus:border-red-500" : ""}`}
            />
            {errors.name && <p className="text-[11px] text-red-500 font-bold ml-1">{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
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
              className={`w-full h-11 px-4 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[14px] font-medium ${errors.email ? "border-red-100 focus:border-red-500" : ""}`}
            />
            {errors.email && <p className="text-[11px] text-red-500 font-bold ml-1">{errors.email}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="password">
              <Lock className="size-4 text-gray-400" /> Mật khẩu
            </label>
            <div className="relative group">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Ít nhất 8 ký tự"
                value={formData.password}
                onChange={handleChange}
                className={`w-full h-11 pl-4 pr-12 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[14px] font-medium ${errors.password ? "border-red-100 focus:border-red-500" : ""}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-slate-900 transition-colors"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>

            {formData.password && strength && (
              <div className="mt-2 px-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-black uppercase text-gray-400 tracking-tighter">Bảo mật</span>
                  <span className="text-[10px] font-black uppercase text-slate-900 tracking-tighter">{strength.label}</span>
                </div>
                <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full transition-all duration-500 ${strength.color}`} style={{ width: strength.width }}></div>
                </div>
              </div>
            )}
            {errors.password && <p className="text-[11px] text-red-500 font-bold ml-1">{errors.password}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="confirmPassword">
              <Lock className="size-4 text-gray-400" /> Xác nhận mật khẩu
            </label>
            <div className="relative group">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                placeholder="Nhập lại mật khẩu"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`w-full h-11 pl-4 pr-12 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[14px] font-medium ${errors.confirmPassword ? "border-red-100 focus:border-red-500" : ""}`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-slate-900 transition-colors"
              >
                {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>

            {formData.confirmPassword && (
              <div className="flex items-center gap-1.5 ml-1">
                {formData.password === formData.confirmPassword ? (
                  <>
                    <CheckCircle2 className="size-3 text-emerald-500" />
                    <span className="text-[11px] font-bold text-emerald-500">Mật khẩu đã khớp</span>
                  </>
                ) : (
                  <>
                    <XCircle className="size-3 text-red-400" />
                    <span className="text-[11px] font-bold text-red-400">Mật khẩu chưa khớp</span>
                  </>
                )}
              </div>
            )}
            {errors.confirmPassword && <p className="text-[11px] text-red-500 font-bold ml-1">{errors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-14 mt-4 rounded-2xl bg-slate-900 text-white font-black text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-md hover:-translate-y-1 disabled:opacity-50 disabled:translate-y-0"
          >
            {isLoading ? <Loader2 className="size-6 animate-spin" /> : null}
            {isLoading ? "ĐANG XỬ LÝ..." : "TẠO TÀI KHOẢN"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm font-bold text-gray-400">
          Đã có tài khoản?{" "}
          <Link to="/login" className="text-slate-900 hover:underline transition-all">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
