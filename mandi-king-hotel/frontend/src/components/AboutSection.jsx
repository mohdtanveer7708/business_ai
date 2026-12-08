import React from 'react';
import { ShieldCheck, Flame, HeartHandshake, Sparkles } from 'lucide-react';

export default function AboutSection() {
  return (
    <section id="about" className="py-16 sm:py-24 bg-espresso border-b border-gold-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Interior Showcase */}
        <div className="lg:col-span-6 relative">
          <div className="rounded-3xl overflow-hidden border border-gold-500/30 shadow-2xl">
            <img
              src="/images/restaurant-interior.jpg"
              alt="MANDI KING HOTEL Arabian Dining Interior"
              className="w-full h-[320px] sm:h-[420px] object-cover"
            />
          </div>
          <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:right-6 bg-obsidian border border-gold-500/40 rounded-2xl px-5 py-4 shadow-xl max-w-xs">
            <p className="font-serif text-lg font-bold gold-text">Authentic Arabian Hospitality</p>
            <p className="text-xs text-amber-100/75 mt-1">
              Traditional floor Majlis seating & plush family dining booths designed for unforgettable feasts.
            </p>
          </div>
        </div>

        {/* About Story */}
        <div className="lg:col-span-6 space-y-5">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">
            About MANDI KING HOTEL
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
            Crafted with Patience, Spices & Royal Heritage
          </h2>
          <p className="text-sm sm:text-base text-amber-100/80 leading-relaxed">
            At <strong className="text-gold-300">MANDI KING HOTEL</strong>, every platter begins
            with handpicked aged basmati rice, pure saffron infusions, and a secret blend of roasted
            Arabian spices. Our meats are marinated overnight and slow-cooked over glowing embers
            for unmatched aroma and juiciness.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {[
              {
                icon: Flame,
                title: 'Our Specialty',
                desc: 'Authentic Chicken, Mutton & Fish Mandi plus charcoal Al-Faham & Biryanis.',
              },
              {
                icon: ShieldCheck,
                title: 'Uncompromising Quality',
                desc: 'Fresh daily ingredients, hygienic kitchen standards & 100% halal meats.',
              },
              {
                icon: Sparkles,
                title: 'Signature Taste',
                desc: 'Balanced spices paired with house-made red dakos chutney & garlic toum.',
              },
              {
                icon: HeartHandshake,
                title: 'Customer Satisfaction',
                desc: 'Generous sharing portions, swift WhatsApp delivery & warm family service.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="p-4 rounded-2xl royal-card border border-gold-500/20 hover:border-gold-400/50 transition-colors"
                >
                  <Icon className="w-5 h-5 text-gold-400 mb-2" />
                  <h3 className="text-sm font-bold text-white">{card.title}</h3>
                  <p className="text-xs text-amber-100/70 mt-1 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
