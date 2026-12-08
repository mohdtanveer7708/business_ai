import React from 'react';
import { MapPin, Phone, MessageCircle, Clock, ExternalLink } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ContactSection() {
  const { whatsappNumber } = useStore();
  const waHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hello MANDI KING HOTEL, I would like to inquire about table booking / food delivery.'
  )}`;

  return (
    <section id="contact" className="py-16 sm:py-24 bg-obsidian border-b border-gold-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Contact Details */}
        <div className="lg:col-span-5 rounded-3xl p-7 sm:p-8 royal-card border border-gold-500/30 flex flex-col justify-between space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">
              Visit or Order
            </span>
            <h2 className="font-serif text-3xl font-bold text-white mt-2">
              Contact MANDI KING HOTEL
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/75 mt-2">
              Dine in with your family at our Arabian Majlis hall or message us on WhatsApp for fast doorstep delivery.
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Hotel Address</p>
                <p className="text-amber-100/85 text-xs mt-0.5 leading-relaxed">
                  WGC7+266 Mandi King Arabian Restaurant, Infront of jail, Udgir Rd, Devi Colony, Bank colony, Bidar, Karnataka 585401
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=WGC7%2B266+Mandi+King+Arabian+Restaurant%2C+Infront+of+jail%2C+Udgir+Rd%2C+Devi+Colony%2C+Bank+colony%2C+Bidar%2C+Karnataka+585401"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-300 hover:underline mt-1"
                >
                  Open in Google Maps <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Phone Number</p>
                <a
                  href="tel:+919876543210"
                  className="text-gold-300 hover:underline text-xs mt-0.5 block"
                >
                  +91 98765 43210
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Opening Hours</p>
                <p className="text-amber-100/75 text-xs mt-0.5">
                  Monday – Sunday: 12:00 PM – 11:45 PM (Lunch, Evening Grills & Late Dinner)
                </p>
              </div>
            </div>
          </div>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> Chat on WhatsApp Now
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Google Maps Embed */}
        <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-gold-500/30 min-h-[340px] bg-espresso">
          <iframe
            title="MANDI KING HOTEL Location Map"
            src="https://maps.google.com/maps?q=WGC7%2B266%20Mandi%20King%20Arabian%20Restaurant%2C%20Udgir%20Rd%2C%20Devi%20Colony%2C%20Bank%20colony%2C%20Bidar%2C%20Karnataka%20585401&t=&z=16&ie=UTF8&iwloc=&output=embed"
            className="w-full h-full min-h-[340px] border-0 grayscale-[25%] contrast-110"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}
