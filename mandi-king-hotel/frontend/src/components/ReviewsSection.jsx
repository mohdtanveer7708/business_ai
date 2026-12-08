import React, { useState } from 'react';
import { Star, MessageSquarePlus, Quote, Loader2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useStore } from '../context/StoreContext';

export default function ReviewsSection() {
  const { reviews, setReviews, showToast } = useStore();
  const [form, setForm] = useState({
    customerName: '',
    rating: 5,
    dishOrdered: '',
    comment: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/reviews', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setReviews((prev) => [res.review, ...prev]);
      setForm({ customerName: '', rating: 5, dishOrdered: '', comment: '' });
      showToast('Thank you for reviewing MANDI KING HOTEL!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="py-16 sm:py-24 bg-espresso border-b border-gold-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">
            Guest Testimonials
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-2">
            Loved by Mandi & Biryani Connoisseurs
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Review Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="rounded-2xl p-6 royal-card border border-gold-500/25 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-gold-400">
                      {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="w-5 h-5 text-gold-500/40" />
                  </div>
                  <p className="text-sm text-amber-50/90 mt-3 leading-relaxed">“{rev.comment}”</p>
                </div>

                <div className="pt-3 border-t border-gold-500/15 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-white">{rev.customerName}</p>
                    {rev.dishOrdered && (
                      <p className="text-[11px] text-gold-300">Ordered: {rev.dishOrdered}</p>
                    )}
                  </div>
                  {rev.isSample && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-obsidian text-amber-200/60 border border-gold-500/20">
                      Sample Review
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Submit Feedback Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-4 rounded-2xl p-6 royal-card border border-gold-500/35 space-y-4"
          >
            <div className="flex items-center gap-2 text-gold-300">
              <MessageSquarePlus className="w-5 h-5" />
              <h3 className="font-serif text-lg font-bold text-white">Share Your Experience</h3>
            </div>

            <div>
              <label className="block text-xs font-semibold text-amber-100/80 mb-1">Your Name *</label>
              <input
                type="text"
                required
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                placeholder="e.g. Ayesha Khan"
                className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-gold-500/25 text-sm text-white focus:outline-none focus:border-gold-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-amber-100/80 mb-1">Rating</label>
                <select
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-xl bg-obsidian border border-gold-500/25 text-sm text-white"
                >
                  <option value={5}>5 Stars (Royal)</option>
                  <option value={4}>4 Stars (Great)</option>
                  <option value={3}>3 Stars (Good)</option>
                  <option value={2}>2 Stars</option>
                  <option value={1}>1 Star</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-amber-100/80 mb-1">
                  Dish Tried
                </label>
                <input
                  type="text"
                  value={form.dishOrdered}
                  onChange={(e) => setForm({ ...form, dishOrdered: e.target.value })}
                  placeholder="Chicken Mandi"
                  className="w-full px-3 py-2.5 rounded-xl bg-obsidian border border-gold-500/25 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-amber-100/80 mb-1">Feedback *</label>
              <textarea
                rows={3}
                required
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                placeholder="Tell us about the food, service, or ambiance..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-gold-500/25 text-sm text-white focus:outline-none focus:border-gold-400"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl gold-gradient text-obsidian text-sm font-bold shadow-gold hover:opacity-95 flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit Review
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
