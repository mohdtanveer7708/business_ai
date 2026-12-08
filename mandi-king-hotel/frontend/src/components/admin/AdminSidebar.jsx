import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Crown,
  LayoutDashboard,
  UtensilsCrossed,
  Grid2x2,
  ClipboardList,
  Users,
  Tag,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LogOut,
  X,
} from 'lucide-react';

export const ADMIN_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { id: 'menu', label: 'Food Menu', icon: UtensilsCrossed, group: 'Catalog' },
  { id: 'categories', label: 'Categories', icon: Grid2x2, group: 'Catalog' },
  { id: 'orders', label: 'Orders', icon: ClipboardList, group: 'Operations' },
  { id: 'customers', label: 'Customers', icon: Users, group: 'Operations' },
  { id: 'offers', label: 'Offers & Discounts', icon: Tag, group: 'Growth' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, group: 'Growth' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'System' },
];

export default function AdminSidebar({
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  activeOrdersCount = 0,
  menuCount = 0,
  adminUser,
  onLogout,
}) {
  const groups = ['Overview', 'Catalog', 'Operations', 'Growth', 'System'];

  const renderContent = (isMobile = false) => {
    const showText = !collapsed || isMobile;

    return (
      <div className="flex flex-col h-full luxury-sidebar-bg border-r border-gold-500/15 text-cream-100 select-none">
        {/* Brand Header */}
        <div className="h-[74px] px-4 flex items-center justify-between border-b border-gold-500/15">
          <button
            type="button"
            onClick={() => {
              setActiveTab('dashboard');
              if (isMobile) setMobileOpen(false);
            }}
            className="flex items-center gap-3 text-left overflow-hidden group"
          >
            <motion.div
              whileHover={{ scale: 1.06, rotate: -3 }}
              whileTap={{ scale: 0.96 }}
              className="w-10 h-10 rounded-2xl gold-gradient text-obsidian flex items-center justify-center shadow-gold shrink-0 ring-1 ring-gold-300/40"
            >
              <Crown className="w-5 h-5 stroke-[2.2]" />
            </motion.div>
            {showText && (
              <div className="leading-tight truncate">
                <span className="font-serif text-sm font-extrabold tracking-wider gold-text block">
                  MANDI KING
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-cream-200/55 font-semibold block">
                  Royal SaaS Suite
                </span>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-xl text-cream-200/60 hover:text-white hover:bg-white/5 transition-colors"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-xl text-cream-200/60 hover:text-gold-300 hover:bg-white/5 transition-colors"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Animated Navigation Groups */}
        <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-5">
          {groups.map((grp) => {
            const items = ADMIN_NAV_ITEMS.filter((it) => it.group === grp);
            return (
              <div key={grp}>
                {showText ? (
                  <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-cream-200/40">
                    {grp}
                  </p>
                ) : (
                  <div className="mx-3 mb-2 border-t border-gold-500/10" />
                )}

                <div className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    const badgeCount =
                      item.id === 'orders'
                        ? activeOrdersCount
                        : item.id === 'menu'
                        ? menuCount
                        : 0;

                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setActiveTab(item.id);
                          if (isMobile) setMobileOpen(false);
                        }}
                        title={!showText ? item.label : undefined}
                        className={`relative w-full group flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                          isActive
                            ? 'text-gold-300'
                            : 'text-cream-100/65 hover:text-cream-50 hover:bg-white/[0.04]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={isMobile ? 'mkActiveNavMobile' : 'mkActiveNavDesktop'}
                            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-gold-500/20 via-gold-500/10 to-transparent border border-gold-500/35 shadow-[0_6px_20px_-8px_rgba(212,175,55,0.4)]"
                          />
                        )}
                        {isActive && (
                          <span className="relative z-10 w-[3px] h-5 rounded-full gold-gradient -ml-1.5 mr-0.5 shrink-0" />
                        )}

                        <div className="relative z-10 flex items-center gap-3 min-w-0 flex-1">
                          <Icon
                            className={`w-[17px] h-[17px] shrink-0 transition-colors ${
                              isActive
                                ? 'text-gold-400'
                                : 'text-cream-200/50 group-hover:text-gold-300'
                            }`}
                          />
                          {showText && <span className="truncate">{item.label}</span>}
                        </div>

                        {showText && badgeCount > 0 && (
                          <span
                            className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                              item.id === 'orders'
                                ? 'gold-gradient text-obsidian'
                                : 'bg-white/10 text-cream-100/80'
                            }`}
                          >
                            {badgeCount}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-gold-500/15 space-y-2">
          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-gold-500/15 text-xs font-semibold text-cream-100/85 hover:text-gold-300 transition-colors"
            title="View Restaurant Website"
          >
            <ExternalLink className="w-3.5 h-3.5 text-gold-400 shrink-0" />
            {showText && <span>Live Website</span>}
          </Link>

          {showText && (
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-black/55 border border-gold-500/15">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg gold-gradient text-obsidian flex items-center justify-center text-xs font-extrabold shrink-0">
                  {(adminUser?.username || 'A').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-cream-50 truncate">
                    {adminUser?.username || 'Admin'}
                  </p>
                  <p className="text-[10px] text-emerald-400 font-medium">Owner Access</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 rounded-lg text-rose-400/80 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[78px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {/* Mobile & Tablet Animated Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl"
            >
              {renderContent(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
