import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import adminService from "../../services/admin.service";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  ShoppingBag, Users, Package, TrendingUp, Clock,
  CheckCircle2, ArrowRight, AlertTriangle, XCircle, UserPlus, Percent, Loader2,
} from "lucide-react";

const BRAND_COLORS = ["#0f172a","#3b82f6","#10b981","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#f97316"];
const fmtVND = (v) => Number(v).toLocaleString("vi-VN") + "₫";

function StatCard({ icon: Icon, label, value, colorClass, bgClass }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{label}</p>
          <p className={`text-2xl font-black ${colorClass}`}>{value}</p>
        </div>
        <div className={`${bgClass} p-2.5 rounded-xl`}>
          <Icon size={20} className={colorClass} />
        </div>
      </div>
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-sm px-4 py-2.5 text-sm">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="font-bold text-slate-900">{fmtVND(payload[0].value)}</p>
    </div>
  );
}

export function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    setLoading(true);
    Promise.all([adminService.getStats(), adminService.getCharts(days)])
      .then(([s, c]) => { setStats(s); setCharts(c); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [days]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="size-8 text-slate-400 animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Tổng quan</h1>
          <p className="text-gray-400 text-sm mt-0.5">Thống kê hệ thống</p>
        </div>
        <select
          value={days}
          onChange={e => setDays(Number(e.target.value))}
          className="h-10 px-4 rounded-xl border border-gray-200 bg-white text-sm font-medium text-slate-700 focus:outline-none focus:border-slate-400"
        >
          <option value={7}>7 ngày qua</option>
          <option value={30}>30 ngày qua</option>
          <option value={90}>90 ngày qua</option>
        </select>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={ShoppingBag} label="Tổng đơn hàng"   value={stats?.totalOrders ?? 0}           colorClass="text-violet-600" bgClass="bg-violet-50" />
        <StatCard icon={TrendingUp}  label="Doanh thu"        value={fmtVND(stats?.totalRevenue ?? 0)}  colorClass="text-emerald-600" bgClass="bg-emerald-50" />
        <StatCard icon={Users}       label="Người dùng"       value={stats?.totalUsers ?? 0}            colorClass="text-blue-600" bgClass="bg-blue-50" />
        <StatCard icon={Package}     label="Sản phẩm"         value={stats?.totalProducts ?? 0}         colorClass="text-amber-600" bgClass="bg-amber-50" />
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={XCircle}      label="Đơn đã hủy"          value={stats?.cancelledOrders ?? 0}        colorClass="text-red-500"    bgClass="bg-red-50" />
        <StatCard icon={Percent}      label="Tỉ lệ hoàn thành"    value={`${stats?.conversionRate ?? 0}%`}   colorClass="text-cyan-600"   bgClass="bg-cyan-50" />
        <StatCard icon={UserPlus}     label="Khách mới tháng này" value={stats?.newUsersThisMonth ?? 0}    colorClass="text-violet-600" bgClass="bg-violet-50" />
        <StatCard icon={CheckCircle2} label="Đơn hoàn thành"      value={stats?.completedOrders ?? 0}        colorClass="text-emerald-600" bgClass="bg-emerald-50" />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-5">Doanh thu theo ngày</h3>
        {charts?.revenueByDay?.length > 0 ? (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={charts.revenueByDay} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={v => (v / 1_000_000).toFixed(0) + "M"} />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="revenue" stroke="#0f172a" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-center text-gray-400 py-10 text-sm">Chưa có dữ liệu</p>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

        {charts?.brandRevenue?.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-5">Doanh thu theo thương hiệu</h3>
            <div className="flex items-center gap-6 flex-wrap">
              <PieChart width={180} height={180}>
                <Pie data={charts.brandRevenue} dataKey="revenue" cx={85} cy={85} outerRadius={75} innerRadius={40}>
                  {charts.brandRevenue.map((_, i) => <Cell key={i} fill={BRAND_COLORS[i % BRAND_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={v => [fmtVND(v), "Doanh thu"]} />
              </PieChart>
              <div className="flex-1 flex flex-col gap-2">
                {charts.brandRevenue.map((b, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <div className="size-2.5 rounded-full shrink-0" style={{ background: BRAND_COLORS[i % BRAND_COLORS.length] }} />
                    <span className="text-[13px] font-medium text-slate-700 flex-1">{b.name}</span>
                    <span className="text-[13px] font-bold text-slate-900">{fmtVND(b.revenue)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-5">Top 5 sản phẩm bán chạy</h3>
          {charts?.topProducts?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={charts.topProducts} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11, fill: "#374151" }} />
                <Tooltip formatter={v => [v + " đôi", "Đã bán"]} />
                <Bar dataKey="sold" fill="#0f172a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-10 text-sm">Chưa có dữ liệu</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={16} className="text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Tồn kho sắp hết (&lt;5)</h3>
          </div>
          {charts?.lowStock?.length > 0 ? (
            <div className="flex flex-col gap-2">
              {charts.lowStock.map((item, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2.5 bg-gray-50 rounded-xl">
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-slate-900 truncate">{item.name}</p>
                    <p className="text-[11px] text-gray-400">Cỡ {item.size}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${item.quantity <= 2 ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"}`}>
                    Còn {item.quantity}
                  </span>
                  <button
                    onClick={() => navigate(`/admin/products/${item.productId}/inventory`)}
                    className="p-1.5 rounded-lg bg-gray-100 text-gray-500 hover:bg-slate-900 hover:text-white transition-colors shrink-0"
                  >
                    <ArrowRight size={12} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-emerald-600 py-8 text-sm font-medium">✓ Tất cả sản phẩm đủ hàng</p>
          )}
        </div>

        <div className="grid grid-rows-2 gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Chờ xác nhận</p>
            <p className="text-4xl font-black text-amber-500 my-2">{stats?.pendingOrders ?? 0}</p>
            <div className="flex items-center gap-1.5 text-[12px] text-gray-400 mb-4">
              <Clock size={12} /> Đơn đang chờ xử lý
            </div>
            <button
              onClick={() => navigate("/admin/orders?status=PENDING")}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-700 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors"
            >
              Xem tất cả <ArrowRight size={13} />
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Đã hoàn thành</p>
            <p className="text-4xl font-black text-emerald-500 my-2">{stats?.completedOrders ?? 0}</p>
            <div className="flex items-center gap-1.5 text-[12px] text-gray-400 mb-4">
              <CheckCircle2 size={12} /> Đã giao / đã thanh toán
            </div>
            <button
              onClick={() => navigate("/admin/orders?status=COMPLETED")}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-700 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors"
            >
              Xem tất cả <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
