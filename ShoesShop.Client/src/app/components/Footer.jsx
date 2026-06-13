import { Link } from "react-router";
import { Mail, Store, Phone, MapPin, ShoppingBag, ShoppingCart, Package } from "lucide-react";
import { useSettings } from "../context/SettingsContext";

export function Footer() {
  const { shop_name, shop_email, shop_phone, shop_address } = useSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#1c2127] text-gray-400 font-sans">
      <div className="w-full px-4 md:px-6 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-3">

          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-6 group w-fit">
              <div className="flex size-10 items-center justify-center rounded-xl bg-white text-[#1c2127] transition-transform group-hover:scale-105">
                <Store className="size-6" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">{shop_name}</span>
            </Link>
            <p className="mb-6 text-[14px] leading-relaxed max-w-sm text-gray-400">
              <strong className="text-white font-semibold">"Mua sắm vượt giới hạn"</strong><br />
              Điểm đến hàng đầu cho những đôi giày chính hãng — phong cách thời thượng và chất lượng vượt thời gian.
            </p>

            <div className="flex flex-col gap-3 text-[14px]">
              {shop_phone && (
                <a href={`tel:${shop_phone}`} className="flex items-center gap-2.5 hover:text-white transition-colors">
                  <Phone className="size-4 shrink-0 text-gray-500" />
                  {shop_phone}
                </a>
              )}
              {shop_email && (
                <a href={`mailto:${shop_email}`} className="flex items-center gap-2.5 hover:text-white transition-colors">
                  <Mail className="size-4 shrink-0 text-gray-500" />
                  {shop_email}
                </a>
              )}
              {shop_address && (
                <span className="flex items-start gap-2.5">
                  <MapPin className="size-4 shrink-0 mt-0.5 text-gray-500" />
                  <span>{shop_address}</span>
                </span>
              )}
            </div>
          </div>

          <div>
            <h4 className="mb-6 text-[13px] font-bold uppercase tracking-wider text-white">Mua sắm</h4>
            <ul className="space-y-3 text-[14px]">
              <li>
                <Link to="/" className="flex items-center gap-2 transition-colors hover:text-white">
                  <ShoppingBag className="size-4 text-gray-500" /> Tất cả sản phẩm
                </Link>
              </li>
              <li>
                <Link to="/cart" className="flex items-center gap-2 transition-colors hover:text-white">
                  <ShoppingCart className="size-4 text-gray-500" /> Giỏ hàng
                </Link>
              </li>
              <li>
                <Link to="/orders" className="flex items-center gap-2 transition-colors hover:text-white">
                  <Package className="size-4 text-gray-500" /> Đơn hàng của tôi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-6 text-[13px] font-bold uppercase tracking-wider text-white">Tài khoản</h4>
            <ul className="space-y-3 text-[14px]">
              <li>
                <Link to="/login" className="transition-colors hover:text-white">Đăng nhập</Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-white">Đăng ký</Link>
              </li>
              <li>
                <Link to="/profile" className="transition-colors hover:text-white">Hồ sơ cá nhân</Link>
              </li>
              <li>
                <Link to="/orders" className="transition-colors hover:text-white">Lịch sử mua hàng</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 border-t border-gray-700/60 pt-8 text-center text-[13px] text-gray-500">
          <p>&copy; {year} {shop_name}. Bảo lưu mọi quyền.</p>
        </div>
      </div>
    </footer>
  );
}
