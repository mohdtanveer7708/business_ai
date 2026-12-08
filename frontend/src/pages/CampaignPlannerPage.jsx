import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  Sparkles,
  Plus,
  Edit3,
  Trash2,
  Calendar,
  Target,
  DollarSign,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';

const OBJECTIVES = [
  'Drive Footfall & Store Visits',
  'Increase Online Sales',
  'Brand Awareness & Trial',
  'Boost Repeat Orders',
  'Festival Pre-Bookings',
];
const PLATFORMS = ['Instagram', 'WhatsApp', 'Facebook', 'LinkedIn'];

export default function CampaignPlannerPage() {
  const { business, addToast } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState({
    name: '',
    product_name: '',
    objective: OBJECTIVES[0],
    target_audience: business?.target_audience || '',
    platform: 'Instagram',
    budget: 3500,
    duration_days: 14,
  });

  const [editModal, setEditModal] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadData = async () => {
    try {
      const [cRes, pRes] = await Promise.all([
        apiRequest('/api/campaigns'),
        apiRequest('/api/products'),
      ]);
      setCampaigns(cRes.campaigns || []);
      const pList = pRes.products || [];
      setProducts(pList);
      if (!form.product_name && pList.length > 0) {
        setForm((prev) => ({ ...prev, product_name: pList[0].name }));
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerateCampaign = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await apiRequest('/api/campaigns/generate', {
        method: 'POST',
        body: JSON.stringify({ ...form, save: true }),
      });
      setCampaigns((prev) => [res.campaign, ...prev]);
      setCreateOpen(false);
      setForm({
        name: '',
        product_name: products[0]?.name || '',
        objective: OBJECTIVES[0],
        target_audience: business?.target_audience || '',
        platform: 'Instagram',
        budget: 3500,
        duration_days: 14,
      });
      addToast('AI campaign strategy generated & saved!');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdateCampaign = async (e) => {
    e.preventDefault();
    if (!editModal) return;
    setSavingEdit(true);
    try {
      const res = await apiRequest(`/api/campaigns/${editModal.id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...editModal, log_metric_today: true }),
      });
      setCampaigns((prev) =>
        prev.map((c) => (c.id === editModal.id ? res.campaign : c))
      );
      setEditModal(null);
      addToast('Campaign & tracking metrics updated.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/api/campaigns/${id}`, { method: 'DELETE' });
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
      addToast('Campaign deleted.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Campaign Planner</h1>
          <p className="text-sm text-slate-500 mt-1">
            Generate complete campaign strategies, posting schedules, budget splits, and KPIs with AI.
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="px-4 py-2.5 rounded-xl brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95 flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" /> Plan New AI Campaign
        </button>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="h-52 rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No campaigns planned yet"
          description="Enter your product, objective, budget, and duration to let MarketMate AI generate a step-by-step launch plan."
          actionLabel="Create First AI Campaign"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="space-y-5">
          {campaigns.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft space-y-5"
            >
              {/* Top Row */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{c.name}</h2>
                    <Badge
                      variant={
                        c.status === 'Active'
                          ? 'emerald'
                          : c.status === 'Completed'
                          ? 'indigo'
                          : 'amber'
                      }
                    >
                      {c.status}
                    </Badge>
                    <Badge variant="violet">{c.platform}</Badge>
                    {c.is_simulated && <Badge variant="amber">Simulated Sample</Badge>}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Product: <strong>{c.product_name}</strong> • Objective: {c.objective} •{' '}
                    {c.duration_days} days • Budget: ₹{Number(c.budget).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setEditModal({ ...c })}
                    className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit / Log Metrics
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    title="Delete campaign"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  ['Reach', Number(c.reach || 0).toLocaleString()],
                  ['Engagements', Number(c.engagements || 0).toLocaleString()],
                  ['Conversions', Number(c.conversions || 0).toLocaleString()],
                  ['Spend', `₹${Number(c.spend || 0).toLocaleString()}`],
                ].map(([lbl, val]) => (
                  <div key={lbl} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-[11px] text-slate-400 uppercase font-semibold">{lbl}</p>
                    <p className="text-base font-bold text-slate-900 mt-0.5">{val}</p>
                  </div>
                ))}
              </div>

              {/* AI Strategy & Audience */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl glass-ai border border-indigo-100">
                  <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-1">
                    AI Strategy
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">{c.strategy}</p>
                  <p className="text-xs text-slate-500 mt-2">
                    <strong>Suggested Audience:</strong> {c.suggested_audience}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                  <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Content Ideas & Suggested KPIs
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {(c.content_ideas || []).map((idea, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                        <span>{idea}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-wrap gap-1.5">
                    {(c.suggested_kpis || []).map((kpi, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-medium"
                      >
                        <CheckCircle2 className="w-3 h-3" /> {kpi}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Schedule & Budget Allocation */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200/80">
                  <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-600" /> Recommended Posting Schedule
                  </p>
                  <div className="space-y-1.5">
                    {(c.posting_schedule || []).map((s, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-lg"
                      >
                        <span className="font-semibold text-slate-800">{s.day}</span>
                        <span className="text-slate-500">{s.time}</span>
                        <span className="text-indigo-700 font-medium">{s.format}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200/80">
                  <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> Estimated Budget Allocation
                  </p>
                  <div className="space-y-1.5">
                    {(c.budget_allocation || []).map((b, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-lg"
                      >
                        <span className="font-medium text-slate-800">{b.channel}</span>
                        <span className="font-bold text-slate-900">
                          {b.percentage}% (₹{Number(b.amount).toLocaleString()})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create AI Campaign Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Plan New AI Campaign"
        subtitle="AI will generate your strategy, audience, content ideas, schedule, budget split & KPIs."
      >
        <form onSubmit={handleGenerateCampaign} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Campaign Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Diwali Gift Hamper Pre-Booking"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Product / Service *</label>
              <input
                type="text"
                required
                list="product-suggestions"
                value={form.product_name}
                onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                placeholder="Select or type product"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
              />
              <datalist id="product-suggestions">
                {products.map((p) => (
                  <option key={p.id} value={p.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Marketing Platform</label>
              <select
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-white"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Marketing Objective</label>
            <select
              value={form.objective}
              onChange={(e) => setForm({ ...form, objective: e.target.value })}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-white"
            >
              {OBJECTIVES.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Target Audience</label>
            <input
              type="text"
              value={form.target_audience}
              onChange={(e) => setForm({ ...form, target_audience: e.target.value })}
              placeholder="e.g. Local families and office teams"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Budget (₹) *</label>
              <input
                type="number"
                required
                min="0"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Duration (Days) *</label>
              <input
                type="number"
                required
                min="1"
                max="365"
                value={form.duration_days}
                onChange={(e) => setForm({ ...form, duration_days: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={generating}
              className="px-5 py-2.5 rounded-xl brand-gradient text-white text-sm font-semibold flex items-center gap-2"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Generate & Save Plan
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit & Track Campaign Modal */}
      <Modal
        open={Boolean(editModal)}
        onClose={() => setEditModal(null)}
        title="Edit Campaign & Log Performance"
      >
        {editModal && (
          <form onSubmit={handleUpdateCampaign} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Campaign Name</label>
                <input
                  type="text"
                  required
                  value={editModal.name}
                  onChange={(e) => setEditModal({ ...editModal, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={editModal.status}
                  onChange={(e) => setEditModal({ ...editModal, status: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Paused">Paused</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reach</label>
                <input
                  type="number"
                  min="0"
                  value={editModal.reach}
                  onChange={(e) => setEditModal({ ...editModal, reach: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Engagements</label>
                <input
                  type="number"
                  min="0"
                  value={editModal.engagements}
                  onChange={(e) => setEditModal({ ...editModal, engagements: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Conversions</label>
                <input
                  type="number"
                  min="0"
                  value={editModal.conversions}
                  onChange={(e) => setEditModal({ ...editModal, conversions: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Spend (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={editModal.spend}
                  onChange={(e) => setEditModal({ ...editModal, spend: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Strategy Notes</label>
              <textarea
                rows={3}
                value={editModal.strategy}
                onChange={(e) => setEditModal({ ...editModal, strategy: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-5 py-2 rounded-xl brand-gradient text-white text-sm font-semibold flex items-center gap-2"
              >
                {savingEdit && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Updates
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
