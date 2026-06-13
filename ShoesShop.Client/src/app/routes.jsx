import { createBrowserRouter } from "react-router";
import { Outlet } from "react-router";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { Shop } from "./pages/Shop";
import { ProductDetail } from "./pages/ProductDetail";
import { Cart } from "./pages/Cart";
import { Checkout } from "./pages/Checkout";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { PendingVerification } from "./pages/PendingVerification";
import { VerifyEmail } from "./pages/VerifyEmail";
import { ForgotPassword } from "./pages/ForgotPassword";
import { ResetPassword } from "./pages/ResetPassword";
import { Toaster } from "./components/ui/sonner";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { SettingsProvider } from "./context/SettingsContext";
import { ScrollToTop } from "./components/ScrollToTop";
import { Orders } from "./pages/Orders";
import { Profile } from "./pages/Profile";
import { PaymentResult } from "./pages/PaymentResult";
import { PayosPayment } from "./pages/PayosPayment";

import { AdminLayout } from "./pages/admin/AdminLayout";
import { Dashboard } from "./pages/admin/Dashboard";
import { AdminOrders } from "./pages/admin/AdminOrders";
import { AdminUsers } from "./pages/admin/AdminUsers";
import { AdminProducts } from "./pages/admin/AdminProducts";
import { AdminProductForm } from "./pages/admin/AdminProductForm";
import { AdminProductInventory } from "./pages/admin/AdminProductInventory";
import { AdminBrands } from "./pages/admin/AdminBrands";
import { AdminRatings } from "./pages/admin/AdminRatings";
import { AdminInventoryReport } from "./pages/admin/AdminInventoryReport";
import { AdminSettings } from "./pages/admin/AdminSettings";

function GlobalLayout() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <CartProvider>
          <Outlet />
          <Toaster />
        </CartProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}

function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function AuthLayout() {
  return (
    <div className="min-h-screen">
      <Outlet />
    </div>
  );
}

export const router = createBrowserRouter([
  {
    Component: GlobalLayout,
    children: [
      {
        path: "/",
        Component: MainLayout,
        children: [
          { index: true, Component: Shop },
          { path: "product/:slug", Component: ProductDetail },
          { path: "cart", Component: Cart },
          { path: "checkout", Component: Checkout },
          { path: "orders", Component: Orders },
          { path: "profile", Component: Profile },
          { path: "payment/result", Component: PaymentResult },
          { path: "payment/payos", Component: PayosPayment },
        ],
      },
      {
        Component: AuthLayout,
        children: [
          { path: "login", Component: Login },
          { path: "register", Component: Register },
          { path: "pending-verification", Component: PendingVerification },
          { path: "verify-email", Component: VerifyEmail },
          { path: "forgot-password", Component: ForgotPassword },
          { path: "reset-password", Component: ResetPassword },
        ],
      },
      {
        path: "admin",
        Component: AdminLayout,
        children: [
          { index: true, Component: Dashboard },
          { path: "orders", Component: AdminOrders },
          { path: "users", Component: AdminUsers },
          { path: "products", Component: AdminProducts },
          { path: "products/new", Component: AdminProductForm },
          { path: "products/:id/edit", Component: AdminProductForm },
          { path: "products/:id/inventory", Component: AdminProductInventory },
          { path: "brands", Component: AdminBrands },
          { path: "ratings", Component: AdminRatings },
          { path: "inventory-report", Component: AdminInventoryReport },
          { path: "settings", Component: AdminSettings },
        ],
      },
    ],
  },
]);
