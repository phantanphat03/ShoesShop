import { useEffect } from "react";
import { Outlet, useNavigate, NavLink } from "react-router";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard, ShoppingBag, Users, Package,
  LogOut, Store, Tag, Star, Warehouse, Settings,
} from "lucide-react";

const NAV_ITEMS = [
  { to: "/admin",                  label: "Tổng quan",    icon: LayoutDashboard, end: true },
  { to: "/admin/orders",           label: "Đơn hàng",     icon: ShoppingBag },
  { to: "/admin/products",         label: "Sản phẩm",     icon: Package },
  { to: "/admin/inventory-report", label: "Tồn kho",      icon: Warehouse },
  { to: "/admin/brands",           label: "Thương hiệu",  icon: Tag },
  { to: "/admin/ratings",          label: "Đánh giá",     icon: Star },
  { to: "/admin/users",            label: "Người dùng",   icon: Users },
  { to: "/admin/settings",         label: "Cài đặt",      icon: Settings },
];

export function AdminLayout() {
  const { user, isAuthenticated, isInitialized, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isInitialized) return;
    if (!isAuthenticated) { navigate("/login"); return; }
    if (user?.role !== "Admin") { navigate("/"); }
  }, [isInitialized, isAuthenticated, user, navigate]);

  if (!isInitialized || !isAuthenticated) return null;

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      <aside className="w-60 shrink-0 sticky top-0 h-screen bg-white border-r border-gray-100 flex flex-col shadow-sm">

        <div className="flex items-center gap-3 px-5 py-6 border-b border-gray-100">
          <div className="flex size-9 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Store size={18} />
          </div>
          <span className="text-[15px] font-black text-slate-900 tracking-tight">Bảng quản trị</span>
        </div>

        <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all
                ${isActive
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-gray-500 hover:bg-gray-100 hover:text-slate-900"
                }`
              }
            >
              <Icon size={16} className="shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-gray-100 flex items-center gap-3">
          <div className="size-9 rounded-full bg-gradient-to-br from-slate-700 to-slate-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold text-slate-900 truncate">{user?.name}</div>
            <div className="text-[11px] text-gray-400">Quản trị viên</div>
          </div>
          <button
            onClick={async () => { await logout(); navigate("/login"); }}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Đăng xuất"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto max-h-screen p-8">
        <Outlet />
      </main>
    </div>
  );
}
