import React, { useState } from 'react';
import { X, Camera } from 'lucide-react';

const GALLERY_ITEMS = [
  {
    src: '/images/hero-mandi.jpg',
    title: 'Royal Brass Mandi Platter',
    category: 'Mandi Cuisine',
  },
  {
    src: '/images/mutton-mandi.jpg',
    title: 'Shahi Mutton Laham Mandi',
    category: 'Mandi Cuisine',
  },
  {
    src: '/images/biryani.jpg',
    title: 'Copper Handi Biryani & Al-Faham BBQ',
    category: 'Grills & Biryani',
  },
  {
    src: '/images/kunafa.jpg',
    title: 'Golden Pistachio Kunafa & Drinks',
    category: 'Desserts & Beverages',
  },
  {
    src: '/images/restaurant-interior.jpg',
    title: 'Royal Arabian Majlis Dining Hall',
    category: 'Restaurant Interior',
  },
  {
    src: '/images/family-dining.jpg',
    title: 'Warm Family Dining Experience',
    category: 'Family Dining',
  },
];

export default function GallerySection() {
  const [activeImg, setActiveImg] = useState(null);

  return (
    <section id="gallery" className="py-16 sm:py-24 bg-obsidian border-b border-gold-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">
            Visual Feast
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-2">
            Gallery — Food, Interior & Family Dining
          </h2>
          <p className="text-sm text-amber-100/75 mt-2">
            Step inside MANDI KING HOTEL’s royal dining hall and explore our signature Arabian platters.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {GALLERY_ITEMS.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setActiveImg(item)}
              className="group relative rounded-2xl overflow-hidden border border-gold-500/25 hover:border-gold-400 text-left shadow-xl focus:outline-none"
            >
              <img
                src={item.src}
                alt={item.title}
                className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gold-400">
                    {item.category}
                  </span>
                  <p className="font-serif text-base font-bold text-white mt-0.5">{item.title}</p>
                </div>
                <Camera className="w-4 h-4 text-gold-300 opacity-80" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeImg && (
        <div
          onClick={() => setActiveImg(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-espresso rounded-3xl border border-gold-500/40 overflow-hidden shadow-2xl"
          >
            <button
              onClick={() => setActiveImg(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-obsidian/80 text-gold-300 hover:text-white"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={activeImg.src}
              alt={activeImg.title}
              className="w-full max-h-[75vh] object-cover"
            />
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-gold-400 uppercase font-bold">{activeImg.category}</p>
                <p className="font-serif text-lg font-bold text-white">{activeImg.title}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
