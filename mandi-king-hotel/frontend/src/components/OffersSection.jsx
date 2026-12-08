import React from 'react';
import { Sparkles, Tag, Copy } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function OffersSection() {
  const { offers, showToast } = useStore();

  if (!offers.length) return null;

  return (
    <section id="offers" className="py-16 sm:py-20 bg-obsidian arabian-pattern border-b border-gold-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">
              Royal Deals & Combos
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-2">
              Special Offers at MANDI KING HOTEL
            </h2>
          </div>
          <p className="text-xs text-amber-200/70 max-w-md">
            Mention the promo code in your WhatsApp checkout notes to claim today’s specials,
            family combos, and weekend deals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {offers.map((offer) => (
            <div
              key={offer._id}
              className="rounded-2xl p-5 royal-card border border-gold-500/30 hover:border-gold-400 transition-all flex flex-col justify-between gap-4 shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-gold-500/15 border border-gold-500/35 text-gold-300 text-[11px] font-bold">
                    {offer.offerType}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg gold-gradient text-obsidian text-xs font-extrabold">
                    {offer.discountText}
                  </span>
                </div>

                <h3 className="font-serif text-lg font-bold text-white mt-4">{offer.title}</h3>
                <p className="text-xs text-amber-100/75 mt-2 leading-relaxed">{offer.description}</p>
              </div>

              <div className="pt-3 border-t border-gold-500/15 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-gold-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> {offer.priceText || 'Limited Offer'}
                </span>
                {offer.promoCode && (
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(offer.promoCode);
                      showToast(`Promo code ${offer.promoCode} copied!`);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-obsidian border border-gold-500/35 text-gold-300 text-xs font-bold hover:bg-gold-500/15"
                  >
                    <Tag className="w-3 h-3" /> {offer.promoCode} <Copy className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
