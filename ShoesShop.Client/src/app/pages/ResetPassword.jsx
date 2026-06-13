import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router";
import { Lock, Eye, EyeOff, Store, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import axiosClient from "../services/axiosClient";
import { useSettings } from "../context/SettingsContext";

export function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { shop_name } = useSettings();
  const token = searchParams.get("token");

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ new_password: "", confirm_password: "" });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const errs = {};
    if (!formData.new_password) errs.new_password = "Mật khẩu mới là bắt buộc";
    else if (formData.new_password.length < 8) errs.new_password = "Mật khẩu phải có ít nhất 8 ký tự";
    if (!formData.confirm_password) errs.confirm_password = "Vui lòng xác nhận mật khẩu";
    else if (formData.new_password !== formData.confirm_password) errs.confirm_password = "Mật khẩu xác nhận không khớp";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) { toast.error("Liên kết không hợp lệ."); return; }
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }

    setIsLoading(true);
    try {
      await axiosClient.put('/auth/reset-password', {
        newPassword: formData.new_password,
        confirmNewPassword: formData.confirm_password,
        token,
      });
      toast.success("Mật khẩu đã được đặt lại thành công!");
      navigate("/login");
    } catch (err) {
      const data = err?.response?.data;
      toast.error(data?.detail || data?.message || "Đặt lại mật khẩu thất bại");
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-100 max-w-md w-full text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-500 mx-auto mb-4">
            <Lock className="size-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 mb-2">Liên kết không hợp lệ!</h1>
          <p className="text-gray-400 text-sm mb-8">Không tìm thấy mã xác thực. Vui lòng yêu cầu lại liên kết mới.</p>
          <Link to="/forgot-password"
            className="h-12 px-8 rounded-2xl bg-slate-900 text-white font-bold inline-flex items-center gap-2 hover:bg-slate-800 transition-colors">
            Quên mật khẩu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 selection:bg-slate-200 selection:text-slate-900 font-sans">
      <div className="bg-white rounded-[2.5rem] p-10 md:p-12 shadow-sm border border-gray-100 max-w-md w-full">

        <div className="flex flex-col items-center mb-10">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-900 text-white mb-4 shadow-md">
            <Store className="size-6" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{shop_name}</h1>
          <p className="text-gray-400 font-medium text-sm mt-1">Đặt lại mật khẩu mới</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="new_password">
              <Lock className="size-4 text-gray-400" /> Mật khẩu mới
            </label>
            <div className="relative group">
              <input
                id="new_password"
                name="new_password"
                type={showPw ? "text" : "password"}
                placeholder="••••••••"
                value={formData.new_password}
                onChange={handleChange}
                className={`w-full h-12 pl-4 pr-12 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[15px] font-medium ${errors.new_password ? "border-red-200 focus:border-red-500" : ""}`}
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-slate-900 transition-colors">
                {showPw ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
            {errors.new_password && <p className="text-xs text-red-500 font-bold ml-1">{errors.new_password}</p>}
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="confirm_password">
              <Lock className="size-4 text-gray-400" /> Xác nhận mật khẩu
            </label>
            <div className="relative group">
              <input
                id="confirm_password"
                name="confirm_password"
                type={showConfirm ? "text" : "password"}
                placeholder="••••••••"
                value={formData.confirm_password}
                onChange={handleChange}
                className={`w-full h-12 pl-4 pr-12 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[15px] font-medium ${errors.confirm_password ? "border-red-200 focus:border-red-500" : ""}`}
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-slate-900 transition-colors">
                {showConfirm ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
            {errors.confirm_password && <p className="text-xs text-red-500 font-bold ml-1">{errors.confirm_password}</p>}
          </div>

          <button type="submit" disabled={isLoading}
            className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-md hover:-translate-y-1 disabled:opacity-50 disabled:translate-y-0">
            {isLoading ? <Loader2 className="size-6 animate-spin" /> : null}
            {isLoading ? "ĐANG XỬ LÝ..." : "ĐẶT LẠI MẬT KHẨU"}
          </button>
        </form>

        <button onClick={() => navigate("/login")}
          className="mt-6 flex items-center justify-center gap-2 w-full text-xs font-bold text-gray-400 hover:text-slate-900 transition-colors">
          <ArrowLeft className="size-3" /> Quay về đăng nhập
        </button>
      </div>
    </div>
  );
}
