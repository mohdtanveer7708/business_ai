import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Crown, ShoppingBag, Menu, X, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About Us' },
  { href: '#offers', label: 'Offers' },
  { href: '#menu', label: 'Food Menu' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#contact', label: 'Contact' },
];

export default function Navbar() {
  const { cartCount, setCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-40 bg-obsidian/90 backdrop-blur-md border-b border-gold-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 py-3 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center shadow-gold text-obsidian shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="font-serif text-base sm:text-lg font-extrabold tracking-wider gold-text block">
              MANDI KING HOTEL
            </span>
            <span className="text-[10px] tracking-[0.22em] uppercase text-amber-200/70 block">
              Royal Arabian Cuisine
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        {!isAdmin && (
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-amber-100/80">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="hover:text-gold-400 transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {!isAdmin ? (
            <>
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gold-500/30 text-xs font-semibold text-gold-300 hover:bg-gold-500/10 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" /> Admin
              </Link>

              <button
                onClick={() => setCartOpen(true)}
                className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl gold-gradient text-obsidian text-xs sm:text-sm font-bold shadow-gold hover:opacity-95 transition-opacity"
                aria-label="Open order cart"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Cart</span>
                {cartCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-obsidian text-gold-400 text-[11px] font-extrabold leading-none">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-xl border border-gold-500/20 text-gold-300"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </>
          ) : (
            <Link
              to="/"
              className="px-4 py-2 rounded-xl border border-gold-500/30 text-xs font-semibold text-gold-300 hover:bg-gold-500/10"
            >
              Back to Restaurant Website
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && !isAdmin && (
        <div className="lg:hidden border-t border-gold-500/15 bg-espresso px-4 py-4 space-y-2">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-medium text-amber-100 hover:bg-umber hover:text-gold-400"
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-semibold text-gold-400 hover:bg-umber"
          >
            Admin Dashboard
          </Link>
        </div>
      )}
    </header>
  );
}
