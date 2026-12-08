import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Lightbulb,
  RefreshCw,
  CheckCircle2,
  Calendar,
  Swords,
  Plus,
  Trash2,
  Sparkles,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';

export default function RecommendationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'recommendations';
  const [tab, setTab] = useState(initialTab);
  const { addToast } = useAuth();
  const navigate = useNavigate();

  const [recs, setRecs] = useState([]);
  const [festivals, setFestivals] = useState([]);
  const [competitors, setCompetitors] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshingRecs, setRefreshingRecs] = useState(false);

  const [compForm, setCompForm] = useState({
    name: '',
    price_tier: 'Mid-Range',
    active_platforms: '',
    key_offers: '',
    positioning: '',
    notes: '',
  });
  const [addingComp, setAddingComp] = useState(false);

  const loadAll = async () => {
    try {
      const [rRes, fRes, cRes] = await Promise.all([
        apiRequest('/api/recommendations'),
        apiRequest('/api/festivals'),
        apiRequest('/api/competitors'),
      ]);
      setRecs(rRes.recommendations || []);
      setFestivals(fRes.festivals || []);
      setCompetitors(cRes.competitors || []);
      setComparison(cRes.comparison || null);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && ['recommendations', 'festivals', 'competitors'].includes(t)) {
      setTab(t);
    }
  }, [searchParams]);

  const switchTab = (next) => {
    setTab(next);
    setSearchParams(next === 'recommendations' ? {} : { tab: next });
  };

  const handleRefreshRecommendations = async () => {
    setRefreshingRecs(true);
    try {
      const res = await apiRequest('/api/recommendations/generate', { method: 'POST' });
      setRecs(res.recommendations || []);
      addToast('AI recommendations updated from latest campaign data.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setRefreshingRecs(false);
    }
  };

  const handleToggleRec = async (rec) => {
    const nextStatus = rec.status === 'Applied' ? 'Open' : 'Applied';
    try {
      const res = await apiRequest(`/api/recommendations/${rec.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });
      setRecs((prev) => prev.map((r) => (r.id === rec.id ? res.recommendation : r)));
      addToast(`Marked as ${nextStatus}.`, 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleAddCompetitor = async (e) => {
    e.preventDefault();
    setAddingComp(true);
    try {
      await apiRequest('/api/competitors', {
        method: 'POST',
        body: JSON.stringify(compForm),
      });
      setCompForm({
        name: '',
        price_tier: 'Mid-Range',
        active_platforms: '',
        key_offers: '',
        positioning: '',
        notes: '',
      });
      const cRes = await apiRequest('/api/competitors');
      setCompetitors(cRes.competitors || []);
      setComparison(cRes.comparison || null);
      addToast('Competitor added & comparison updated.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setAddingComp(false);
    }
  };

  const handleDeleteCompetitor = async (id) => {
    try {
      await apiRequest(`/api/competitors/${id}`, { method: 'DELETE' });
      const cRes = await apiRequest('/api/competitors');
      setCompetitors(cRes.competitors || []);
      setComparison(cRes.comparison || null);
      addToast('Competitor removed.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const hasPreliminary = recs.some((r) => r.is_preliminary);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Growth Intelligence</h1>
          <p className="text-sm text-slate-500 mt-1">
            Actionable AI recommendations, Indian festival marketing calendar, and competitor comparison.
          </p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
        {[
          { id: 'recommendations', label: 'AI Recommendations', icon: Lightbulb },
          { id: 'festivals', label: 'Festival Calendar', icon: Calendar },
          { id: 'competitors', label: 'Competitor Analysis', icon: Swords },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => switchTab(item.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all ${
                active
                  ? 'brand-gradient text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" /> {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: AI RECOMMENDATIONS */}
      {tab === 'recommendations' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Generated from your stored campaigns, platform metrics, products, and business profile.
            </p>
            <button
              onClick={handleRefreshRecommendations}
              disabled={refreshingRecs}
              className="px-4 py-2 rounded-xl brand-gradient text-white text-xs font-semibold shadow-glow hover:opacity-95 flex items-center gap-1.5"
            >
              {refreshingRecs ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              Re-Analyze Performance
            </button>
          </div>

          {hasPreliminary && (
            <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Preliminary Recommendations:</strong> Your account currently has limited
                campaign performance history, so these recommendations serve as starter guidance until
                more campaign metrics are logged.
              </span>
            </div>
          )}

          {loading ? (
            <div className="h-48 rounded-2xl bg-slate-200 animate-pulse" />
          ) : recs.length === 0 ? (
            <EmptyState
              icon={Lightbulb}
              title="No AI recommendations yet"
              description="Click Re-Analyze Performance to inspect your campaigns and generate tailored growth steps."
              actionLabel="Generate AI Recommendations"
              onAction={handleRefreshRecommendations}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {recs.map((r) => (
                <div
                  key={r.id}
                  className={`rounded-2xl p-6 border shadow-soft flex flex-col justify-between gap-4 transition-all ${
                    r.status === 'Applied'
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-white border-slate-200/80'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="indigo">{r.category}</Badge>
                        <Badge
                          variant={
                            r.priority === 'High'
                              ? 'rose'
                              : r.priority === 'Medium'
                              ? 'amber'
                              : 'slate'
                          }
                        >
                          {r.priority} Priority
                        </Badge>
                        {r.is_preliminary ? <Badge variant="amber">Preliminary</Badge> : null}
                      </div>
                      <button
                        onClick={() => handleToggleRec(r)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                          r.status === 'Applied'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {r.status === 'Applied' ? 'Applied' : 'Mark Applied'}
                      </button>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase text-rose-600">
                        Problem Identified
                      </p>
                      <p className="text-sm text-slate-800 mt-0.5">{r.problem_identified}</p>
                    </div>

                    <div className="p-3 rounded-xl glass-ai border border-indigo-100">
                      <p className="text-[11px] font-bold uppercase text-indigo-700">
                        Recommended Action
                      </p>
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {r.recommended_action}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-50">
                        <p className="font-bold text-slate-500 uppercase text-[10px]">Reason</p>
                        <p className="text-slate-700 mt-0.5">{r.reason}</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-50/60">
                        <p className="font-bold text-emerald-700 uppercase text-[10px]">
                          Expected Benefit
                        </p>
                        <p className="text-emerald-900 mt-0.5">{r.expected_benefit}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FESTIVAL MARKETING CALENDAR */}
      {tab === 'festivals' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {festivals.map((f) => (
            <div
              key={f.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="violet">{f.date_label}</Badge>
                  <span className="text-[11px] font-medium text-slate-400">{f.category}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-3">{f.name}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{f.marketing_angle}</p>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() =>
                    navigate(`/content-studio?festival=${encodeURIComponent(f.name)}`)
                  }
                  className="flex-1 py-2 rounded-xl brand-gradient text-white text-xs font-semibold flex items-center justify-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Festival Caption
                </button>
                <button
                  onClick={() => navigate('/campaigns')}
                  className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Plan Campaign
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: COMPETITOR ANALYSIS (USER-ENTERED ONLY) */}
      {tab === 'competitors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddCompetitor}
            className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-soft space-y-3.5 self-start"
          >
            <h2 className="text-base font-bold text-slate-900">Add Competitor Manually</h2>
            <p className="text-xs text-slate-500">
              Enter observed details about local competitors. MarketMate AI compares strictly against
              your entries and never fabricates competitor metrics.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Competitor Name *
              </label>
              <input
                type="text"
                required
                value={compForm.name}
                onChange={(e) => setCompForm({ ...compForm, name: e.target.value })}
                placeholder="e.g. Local Bean Cafe"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Price Tier</label>
              <select
                value={compForm.price_tier}
                onChange={(e) => setCompForm({ ...compForm, price_tier: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
              >
                <option value="Budget">Budget</option>
                <option value="Mid-Range">Mid-Range</option>
                <option value="Premium">Premium</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Active Platforms
              </label>
              <input
                type="text"
                value={compForm.active_platforms}
                onChange={(e) => setCompForm({ ...compForm, active_platforms: e.target.value })}
                placeholder="e.g. Instagram, Google Maps"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Observed Offers
              </label>
              <input
                type="text"
                value={compForm.key_offers}
                onChange={(e) => setCompForm({ ...compForm, key_offers: e.target.value })}
                placeholder="e.g. Happy hour 20% off"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Positioning</label>
              <textarea
                rows={2}
                value={compForm.positioning}
                onChange={(e) => setCompForm({ ...compForm, positioning: e.target.value })}
                placeholder="How do they position themselves?"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>

            <button
              type="submit"
              disabled={addingComp}
              className="w-full py-2.5 rounded-xl brand-gradient text-white text-sm font-semibold flex items-center justify-center gap-1.5"
            >
              {addingComp ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Add Competitor
            </button>
          </form>

          <div className="lg:col-span-8 space-y-5">
            {comparison && (
              <div className="glass-ai rounded-2xl p-6 border border-indigo-200 shadow-soft space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">
                    AI Positioning Comparison
                  </h3>
                  <Badge variant="indigo">User-Entered Data Only</Badge>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{comparison.summary}</p>
                {comparison.strengths?.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="bg-white/90 p-4 rounded-xl border border-emerald-100">
                      <p className="font-bold text-emerald-700 uppercase mb-2">Your Advantages</p>
                      <ul className="space-y-1.5 text-slate-700">
                        {comparison.strengths.map((s, i) => (
                          <li key={i}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-white/90 p-4 rounded-xl border border-indigo-100">
                      <p className="font-bold text-indigo-700 uppercase mb-2">Action Plan</p>
                      <ul className="space-y-1.5 text-slate-700">
                        {(comparison.action_plan || []).map((a, i) => (
                          <li key={i}>• {a}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {competitors.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-base font-bold text-slate-900">{c.name}</h4>
                      <Badge variant="slate" className="mt-1">
                        {c.price_tier}
                      </Badge>
                    </div>
                    <button
                      onClick={() => handleDeleteCompetitor(c.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600">{c.positioning}</p>
                  <p className="text-xs text-slate-500">
                    <strong>Offers:</strong> {c.key_offers || 'Not specified'}
                  </p>
                  <p className="text-xs text-slate-500">
                    <strong>Platforms:</strong> {c.active_platforms || 'Not specified'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
