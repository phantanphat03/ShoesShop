import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import { User, Mail, Phone, MapPin, Save, Loader2, Shield, Key, Eye, EyeOff } from "lucide-react";
import userService from "../services/user.service";
import authService from "../services/auth.service";

export function Profile() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isInitialized, refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState("info");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState({ old: false, new: false, confirm: false });

  const toggleShow = (field) => {
    setShowPassword((s) => ({ ...s, [field]: !s[field] }));
  };

  const [isUpdating, setIsUpdating] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      navigate("/login");
    }
  }, [isInitialized, isAuthenticated, navigate]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name ?? "",
        phone: user.phone ?? "",
        address: user.address ?? "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      await userService.updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim()
      });
      toast.success("Cập nhật thông tin thành công!");
      await refreshUser();
    } catch (error) {
      toast.error(error?.response?.data?.messageCode ?? "Cập nhật thất bại.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!passwordForm.old_password || !passwordForm.new_password || !passwordForm.confirm_password) {
      toast.error("Vui lòng điền đầy đủ các trường.");
      return;
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error("Mật khẩu mới không khớp!");
      return;
    }
    if (passwordForm.new_password.length < 8) {
      toast.error("Mật khẩu phải có ít nhất 8 ký tự.");
      return;
    }

    setIsChangingPassword(true);
    try {
      await authService.changePassword(
        passwordForm.old_password,
        passwordForm.new_password,
        passwordForm.confirm_password
      );
      toast.success("Đổi mật khẩu thành công!");
      setPasswordForm({ old_password: "", new_password: "", confirm_password: "" });
    } catch (error) {
      toast.error(error?.response?.data?.messageCode ?? "Đổi mật khẩu thất bại.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (!isInitialized || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <Loader2 className="size-10 text-slate-900 animate-spin" />
        <p className="text-gray-500 font-medium">Đang tải hồ sơ...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900 pb-24 pt-10 font-sans">
      <div className="mx-auto max-w-[800px] px-4 md:px-6">

        <div className="mb-8">
          <h1 className="text-4xl font-black tracking-tight mb-2">Hồ sơ cá nhân</h1>
          <p className="text-gray-500 font-medium">Quản lý thông tin và bảo mật tài khoản của bạn</p>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">

          <div className="flex border-b border-gray-50 px-8 pt-6">
            <button
              onClick={() => setActiveTab('info')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 -mb-[2px] ${activeTab === 'info'
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-gray-400 hover:text-slate-600"
                }`}
            >
              <User className="size-4" /> Thông tin cá nhân
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 -mb-[2px] ${activeTab === 'password'
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-gray-400 hover:text-slate-600"
                }`}
            >
              <Key className="size-4" /> Đổi mật khẩu
            </button>
          </div>

          <div className="p-8 md:p-12 max-w-2xl mx-auto">
            {activeTab === 'info' ? (
              <form onSubmit={handleSubmit} className="space-y-6">

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1">
                    <Mail className="size-4 text-gray-400" /> Địa chỉ Email
                  </label>
                  <div className="flex items-center justify-between w-full h-12 px-4 rounded-xl bg-gray-50 border border-gray-100 text-gray-500 text-sm font-medium">
                    {user.email}
                    <Shield className="size-4 text-emerald-500" title="Đã xác thực" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="name">
                    <User className="size-4 text-gray-400" /> Họ và tên
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Nhập họ và tên"
                    className="w-full h-12 px-4 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[15px] font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="phone">
                    <Phone className="size-4 text-gray-400" /> Số điện thoại
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Nhập số điện thoại"
                    className="w-full h-12 px-4 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[15px] font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="address">
                    <MapPin className="size-4 text-gray-400" /> Địa chỉ giao hàng
                  </label>
                  <textarea
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Nhập địa chỉ giao hàng của bạn"
                    className="w-full p-4 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[15px] font-medium resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isUpdating}
                  className="w-full h-14 mt-4 rounded-2xl bg-slate-900 text-white font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-md hover:-translate-y-1 disabled:opacity-50 disabled:translate-y-0"
                >
                  {isUpdating ? <Loader2 className="size-5 animate-spin" /> : <Save className="size-5" />}
                  {isUpdating ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </form>
            ) : (
              <form onSubmit={handlePasswordSubmit} className="space-y-6">

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="old_password">
                    <Key className="size-4 text-gray-400" /> Mật khẩu hiện tại
                  </label>
                  <div className="relative">
                    <input
                      id="old_password"
                      name="old_password"
                      type={showPassword.old ? "text" : "password"}
                      value={passwordForm.old_password}
                      onChange={handlePasswordChange}
                      placeholder="••••••••"
                      className="w-full h-12 px-4 pr-12 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[15px] font-medium"
                    />
                    <button type="button" onClick={() => toggleShow('old')} aria-label="Hiện/ẩn mật khẩu hiện tại" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPassword.old ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="new_password">
                    <Shield className="size-4 text-gray-400" /> Mật khẩu mới
                  </label>
                  <div className="relative">
                    <input
                      id="new_password"
                      name="new_password"
                      type={showPassword.new ? "text" : "password"}
                      value={passwordForm.new_password}
                      onChange={handlePasswordChange}
                      placeholder="••••••••"
                      className="w-full h-12 px-4 pr-12 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[15px] font-medium"
                    />
                    <button type="button" onClick={() => toggleShow('new')} aria-label="Hiện/ẩn mật khẩu mới" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPassword.new ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-700 ml-1" htmlFor="confirm_password">
                    <Shield className="size-4 text-gray-400" /> Xác nhận mật khẩu mới
                  </label>
                  <div className="relative">
                    <input
                      id="confirm_password"
                      name="confirm_password"
                      type={showPassword.confirm ? "text" : "password"}
                      value={passwordForm.confirm_password}
                      onChange={handlePasswordChange}
                      placeholder="••••••••"
                      className="w-full h-12 px-4 pr-12 rounded-xl border-2 border-transparent bg-gray-50 focus:bg-white focus:border-slate-900 transition-all outline-none text-[15px] font-medium"
                    />
                    <button type="button" onClick={() => toggleShow('confirm')} aria-label="Hiện/ẩn xác nhận mật khẩu" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPassword.confirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="w-full h-14 mt-4 rounded-2xl bg-slate-900 text-white font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-md hover:-translate-y-1 disabled:opacity-50 disabled:translate-y-0"
                >
                  {isChangingPassword ? <Loader2 className="size-5 animate-spin" /> : <Save className="size-5" />}
                  {isChangingPassword ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
