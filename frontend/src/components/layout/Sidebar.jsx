import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Package,
  Sparkles,
  Megaphone,
  Users,
  Tag,
  BarChart3,
  Lightbulb,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  Zap,
  ShieldCheck,
} from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard, section: 'Executive' },
  { to: '/campaigns', label: 'Campaigns', shortLabel: 'Campaigns', icon: Megaphone, section: 'Growth & Revenue' },
  { to: '/content-studio', label: 'Content Studio', shortLabel: 'Content', icon: Sparkles, section: 'Growth & Revenue' },
  { to: '/customer-insights', label: 'Customers', shortLabel: 'Customers', icon: Users, section: 'Intelligence' },
  { to: '/products', label: 'Products', shortLabel: 'Products', icon: Package, section: 'Operations' },
  { to: '/offers', label: 'Offers', shortLabel: 'Offers', icon: Tag, section: 'Growth & Revenue' },
  { to: '/analytics', label: 'Analytics', shortLabel: 'Analytics', icon: BarChart3, section: 'Executive' },
  { to: '/recommendations', label: 'Insights', shortLabel: 'Insights', icon: Lightbulb, section: 'Intelligence' },
  { to: '/business-profile', label: 'Business Profile', shortLabel: 'Profile', icon: Building2, section: 'Operations' },
  { to: '/settings', label: 'Settings', shortLabel: 'Settings', icon: Settings, section: 'Operations' },
];

export default function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  business,
  user,
  mobileOnly = false,
}) {
  const sidebarBody = (isMobile = false) => {
    const showLabels = !collapsed || isMobile;

    return (
      <div className="flex flex-col h-full bg-white text-slate-700 border-r border-slate-200 select-none">
        {/* Brand Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-100">
          <NavLink to="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-sm shrink-0">
              <Zap className="w-4 h-4 text-white fill-white" />
            </div>
            {showLabels && (
              <div className="leading-tight truncate">
                <span className="font-display font-bold text-slate-900 tracking-tight text-base block">
                  MarketMate
                </span>
                <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
                  Business AI
                </span>
              </div>
            )}
          </NavLink>

          {isMobile ? (
            <button
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => isMobile && setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#14151A] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {showLabels && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Business Card */}
        {showLabels && (
          <div className="p-3 m-3 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2.5">
              {business?.logo_data ? (
                <img
                  src={business.logo_data}
                  alt={business.business_name}
                  className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-[#14151A] flex items-center justify-center text-white font-bold text-xs shrink-0">
                  {(business?.business_name || 'M').slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {business?.business_name || 'Setup Business'}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                  <p className="text-[11px] text-slate-500 truncate">
                    {user?.is_demo ? 'Live Demo' : business?.category || 'Small Business'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {!mobileOnly && (
        <aside
          className={`hidden lg:block shrink-0 transition-all duration-200 ${
            collapsed ? 'w-[74px]' : 'w-64'
          }`}
        >
          <div className="sticky top-0 h-screen">{sidebarBody(false)}</div>
        </aside>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">{sidebarBody(true)}</div>
        </div>
      )}
    </>
  );
}
