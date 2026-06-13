import { Link, useNavigate } from "react-router";
import { ShoppingCart, Store, User, LogOut, Package } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "./ui/dropdown-menu";

export function Header() {
  const navigate = useNavigate();
  const { itemCount } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const { shop_name } = useSettings();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-xl shadow-sm transition-all">
      <div className="flex h-[72px] w-full items-center justify-between px-4 md:px-6">

        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex size-9 items-center justify-center rounded-xl bg-slate-900 text-white transition-transform group-hover:scale-105">
            <Store className="size-5" />
          </div>
          <span className="text-[22px] font-black tracking-tight text-slate-900">{shop_name}</span>
        </Link>

        <nav className="flex items-center gap-5 md:gap-7">
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-gray-50 focus:outline-none">
                  <User className="size-4 text-slate-500" />
                  <span className="hidden sm:inline">{user?.email || "Tài khoản"}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-2xl p-2 shadow-lg border-gray-100 mt-2">
                <DropdownMenuItem onClick={() => navigate("/profile")} className="rounded-xl cursor-pointer font-medium text-slate-700 py-2.5">
                  <User className="mr-2 size-4 text-slate-400" />
                  Hồ sơ của tôi
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/orders")} className="rounded-xl cursor-pointer font-medium text-slate-700 py-2.5">
                  <Package className="mr-2 size-4 text-slate-400" />
                  Đơn hàng
                </DropdownMenuItem>
                <div className="my-1 h-px bg-gray-100" />
                <DropdownMenuItem onClick={handleLogout} className="rounded-xl cursor-pointer font-medium text-red-600 focus:bg-red-50 focus:text-red-700 py-2.5">
                  <LogOut className="mr-2 size-4" />
                  Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden sm:flex items-center gap-4">
              <Link to="/login" className="text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">
                Đăng nhập
              </Link>
              <Link to="/register">
                <Button className="rounded-xl bg-slate-900 px-6 h-10 text-sm font-bold text-white transition-all hover:bg-slate-800 hover:-translate-y-0.5 shadow-sm border-0">
                  Đăng ký
                </Button>
              </Link>
            </div>
          )}

          <div className="h-6 w-px bg-gray-200 hidden sm:block" />

          <Link
            to="/cart"
            className="relative flex items-center p-2 text-slate-500 transition-colors hover:text-slate-900"
          >
            <ShoppingCart className="size-6" />
            {itemCount > 0 && (
              <span className="absolute top-0 right-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                {itemCount}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
