import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  Search,
  Bell,
  Plus,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
  Receipt,
} from 'lucide-react';
import { ADMIN_NAV_ITEMS } from './AdminSidebar';

export default function AdminTopBar({
  activeTab,
  setActiveTab,
  onOpenMobileMenu,
  searchQuery,
  setSearchQuery,
  onQuickAddDish,
  onOpenPosBilling,
  pendingOrders = [],
  inventoryAlerts = [],
  socketConnected = false,
  refreshing = false,
  onRefresh,
  dateRange,
  setDateRange,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const currentSection = ADMIN_NAV_ITEMS.find((it) => it.id === activeTab);
  const totalAlerts = pendingOrders.length + inventoryAlerts.length;

  useEffect(() => {
    const close = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-[74px] bg-[#060608]/88 backdrop-blur-xl border-b border-gold-500/15 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      {/* Left: Mobile Trigger + Title + Live Socket Badge */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-white/[0.04] border border-gold-500/20 text-gold-300 hover:bg-white/[0.08]"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif text-lg sm:text-xl font-bold text-cream-50 truncate">
              {currentSection?.label || 'Dashboard'}
            </h1>
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${
                socketConnected
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}
              title={
                socketConnected
                  ? 'Real-time Socket.IO connection active'
                  : 'Connecting to live server...'
              }
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  socketConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              {socketConnected ? 'Live Sync' : 'Syncing'}
            </span>
          </div>
          <p className="text-[11px] text-cream-200/50 hidden sm:block truncate">
            MANDI KING HOTEL • Udgir Rd, Bidar, Karnataka 585401
          </p>
        </div>
      </div>

      {/* Right: Search, Date Filter, Refresh, Alerts, Quick POS, Add Dish */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Global Search */}
        <div className="relative hidden md:block w-52 xl:w-64">
          <Search className="w-4 h-4 text-cream-200/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dishes, orders, guests..."
            className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-white/[0.04] border border-gold-500/20 text-cream-50 placeholder:text-cream-200/40 focus:outline-none focus:border-gold-400 focus:bg-white/[0.06] transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-cream-200/50 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Date Range Filter */}
        <div className="hidden xl:inline-flex items-center rounded-xl bg-white/[0.04] p-1 border border-gold-500/15">
          {[
            { id: '7d', label: '7D' },
            { id: '30d', label: '30D' },
            { id: '90d', label: '90D' },
            { id: 'all', label: 'All' },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setDateRange(r.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                dateRange === r.id
                  ? 'gold-gradient text-obsidian shadow-sm'
                  : 'text-cream-200/60 hover:text-cream-50'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Manual Refresh */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          onClick={onRefresh}
          disabled={refreshing}
          className="p-2.5 rounded-xl bg-white/[0.04] border border-gold-500/20 text-cream-100/80 hover:text-gold-300 hover:border-gold-400/40 transition-colors"
          title="Refresh live database metrics"
          aria-label="Refresh dashboard"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-gold-400' : ''}`} />
        </motion.button>

        {/* Notifications Dropdown */}
        <div ref={notifRef} className="relative">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2.5 rounded-xl bg-white/[0.04] border border-gold-500/20 text-cream-100/80 hover:text-gold-300 hover:border-gold-400/40 transition-colors"
            aria-label="Live alerts"
          >
            <Bell className="w-4 h-4" />
            {totalAlerts > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full gold-gradient text-obsidian text-[10px] font-extrabold flex items-center justify-center ring-2 ring-[#060608] tabular-nums">
                {totalAlerts}
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl bg-[#0D0B09]/95 backdrop-blur-xl border border-gold-500/25 shadow-2xl overflow-hidden z-50"
              >
                <div className="px-4 py-3 border-b border-gold-500/15 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold-300">
                    Live Alerts
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gold-500/15 text-gold-300 tabular-nums">
                    {totalAlerts} active
                  </span>
                </div>

                <div className="divide-y divide-white/5 max-h-80 overflow-y-auto">
                  {inventoryAlerts.map((item) => (
                    <button
                      key={`inv-${item._id}`}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        setActiveTab('menu');
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-white/[0.04] transition-colors flex items-start gap-2.5"
                    >
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-cream-50 truncate">
                          Low Stock: {item.name}
                        </p>
                        <p className="text-[11px] text-rose-300/80 mt-0.5">
                          {item.isAvailable
                            ? `Only ${item.stockCount} portions left`
                            : 'Currently hidden (Out of Stock)'}
                        </p>
                      </div>
                    </button>
                  ))}

                  {pendingOrders.slice(0, 6).map((ord) => (
                    <button
                      key={ord._id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        setActiveTab('orders');
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-white/[0.04] transition-colors flex items-start gap-2.5"
                    >
                      <Clock className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-cream-50 truncate">
                          #{String(ord._id).slice(-6).toUpperCase()} • {ord.customerName}
                        </p>
                        <p className="text-[11px] text-cream-200/60 mt-0.5">
                          ₹{Number(ord.totalAmount).toLocaleString('en-IN')} • {ord.status}
                        </p>
                      </div>
                    </button>
                  ))}

                  {totalAlerts === 0 && (
                    <div className="px-4 py-6 text-center text-xs text-cream-200/60 flex flex-col items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      All orders & kitchen inventory look great.
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quick POS / New Bill CTA */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onOpenPosBilling}
          className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-gold-500/25 text-gold-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
          title="Quick POS Billing / New Order"
        >
          <Receipt className="w-4 h-4" />
          <span className="hidden sm:inline">Quick Bill</span>
        </motion.button>

        {/* Add Dish CTA */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onQuickAddDish}
          className="px-3.5 py-2 rounded-xl gold-gradient text-obsidian text-xs font-extrabold shadow-gold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span className="hidden sm:inline">Add Dish</span>
        </motion.button>
      </div>
    </header>
  );
}
