import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Grid2x2,
  Plus,
  ArrowRight,
  Users,
  Phone,
  MapPin,
  ShoppingBag,
  MessageCircle,
  Star,
  Download,
  Database,
  ShieldCheck,
  ExternalLink,
  LogOut,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';
import { RevenueAreaChart, SalesBarChart, OrderStatusDonut } from './AdminCharts';
import AnimatedCounter from './AnimatedCounter';

export function CategoriesSection({
  categories = [],
  menuItems = [],
  categoryPerformance = [],
  onSelectCategory,
  onAddInCategory,
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-400">
            Culinary Architecture
          </span>
          <h2 className="font-serif text-2xl font-bold text-cream-50 mt-0.5">
            Menu Categories ({categories.length})
          </h2>
        </div>
        <p className="text-xs text-cream-200/60">
          Live dish counts and real revenue per category from database orders.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat, idx) => {
          const items = menuItems.filter((m) => m.category === cat);
          const available = items.filter((m) => m.isAvailable).length;
          const perf = categoryPerformance.find((c) => c.category === cat);
          const avgPrice =
            items.length > 0
              ? Math.round(items.reduce((s, m) => s + Number(m.price || 0), 0) / items.length)
              : 0;
          const previewImg = items[0]?.image || '/images/hero-mandi.jpg';

          return (
            <motion.div
              key={cat}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.03 }}
              className="luxury-glass luxury-glass-hover rounded-[22px] p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={previewImg}
                    alt={cat}
                    className="w-12 h-12 rounded-2xl object-cover border border-gold-500/30 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-serif text-base font-bold text-cream-50 truncate">{cat}</h3>
                    <p className="text-xs text-cream-200/60 mt-0.5 tabular-nums">
                      {items.length} {items.length === 1 ? 'dish' : 'dishes'} • {available} active
                    </p>
                  </div>
                </div>
                <span className="p-2 rounded-xl bg-gold-500/10 border border-gold-500/20 text-gold-400 shrink-0">
                  <Grid2x2 className="w-4 h-4" />
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="px-3 py-2 rounded-xl bg-black/40 border border-white/[0.05]">
                  <span className="text-[10px] text-cream-200/50 block">Avg. Price</span>
                  <span className="font-bold text-cream-50 tabular-nums">
                    ₹{avgPrice.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="px-3 py-2 rounded-xl bg-black/40 border border-white/[0.05]">
                  <span className="text-[10px] text-cream-200/50 block">Sales Revenue</span>
                  <span className="font-bold text-gold-300 tabular-nums">
                    ₹{Number(perf?.revenue || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className="flex-1 py-2 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-gold-500/20 text-xs font-semibold text-cream-50 flex items-center justify-center gap-1.5 transition-colors"
                >
                  View Dishes <ArrowRight className="w-3.5 h-3.5 text-gold-400" />
                </button>
                <button
                  type="button"
                  onClick={() => onAddInCategory(cat)}
                  className="py-2 px-3 rounded-xl gold-gradient text-obsidian text-xs font-bold flex items-center gap-1 hover:brightness-105 transition-all"
                  title={`Add dish to ${cat}`}
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function CustomersSection({ customers = [], reviews = [], searchQuery = '' }) {
  const q = searchQuery.trim().toLowerCase();
  const filtered = customers.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      (c.address || '').toLowerCase().includes(q)
  );

  const repeatCount = customers.filter((c) => c.ordersCount > 1).length;
  const totalSpentAll = customers.reduce((s, c) => s + Number(c.totalSpent || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="luxury-glass rounded-2xl p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-cream-200/55">
            Total Customers
          </p>
          <p className="font-serif text-3xl font-bold text-cream-50 mt-1.5">
            <AnimatedCounter value={customers.length} />
          </p>
          <p className="text-xs text-emerald-400 mt-1">{repeatCount} repeat patrons</p>
        </div>
        <div className="luxury-glass rounded-2xl p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-cream-200/55">
            Lifetime Spend
          </p>
          <p className="font-serif text-3xl font-bold text-gold-300 mt-1.5">
            <AnimatedCounter value={totalSpentAll} prefix="₹" />
          </p>
          <p className="text-xs text-cream-200/55 mt-1">Across verified database orders</p>
        </div>
        <div className="luxury-glass rounded-2xl p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-cream-200/55">
            Guest Reviews
          </p>
          <p className="font-serif text-3xl font-bold text-cream-50 mt-1.5">
            <AnimatedCounter value={reviews.length} />
          </p>
          <p className="text-xs text-gold-400 mt-1 flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-gold-400" />
            {reviews.length > 0
              ? (
                  reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length
                ).toFixed(1)
              : '0.0'}{' '}
            avg rating
          </p>
        </div>
      </div>

      <div className="luxury-glass rounded-[22px] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-serif text-lg font-bold text-cream-50">Customer Records</h2>
            <p className="text-xs text-cream-200/55">
              Aggregated live from every order placed via website or POS billing
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/[0.05] border border-gold-500/20 text-gold-300 tabular-nums">
            {filtered.length} records
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-cream-200/55">
            <Users className="w-8 h-8 text-gold-400/50 mx-auto mb-2" />
            No customer records yet. New orders automatically create customer profiles here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((cust) => {
              const cleanPhone = String(cust.phone || '').replace(/\D/g, '');
              return (
                <div
                  key={cust.key}
                  className="p-4 rounded-2xl bg-black/45 border border-gold-500/15 hover:border-gold-400/35 transition-all flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl gold-gradient text-obsidian flex items-center justify-center font-extrabold text-xs shrink-0">
                        {cust.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-cream-50 truncate">{cust.name}</h3>
                        <p className="text-xs text-gold-300 flex items-center gap-1 mt-0.5 tabular-nums">
                          <Phone className="w-3 h-3" /> {cust.phone}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-gold-300 tabular-nums">
                      ₹{Number(cust.totalSpent || 0).toLocaleString('en-IN')}
                    </span>
                  </div>

                  {cust.address && (
                    <p className="text-xs text-cream-100/60 flex items-start gap-1.5 line-clamp-1">
                      <MapPin className="w-3.5 h-3.5 text-gold-400/70 shrink-0 mt-0.5" />
                      <span>{cust.address}</span>
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.06] text-xs">
                    <span className="text-cream-200/60 flex items-center gap-1.5 tabular-nums">
                      <ShoppingBag className="w-3.5 h-3.5 text-gold-400" />
                      {cust.ordersCount} {cust.ordersCount === 1 ? 'order' : 'orders'}
                      {cust.favoriteDish ? ` • Top: ${cust.favoriteDish}` : ''}
                    </span>

                    {cleanPhone.length >= 10 && (
                      <a
                        href={`https://wa.me/${cleanPhone}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 font-semibold flex items-center gap-1 transition-colors"
                      >
                        <MessageCircle className="w-3 h-3" /> WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function AnalyticsSection({
  dashboardData,
  timeframe,
  setTimeframe,
  dateRange,
  setDateRange,
  statusBreakdown = [],
  onExportCsv,
}) {
  const kpis = dashboardData?.kpis || {};
  const series =
    timeframe === 'weekly'
      ? dashboardData?.weeklySeries || []
      : dashboardData?.monthlySeries || [];
  const categoryPerformance = dashboardData?.categoryPerformance || [];
  const topSellingItems = dashboardData?.topSellingItems || [];
  const salesComparison = dashboardData?.salesComparison || {};
  const maxCatRev = Math.max(1, ...categoryPerformance.map((c) => c.revenue));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-400">
            Database Reports
          </span>
          <h2 className="font-serif text-2xl font-bold text-cream-50 mt-0.5">
            Sales & Revenue Analytics
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl bg-white/[0.04] p-1 border border-gold-500/15">
            {[
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: '90d', label: '90 Days' },
              { id: 'all', label: 'All Time' },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setDateRange(r.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  dateRange === r.id
                    ? 'gold-gradient text-obsidian'
                    : 'text-cream-200/60 hover:text-cream-50'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            className="px-4 py-2 rounded-xl gold-gradient text-obsidian text-xs font-extrabold shadow-gold flex items-center gap-2 hover:brightness-105 transition-all"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Payment & Revenue Split */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="luxury-glass rounded-2xl p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-cream-200/55">
            Period Revenue
          </p>
          <p className="font-serif text-2xl font-bold text-cream-50 mt-1">
            <AnimatedCounter value={kpis.totalRevenue || 0} prefix="₹" />
          </p>
          <p className="text-xs text-cream-200/55 mt-1 tabular-nums">
            {kpis.totalOrders || 0} orders in window
          </p>
        </div>
        <div className="luxury-glass rounded-2xl p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-cream-200/55">
            Completed Payments
          </p>
          <p className="font-serif text-2xl font-bold text-emerald-400 mt-1">
            <AnimatedCounter value={kpis.paidRevenue || 0} prefix="₹" />
          </p>
          <p className="text-xs text-emerald-300/70 mt-1 flex items-center gap-1">
            <CreditCard className="w-3.5 h-3.5" /> Settled & Paid
          </p>
        </div>
        <div className="luxury-glass rounded-2xl p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-cream-200/55">
            Pending Payments
          </p>
          <p className="font-serif text-2xl font-bold text-amber-300 mt-1">
            <AnimatedCounter value={kpis.pendingPaymentsAmount || 0} prefix="₹" />
          </p>
          <p className="text-xs text-cream-200/55 mt-1">Awaiting COD / collection</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <RevenueAreaChart
            data={series}
            timeframe={timeframe}
            setTimeframe={setTimeframe}
          />
        </div>
        <div className="lg:col-span-4">
          <OrderStatusDonut
            breakdown={statusBreakdown}
            total={kpis.totalOrders || 0}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <SalesBarChart
            data={series}
            title={timeframe === 'weekly' ? 'Weekly Sales Comparison' : 'Monthly Sales Comparison'}
            comparison={salesComparison}
          />
        </div>

        <div className="lg:col-span-5 luxury-glass rounded-[22px] p-5 sm:p-6">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-400">
            Category Revenue
          </span>
          <h3 className="font-serif text-lg font-bold text-cream-50 mt-0.5 mb-4">
            Sales by Culinary Category
          </h3>
          <div className="space-y-3.5">
            {categoryPerformance.slice(0, 6).map((cat) => {
              const pct =
                cat.revenue > 0 ? Math.max(8, Math.round((cat.revenue / maxCatRev) * 100)) : 0;
              return (
                <div key={cat.category}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-cream-100 truncate">{cat.category}</span>
                    <span className="font-bold text-gold-300 tabular-nums">
                      ₹{Number(cat.revenue || 0).toLocaleString('en-IN')} ({cat.unitsSold} sold)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full gold-gradient transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Selling Items */}
      <div className="luxury-glass rounded-[22px] p-5 sm:p-6">
        <h3 className="font-serif text-lg font-bold text-cream-50 mb-4">
          Top-Selling Food Items ({dateRange.toUpperCase()})
        </h3>
        {topSellingItems.length === 0 ? (
          <p className="text-xs text-cream-200/55 py-6 text-center">
            No items sold yet in this period.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topSellingItems.slice(0, 8).map((item, idx) => (
              <div
                key={item.name}
                className="p-4 rounded-2xl bg-black/45 border border-gold-500/15 flex items-center gap-3"
              >
                <div className="relative shrink-0">
                  <img
                    src={item.image || '/images/hero-mandi.jpg'}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover border border-gold-500/30"
                  />
                  <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full gold-gradient text-obsidian text-[10px] font-extrabold flex items-center justify-center">
                    {idx + 1}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-cream-50 truncate">{item.name}</p>
                  <p className="text-[11px] text-cream-200/60 tabular-nums">
                    {item.units} sold • ₹{Number(item.revenue || 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function SettingsSection({
  adminUser,
  healthInfo,
  whatsappNumber,
  socketConnected,
  onLogout,
}) {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-400">
          Portal Configuration
        </span>
        <h2 className="font-serif text-2xl font-bold text-cream-50 mt-0.5">
          Restaurant & System Settings
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="luxury-glass rounded-[22px] p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-cream-50">
                Database & Real-Time Engine
              </h3>
              <p className="text-xs text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {socketConnected ? 'Socket.IO Connected' : 'HTTP Sync Active'}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs pt-2 border-t border-white/[0.06]">
            <div className="flex items-center justify-between py-1">
              <span className="text-cream-200/60">Database Mode</span>
              <span className="font-bold text-cream-50 uppercase">
                {healthInfo?.dbMode || 'MongoDB'}
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-cream-200/60">WhatsApp Order Line</span>
              <span className="font-bold text-gold-300 tabular-nums">+{whatsappNumber}</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-cream-200/60">Real-Time Transport</span>
              <span className="font-bold text-cream-50">
                {healthInfo?.realtime || 'socket.io'}
              </span>
            </div>
            <div className="pt-2 border-t border-white/[0.06]">
              <span className="text-cream-200/60 block mb-1">Restaurant Address</span>
              <span className="font-semibold text-cream-50 leading-relaxed block">
                WGC7+266 Mandi King Arabian Restaurant, Infront of jail, Udgir Rd, Devi Colony, Bank colony, Bidar, Karnataka 585401
              </span>
            </div>
          </div>
        </div>

        <div className="luxury-glass rounded-[22px] p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-500/15 border border-gold-500/30 text-gold-300 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-cream-50">Owner Session</h3>
              <p className="text-xs text-cream-200/60">
                Signed in as <strong className="text-gold-300">{adminUser?.username}</strong>
              </p>
            </div>
          </div>

          <p className="text-xs text-cream-200/60 leading-relaxed">
            All menu items, stock counts, special offers, and customer billing records persist
            automatically to the database and broadcast via WebSockets.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              to="/"
              className="flex-1 py-2.5 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-gold-500/20 text-xs font-semibold text-cream-50 flex items-center justify-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-gold-400" /> Open Storefront
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="py-2.5 px-4 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
