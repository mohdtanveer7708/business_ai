import React from 'react';
import { ArrowRight, Flame, UtensilsCrossed, Award, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function HeroSection() {
  const { setCartOpen } = useStore();

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-obsidian border-b border-gold-500/15"
    >
      {/* Subtle Golden Ambient Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-28 -left-24 w-96 h-96 bg-gold-500/15 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] bg-amber-800/20 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Content */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-umber/90 border border-gold-500/35 text-gold-300 text-xs font-semibold tracking-wide">
            <Flame className="w-3.5 h-3.5 text-gold-400" />
            MANDI KING HOTEL • Authentic Charcoal & Saffron Mandi
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight text-white">
            Experience the{' '}
            <span className="gold-text italic">Royal Taste</span> of Mandi
          </h1>

          <p className="text-base sm:text-lg text-amber-100/80 leading-relaxed max-w-xl">
            Welcome to <strong className="text-gold-300">MANDI KING HOTEL</strong> — where
            time-honored Yemeni & Arabian culinary traditions meet slow-cooked tenderness, aromatic
            saffron basmati rice, smoky Al-Faham grills, and warm family hospitality.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#menu"
              className="px-7 py-3.5 rounded-xl gold-gradient text-obsidian font-bold text-sm sm:text-base shadow-gold hover:opacity-95 transition-all inline-flex items-center gap-2"
            >
              Explore Menu <ArrowRight className="w-4 h-4" />
            </a>
            <button
              onClick={() => {
                document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => setCartOpen(true), 450);
              }}
              className="px-7 py-3.5 rounded-xl bg-umber hover:bg-amber-950 border border-gold-500/40 text-gold-300 font-semibold text-sm sm:text-base transition-all inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" /> Order Now
            </button>
          </div>

          {/* Restaurant Intro Highlights */}
          <div className="pt-4 grid grid-cols-3 gap-4 border-t border-gold-500/15">
            {[
              { icon: UtensilsCrossed, title: '9 Categories', sub: 'Mandi, Biryani & Grills' },
              { icon: Flame, title: 'Live Charcoal', sub: 'Slow-Smoked Perfection' },
              { icon: Award, title: 'Family Majlis', sub: 'Royal Dining Comfort' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-1">
                  <div className="flex items-center gap-1.5 text-gold-400">
                    <Icon className="w-4 h-4" />
                    <span className="text-xs sm:text-sm font-bold text-white">{item.title}</span>
                  </div>
                  <p className="text-[11px] text-amber-200/65">{item.sub}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Hero Food Showcase */}
        <div className="lg:col-span-6 relative">
          <div className="relative rounded-3xl overflow-hidden border border-gold-500/35 shadow-2xl shadow-black">
            <img
              src="/images/hero-mandi.jpg"
              alt="Royal Arabian Mandi Platter at MANDI KING HOTEL"
              className="w-full h-[340px] sm:h-[460px] object-cover hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-widest text-gold-400 font-bold">
                  Signature Royal Platter
                </span>
                <p className="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">
                  Majlis Family Mandi Thaal
                </p>
              </div>
              <span className="px-3.5 py-1.5 rounded-xl bg-obsidian/85 border border-gold-500/40 text-gold-300 text-xs font-bold shrink-0">
                Order via WhatsApp
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
