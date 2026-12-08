import React, { useState, useEffect } from 'react';
import { Users, Sparkles, RefreshCw, Info, Loader2 } from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';

const COLORS = ['#6366f1', '#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899'];

export default function CustomerInsightsPage() {
  const { addToast } = useAuth();
  const [segments, setSegments] = useState([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);

  const loadSegments = async () => {
    try {
      const res = await apiRequest('/api/insights/segments');
      setSegments(res.segments || []);
      setDisclaimer(res.disclaimer || '');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSegments();
  }, []);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await apiRequest('/api/insights/segments/generate', {
        method: 'POST',
      });
      setSegments(res.segments || []);
      setDisclaimer(res.disclaimer || '');
      addToast('AI-estimated customer segments generated.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customer Insights & Segmentation</h1>
          <p className="text-sm text-slate-500 mt-1">
            Understand target customer personas, preferred platforms, and buying habits.
          </p>
        </div>
        <button
          onClick={handleRegenerate}
          disabled={regenerating}
          className="px-4 py-2.5 rounded-xl brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95 flex items-center gap-2 self-start disabled:opacity-60"
        >
          {regenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {segments.length ? 'Refresh AI Segments' : 'Generate AI Segments'}
        </button>
      </div>

      {/* Mandatory Clear AI-Estimate Label */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">AI-Estimated Customer Archetypes (Not Verified Customer Data)</p>
          <p className="text-indigo-800 mt-0.5">
            {disclaimer ||
              'All audience segments, percentages, and buying behaviours shown here are AI-generated planning estimates inferred from your business profile and product catalog — not verified customer identities or actual CRM records.'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
      ) : segments.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customer segments generated yet"
          description="Click Generate AI Segments to let MarketMate AI estimate your top customer groups and tailored strategies."
          actionLabel="Generate AI Segments"
          onAction={handleRegenerate}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Distribution Chart */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-soft">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-bold text-slate-900">Estimated Segment Mix</h2>
              <Badge variant="violet">AI Estimate</Badge>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segments}
                    dataKey="share_percentage"
                    nameKey="segment_name"
                    cx="50%"
                    cy="48%"
                    innerRadius={58}
                    outerRadius={96}
                    paddingAngle={3}
                  >
                    {segments.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => `${val}% (AI Estimate)`} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Segment Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            {segments.map((seg, idx) => (
              <div
                key={seg.id || seg.segment_name}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                    <h3 className="text-base font-bold text-slate-900">{seg.segment_name}</h3>
                    <Badge variant="indigo">Est. {seg.share_percentage}%</Badge>
                    <Badge variant="amber">AI Estimate</Badge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(seg.preferred_platforms || []).map((plat) => (
                      <span
                        key={plat}
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                      >
                        {plat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="font-bold text-slate-500 uppercase text-[10px] mb-1">
                      Interests
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {(seg.interests || []).map((i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700"
                        >
                          {i}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="font-bold text-slate-500 uppercase text-[10px] mb-1">
                      Buying Behaviour
                    </p>
                    <p className="text-slate-700 leading-relaxed">{seg.buying_behaviour}</p>
                  </div>
                </div>

                <div className="mt-3 p-3 rounded-xl glass-ai border border-indigo-100 text-xs">
                  <span className="font-bold text-indigo-700 inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> Suggested Strategy:
                  </span>{' '}
                  <span className="text-slate-800">{seg.suggested_strategy}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
