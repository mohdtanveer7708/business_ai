import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tag, Sparkles, Trash2, Copy, PauseCircle, PlayCircle, Loader2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';

const OFFER_TYPES = [
  'Percentage Discount',
  'Buy 1 Get 1',
  'Festival Offer',
  'First-Time Customer Offer',
  'Loyalty Reward',
  'Bundle Offer',
];

export default function OffersPage() {
  const [searchParams] = useSearchParams();
  const { addToast } = useAuth();

  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [form, setForm] = useState({
    product_name: searchParams.get('product') || '',
    original_price: searchParams.get('price') || 300,
    profit_margin_pct: searchParams.get('margin') || 50,
    offer_type: 'Percentage Discount',
    occasion: '',
  });

  useEffect(() => {
    Promise.all([apiRequest('/api/products'), apiRequest('/api/offers')])
      .then(([pRes, oRes]) => {
        const pList = pRes.products || [];
        setProducts(pList);
        setOffers(oRes.offers || []);
        if (!form.product_name && pList.length > 0) {
          setForm((prev) => ({
            ...prev,
            product_name: pList[0].name,
            original_price: pList[0].price,
            profit_margin_pct: pList[0].profit_margin,
          }));
        }
      })
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await apiRequest('/api/offers/generate', {
        method: 'POST',
        body: JSON.stringify({ ...form, save: true }),
      });
      setOffers((prev) => [res.offer, ...prev]);
      addToast('Profit-protected smart offer generated!');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggle = async (offer) => {
    try {
      const nextStatus = offer.status === 'Active' ? 'Paused' : 'Active';
      const res = await apiRequest(`/api/offers/${offer.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });
      setOffers((prev) => prev.map((o) => (o.id === offer.id ? res.offer : o)));
      addToast(`Offer ${nextStatus.toLowerCase()}.`, 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/api/offers/${id}`, { method: 'DELETE' });
      setOffers((prev) => prev.filter((o) => o.id !== id));
      addToast('Offer deleted.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Smart Offers & Discounts</h1>
        <p className="text-sm text-slate-500 mt-1">
          Generate promotional offers engineered around your product price and profit margin.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Offer Builder Form */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-soft space-y-4 self-start"
        >
          <h2 className="text-base font-bold text-slate-900">Margin-Safe Offer Builder</h2>

          {products.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Pick Saved Product
              </label>
              <select
                value=""
                onChange={(e) => {
                  const picked = products.find((p) => String(p.id) === e.target.value);
                  if (picked) {
                    setForm({
                      ...form,
                      product_name: picked.name,
                      original_price: picked.price,
                      profit_margin_pct: picked.profit_margin,
                    });
                  }
                }}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50"
              >
                <option value="">-- Auto-fill price & margin --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (₹{p.price} • {p.profit_margin}% margin)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Product Name *</label>
            <input
              type="text"
              required
              value={form.product_name}
              onChange={(e) => setForm({ ...form, product_name: e.target.value })}
              placeholder="e.g. Almond Jaggery Croissant"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Original Price (₹) *
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={form.original_price}
                onChange={(e) => setForm({ ...form, original_price: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Profit Margin (%) *
              </label>
              <input
                type="number"
                required
                min="5"
                max="95"
                value={form.profit_margin_pct}
                onChange={(e) => setForm({ ...form, profit_margin_pct: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Offer Type</label>
            <select
              value={form.offer_type}
              onChange={(e) => setForm({ ...form, offer_type: e.target.value })}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-white"
            >
              {OFFER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Occasion / Goal (Optional)
            </label>
            <input
              type="text"
              value={form.occasion}
              onChange={(e) => setForm({ ...form, occasion: e.target.value })}
              placeholder="e.g. Diwali, Weekend Rush, New Launch"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
            />
          </div>

          <button
            type="submit"
            disabled={generating}
            className="w-full py-3 rounded-xl brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Generate Profit-Safe Offer
          </button>
        </form>

        {/* Offers Grid */}
        <div className="lg:col-span-8">
          {loading ? (
            <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
          ) : offers.length === 0 ? (
            <EmptyState
              icon={Tag}
              title="No smart offers created yet"
              description="Enter a product's price and margin on the left to calculate an optimal, profit-protected promotion."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {offers.map((o) => (
                <div
                  key={o.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant={o.status === 'Active' ? 'emerald' : 'slate'}>
                          {o.status}
                        </Badge>
                        <Badge variant="violet">{o.offer_type}</Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleToggle(o)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                          title={o.status === 'Active' ? 'Pause offer' : 'Activate offer'}
                        >
                          {o.status === 'Active' ? (
                            <PauseCircle className="w-4 h-4" />
                          ) : (
                            <PlayCircle className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDelete(o.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete offer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 mt-3">{o.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{o.product_name}</p>

                    <div className="mt-4 grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <div>
                        <p className="text-slate-400">Original Price</p>
                        <p className="font-bold text-slate-700 line-through">
                          ₹{Number(o.original_price).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Discount</p>
                        <p className="font-bold text-indigo-600">{o.discount_pct}% OFF</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Final Price</p>
                        <p className="text-base font-extrabold text-slate-900">
                          ₹{Number(o.final_price).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Est. Profit / Unit</p>
                        <p className="text-base font-extrabold text-emerald-600">
                          ₹{Number(o.estimated_profit).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 mt-3 leading-relaxed">{o.description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">Duration: {o.duration_text}</span>
                    {o.promo_code && (
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(o.promo_code);
                          addToast(`Copied promo code ${o.promo_code}`);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold hover:bg-indigo-100"
                      >
                        {o.promo_code} <Copy className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
