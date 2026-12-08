import React, { useState, useMemo } from 'react';
import { Search, Plus, Info, Utensils } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function MenuSection() {
  const { menuItems, categories, addToCart, loading } = useStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [menuItems, selectedCategory, search]);

  const hasSampleItems = menuItems.some((m) => m.isSample);

  return (
    <section id="menu" className="py-16 sm:py-24 bg-espresso border-b border-gold-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Heading + Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">
              Royal Arabian Kitchen
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-2">
              Our Food Menu
            </h2>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-gold-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Mandi, Biryani, BBQ, Kunafa..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-obsidian border border-gold-500/30 text-sm text-amber-50 placeholder:text-amber-200/40 focus:outline-none focus:border-gold-400"
            />
          </div>
        </div>

        {/* Editable Sample Data Banner */}
        {hasSampleItems && (
          <div className="mb-6 flex items-start gap-3 px-4 py-3 rounded-2xl bg-obsidian/80 border border-gold-500/30 text-xs text-amber-100/85">
            <Info className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-gold-300">Editable Sample Menu & Prices:</strong> Initial
              dishes and ₹ prices are sample placeholders for demonstration. The hotel owner can
              update, add, or remove any menu item and price anytime from the{' '}
              <a href="/admin" className="underline text-gold-400 font-semibold">
                Admin Dashboard
              </a>
              .
            </span>
          </div>
        )}

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-10">
          {['All', ...categories].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? 'gold-gradient text-obsidian shadow-gold'
                    : 'bg-obsidian text-amber-100/80 border border-gold-500/20 hover:border-gold-400/60 hover:text-gold-300'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Menu Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-umber/60" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-14 rounded-2xl bg-obsidian border border-gold-500/20">
            <Utensils className="w-10 h-10 text-gold-400 mx-auto mb-3" />
            <p className="text-base font-semibold text-white">No dishes match your filter.</p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearch('');
              }}
              className="mt-3 px-4 py-2 rounded-xl border border-gold-500/35 text-xs font-semibold text-gold-300"
            >
              Show All Dishes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item._id}
                className="group rounded-2xl overflow-hidden royal-card border border-gold-500/20 hover:border-gold-400/70 transition-all flex flex-col justify-between shadow-xl"
              >
                <div>
                  <div className="relative h-52 overflow-hidden bg-obsidian">
                    <img
                      src={item.image || '/images/hero-mandi.jpg'}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-1 rounded-full bg-obsidian/85 border border-gold-500/35 text-gold-300 text-[11px] font-semibold">
                        {item.category}
                      </span>
                      {item.badge && (
                        <span className="px-2.5 py-1 rounded-full gold-gradient text-obsidian text-[11px] font-extrabold">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    {item.isSample && (
                      <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-obsidian/80 border border-amber-400/30 text-[10px] text-amber-200">
                        Sample Price
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-lg font-bold text-white leading-snug">
                        {item.name}
                      </h3>
                      <span className="text-lg font-extrabold text-gold-400 shrink-0">
                        ₹{Number(item.price).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-xs text-amber-100/75 mt-2 leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    onClick={() => addToCart(item)}
                    className="w-full py-2.5 rounded-xl gold-gradient text-obsidian text-sm font-bold shadow-gold hover:opacity-95 transition-opacity flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
