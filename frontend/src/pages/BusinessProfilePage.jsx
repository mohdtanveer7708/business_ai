import React, { useState, useEffect } from 'react';
import { Building2, Upload, Trash2, Save, Globe, Loader2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  'Cafe & Bakery',
  'Restaurant & Cloud Kitchen',
  'Retail & Local Shop',
  'Fashion & Boutique',
  'Salon & Wellness',
  'Home-Based Business',
  'Tech / SaaS Startup',
  'Fitness & Coaching',
  'Other',
];

export default function BusinessProfilePage() {
  const { business, setBusiness, addToast } = useAuth();
  const [form, setForm] = useState({
    business_name: '',
    category: 'Cafe & Bakery',
    location: '',
    description: '',
    target_audience: '',
    contact_email: '',
    contact_phone: '',
    website: '',
    monthly_budget: 5000,
    logo_data: '',
    social_links: { instagram: '', facebook: '', whatsapp: '', linkedin: '' },
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (business) {
      setForm({
        business_name: business.business_name || '',
        category: business.category || 'Cafe & Bakery',
        location: business.location || '',
        description: business.description || '',
        target_audience: business.target_audience || '',
        contact_email: business.contact_email || '',
        contact_phone: business.contact_phone || '',
        website: business.website || '',
        monthly_budget: business.monthly_budget || 5000,
        logo_data: business.logo_data || '',
        social_links: {
          instagram: business.social_links?.instagram || '',
          facebook: business.social_links?.facebook || '',
          whatsapp: business.social_links?.whatsapp || '',
          linkedin: business.social_links?.linkedin || '',
        },
      });
    }
  }, [business]);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      addToast('Logo image must be under 1.5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, logo_data: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest('/api/business', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setBusiness(res.business);
      addToast('Business profile saved successfully.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Business Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          Keep your brand identity up to date so MarketMate AI personalizes all campaigns and content.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Logo & Core Info */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-soft space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-5 border-b border-slate-100">
            {form.logo_data ? (
              <img
                src={form.logo_data}
                alt="Business logo"
                className="w-20 h-20 rounded-2xl object-cover border border-slate-200"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <Building2 className="w-8 h-8" />
              </div>
            )}

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-900">Business Logo</p>
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors">
                  <Upload className="w-3.5 h-3.5" /> Upload Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                {form.logo_data && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, logo_data: '' })}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-400">PNG, JPG, or SVG up to 1.5 MB.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Business Name *</label>
              <input
                type="text"
                required
                value={form.business_name}
                onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Location *</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Monthly Budget (₹)</label>
              <input
                type="number"
                min="0"
                value={form.monthly_budget}
                onChange={(e) => setForm({ ...form, monthly_budget: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Target Audience</label>
            <input
              type="text"
              value={form.target_audience}
              onChange={(e) => setForm({ ...form, target_audience: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Business Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Contact Email</label>
              <input
                type="email"
                value={form.contact_email}
                onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Contact Phone</label>
              <input
                type="text"
                value={form.contact_phone}
                onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Website</label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  placeholder="https://..."
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Social Media Links */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-soft space-y-4">
          <h2 className="text-base font-bold text-slate-900">Social Media Links</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {['instagram', 'facebook', 'whatsapp', 'linkedin'].map((platform) => (
              <div key={platform}>
                <label className="block text-xs font-semibold text-slate-700 capitalize mb-1.5">
                  {platform} URL
                </label>
                <input
                  type="text"
                  value={form.social_links[platform]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      social_links: { ...form.social_links, [platform]: e.target.value },
                    })
                  }
                  placeholder={`https://${platform}.com/...`}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95 flex items-center gap-2 disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Business Profile
          </button>
        </div>
      </form>
    </div>
  );
}
