import React from 'react';
import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-obsidian py-10 px-4 sm:px-6 text-amber-100/70">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg gold-gradient flex items-center justify-center text-obsidian">
            <Crown className="w-4 h-4" />
          </div>
          <span className="font-serif font-bold tracking-wider gold-text">MANDI KING HOTEL</span>
        </div>

        <p className="text-xs text-center">
          © {new Date().getFullYear()} MANDI KING HOTEL • Udgir Rd, Devi Colony, Bank Colony, Bidar, Karnataka 585401
        </p>

        <div className="flex items-center gap-4 text-xs">
          <a href="#menu" className="hover:text-gold-300">
            Menu
          </a>
          <a href="#offers" className="hover:text-gold-300">
            Offers
          </a>
          <Link to="/admin" className="hover:text-gold-300">
            Owner Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
