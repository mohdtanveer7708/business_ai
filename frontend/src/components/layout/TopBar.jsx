import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Menu,
  LogOut,
  User,
  Sparkles,
  Settings,
  Zap,
  X,
} from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { NAV_ITEMS } from './Sidebar';

const TOP_NAV_ITEMS = NAV_ITEMS.slice(0, 8);

export default function TopBar({ onOpenMobileMenu, onOpenAssistant }) {
  const { user, business, logout, aiHealth } = useAuth();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearch(false);
        if (!query.trim()) setSearchExpanded(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [query]);

  useEffect(() => {
    if (!business) return;
    apiRequest('/api/notifications')
      .then((res) => setNotifications(res.notifications || []))
      .catch(() => {});
  }, [business]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || !business) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest(`/api/search?q=${encodeURIComponent(trimmed)}`)
        .then((res) => setSearchResults(res.results || []))
        .catch(() => setSearchResults([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [query, business]);

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#F4F5F7]/90 backdrop-blur-md border-b border-slate-200/70">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu + Brand Mark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl bg-white border border-slate-200/80 text-slate-700 hover:bg-slate-50 shadow-sm"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <NavLink to="/overview" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-sm">
              <Zap className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="font-display font-bold text-[17px] tracking-tight text-slate-900">
              marketmate
            </span>
          </NavLink>
        </div>

        {/* Center: Clean Zentra-style Pill Navigation */}
        <nav
          aria-label="Primary dashboard navigation"
          className="hidden lg:flex items-center gap-0.5 bg-white/80 px-1.5 py-1 rounded-full border border-slate-200/80 shadow-[0_1px_3px_rgba(16,24,40,0.03)] overflow-x-auto max-w-[680px]"
        >
          {TOP_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#14151A] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100/80'
                }`
              }
            >
              {item.shortLabel}
            </NavLink>
          ))}
        </nav>

        {/* Right: Search, Alerts, AI Strategist, Profile */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Expandable Global Search */}
          <div ref={searchRef} className="relative">
            {searchExpanded ? (
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-3" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onFocus={() => setShowSearch(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowSearch(true);
                  }}
                  placeholder="Search campaigns, products..."
                  className="w-44 sm:w-60 pl-9 pr-8 py-1.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-full text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                />
                <button
                  onClick={() => {
                    setQuery('');
                    setShowSearch(false);
                    setSearchExpanded(false);
                  }}
                  className="absolute right-2.5 text-slate-400 hover:text-slate-600"
                  aria-label="Close search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setSearchExpanded(true);
                  setShowSearch(true);
                }}
                className="w-9 h-9 rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-50 flex items-center justify-center shadow-sm transition-colors"
                aria-label="Search workspace"
                title="Search campaigns, products, offers"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            {showSearch && query.trim().length > 0 && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-50">
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {searchResults.map((item, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setShowSearch(false);
                          setSearchExpanded(false);
                          setQuery('');
                          navigate(item.route);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center justify-between gap-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                          <p className="text-xs text-slate-500 truncate">{item.subtitle}</p>
                        </div>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 shrink-0">
                          {item.type}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-4 text-xs text-slate-500 text-center">
                    No matching products, campaigns, offers, or content found.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setShowNotif(!showNotif)}
              className="relative w-9 h-9 rounded-full bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-slate-50 flex items-center justify-center shadow-sm transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-blue-600 ring-2 ring-white" />
              )}
            </button>

            {showNotif && (
              <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Smart Alerts
                  </span>
                  <span className="text-[11px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full font-semibold">
                    {notifications.length} active
                  </span>
                </div>
                <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => {
                        setShowNotif(false);
                        navigate(n.route);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors"
                    >
                      <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.detail}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ask AI Pill */}
          <button
            onClick={onOpenAssistant}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#14151A] hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-colors"
            title={
              aiHealth.gemini_configured
                ? 'Gemini AI Strategist Live'
                : 'AI Marketing Strategist'
            }
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Ask AI</span>
          </button>

          {/* User Avatar Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 p-0.5 rounded-full bg-white border border-slate-200/90 hover:border-slate-300 shadow-sm transition-all"
              aria-label="Account menu"
            >
              {business?.logo_data ? (
                <img
                  src={business.logo_data}
                  alt={business.business_name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold">
                  {(user?.name || 'U')
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
              )}
            </button>

            {showProfile && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-slate-200 shadow-2xl py-2 z-50">
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {business?.business_name || user?.email}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowProfile(false);
                    navigate('/business-profile');
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <User className="w-4 h-4 text-slate-400" /> Business Profile
                </button>
                <button
                  onClick={() => {
                    setShowProfile(false);
                    navigate('/settings');
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <Settings className="w-4 h-4 text-slate-400" /> Settings
                </button>
                <button
                  onClick={() => {
                    setShowProfile(false);
                    logout();
                    navigate('/');
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
