import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Download,
  Calendar,
  Lightbulb,
  Info,
  CheckCircle2,
  SlidersHorizontal,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/common/Badge';
import MarketingFunnelCard from '../components/dashboard/MarketingFunnelCard';
import DotMatrixCard from '../components/dashboard/DotMatrixCard';
import { downloadMarketingPdfReport } from '../utils/pdfReport';

const CHANNEL_COLORS = [
  { bar: 'bg-emerald-500', dot: 'bg-emerald-500' },
  { bar: 'bg-sky-500', dot: 'bg-sky-500' },
  { bar: 'bg-amber-500', dot: 'bg-amber-500' },
  { bar: 'bg-indigo-500', dot: 'bg-indigo-500' },
];

function SteppedTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-xl bg-[#14151A] text-white px-3 py-2 shadow-lg text-xs">
      <p className="text-slate-300 font-medium">{label}</p>
      <p className="font-bold text-pink-300 mt-0.5 tabular-nums">
        {item.value}% Engagement Rate
      </p>
    </div>
  );
}

export default function OverviewPage() {
  const { business, user, addToast } = useAuth();
  const navigate = useNavigate();
  const { openAssistant } = useOutletContext() || {};

  const [days, setDays] = useState('30');
  const [platform, setPlatform] = useState('All');

  const [score, setScore] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recs, setRecs] = useState([]);
  const [festivals, setFestivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ days, platform }).toString();
      const [sc, an, rc, fs] = await Promise.all([
        apiRequest('/api/score'),
        apiRequest(`/api/analytics?${qs}`),
        apiRequest('/api/recommendations'),
        apiRequest('/api/festivals'),
      ]);
      setScore(sc);
      setAnalytics(an);
      setRecs((rc.recommendations || []).slice(0, 3));
      setFestivals((fs.festivals || []).slice(0, 4));
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [days, platform, addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDownloadReport = async () => {
    setDownloadingPdf(true);
    try {
      const report = await apiRequest('/api/report/summary');
      downloadMarketingPdfReport(report);
      addToast('Marketing PDF report downloaded.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-14 rounded-2xl bg-slate-200/80" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 h-96 rounded-[22px] bg-slate-200/80" />
          <div className="lg:col-span-4 h-96 rounded-[22px] bg-slate-200/80" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 h-64 rounded-[22px] bg-slate-200/80" />
          <div className="lg:col-span-4 h-64 rounded-[22px] bg-slate-200/80" />
          <div className="lg:col-span-4 h-64 rounded-[22px] bg-slate-200/80" />
        </div>
      </div>
    );
  }

  const kpis = analytics?.kpis || {};
  const isSim = analytics?.is_simulated_data;
  const dailyTrend = analytics?.daily_trend || [];
  const platforms = analytics?.platform_breakdown || [];

  const totalRevenue = Number(kpis.total_revenue_attributed ?? 0);
  const totalSpend = Number(kpis.total_spend ?? 0);
  const totalReach = Number(kpis.total_reach ?? 0);
  const totalEngagements = Number(
    kpis.total_engagements ?? dailyTrend.reduce((acc, d) => acc + Number(d.engagements || 0), 0)
  );
  const totalConversions = Number(kpis.estimated_conversions ?? 0);

  const roiPct =
    totalSpend > 0 && totalRevenue > 0
      ? Math.round(((totalRevenue - totalSpend) / totalSpend) * 100)
      : null;

  const maxPlatformReach = Math.max(1, ...platforms.map((p) => Number(p.reach || 0)));

  // Engagement rate stepped series for pink chart
  const engagementSeries = dailyTrend.slice(-14).map((d) => {
    const r = Number(d.reach || 0);
    const e = Number(d.engagements || 0);
    const rate = r > 0 ? Number(((e / r) * 100).toFixed(1)) : 0;
    return {
      label: d.label,
      rate,
    };
  });
  const peakEngRate = engagementSeries.reduce((m, d) => Math.max(m, d.rate), 0);

  // Dot matrix datasets
  const engagementDots = dailyTrend.map((d) => ({
    label: d.label,
    value: Number(d.engagements || 0),
  }));
  const conversionDots = dailyTrend.map((d) => ({
    label: d.label,
    value: Number(d.conversions || 0),
  }));

  const avgEngPerDay =
    dailyTrend.length > 0 ? Math.round(totalEngagements / dailyTrend.length) : 0;
  const convRatePct =
    totalReach > 0 ? ((totalConversions / totalReach) * 100).toFixed(2) : '0.00';

  const topRec = recs[0];

  return (
    <div className="space-y-5">
      {/* Zentra-style Clean Header & Inline Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl sm:text-[32px] font-bold text-slate-900 tracking-tight">
            Overview
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/90 text-xs font-semibold text-slate-700 shadow-sm">
              {business?.business_name}
              <span className="text-slate-300">•</span>
              <span className="text-slate-500 font-medium">{business?.category}</span>
            </span>
            {user?.is_demo ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                Demo Mode
              </span>
            ) : null}
          </div>
        </div>

        {/* Inline Pill Filters & Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={days}
              onChange={(e) => setDays(e.target.value)}
              aria-label="Date window"
              className="text-xs font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer pr-1"
            >
              <option value="7">Last 7 Days</option>
              <option value="14">Last 14 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
            </select>
          </div>

          <span className="text-xs text-slate-400 hidden sm:inline">on</span>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-sm">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              aria-label="Platform filter"
              className="text-xs font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer pr-1"
            >
              <option value="All">All Platforms</option>
              <option value="Instagram">Instagram</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="Facebook">Facebook</option>
              <option value="LinkedIn">LinkedIn</option>
            </select>
          </div>

          <button
            onClick={() => navigate('/content-studio')}
            className="px-3.5 py-1.5 rounded-full bg-[#14151A] hover:bg-slate-800 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Create Post
          </button>

          <button
            onClick={handleDownloadReport}
            disabled={downloadingPdf}
            className="px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-700 text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {downloadingPdf ? 'Preparing...' : 'PDF Report'}
          </button>
        </div>
      </div>

      {/* Simulated Data Notice */}
      {isSim && (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-amber-50/90 border border-amber-200/80 text-xs text-amber-950">
          <Info className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Demo Mode:</strong> Sample campaign metrics are shown so you can explore the
            full analytics experience. Log your real numbers anytime under{' '}
            <button
              onClick={() => navigate('/analytics')}
              className="underline font-semibold hover:text-amber-800"
            >
              Analytics
            </button>
            .
          </span>
        </div>
      )}

      {/* BENTO ROW 1: 8-col Marketing Funnel + 4-col Revenue & Channel Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <MarketingFunnelCard
            kpis={{ ...kpis, total_engagements: totalEngagements }}
            onAskAI={(promptText) => openAssistant?.(promptText)}
          />
        </div>

        {/* Gross Volume / Attributed Revenue & Channel Mix */}
        <div className="lg:col-span-4 zentra-card p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900">
                {totalRevenue > 0 ? 'Attributed Revenue' : 'Campaign Impact'}
              </h2>
              <button
                onClick={() => navigate('/analytics')}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-0.5"
              >
                Details <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <span className="font-display text-3xl sm:text-[34px] font-bold text-slate-900 tracking-tight tabular-nums">
                {totalRevenue > 0
                  ? `₹${totalRevenue.toLocaleString()}`
                  : totalReach.toLocaleString()}
              </span>
              {roiPct !== null ? (
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border tabular-nums ${
                    roiPct >= 0
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {roiPct >= 0 ? `+${roiPct}%` : `${roiPct}%`} ROI
                </span>
              ) : (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 tabular-nums">
                  {kpis.engagement_rate ?? 0}% Eng.
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              ₹{totalSpend.toLocaleString()} ad spend across {kpis.active_campaigns ?? 0} active
              campaigns
            </p>

            {/* Channel Progress Breakdown */}
            <div className="mt-6 space-y-4">
              {platforms.length > 0 ? (
                platforms.slice(0, 4).map((plat, idx) => {
                  const pct = Math.max(
                    8,
                    Math.round((Number(plat.reach || 0) / maxPlatformReach) * 100)
                  );
                  const style = CHANNEL_COLORS[idx % CHANNEL_COLORS.length];
                  return (
                    <div key={plat.platform}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-slate-700">{plat.platform}</span>
                        <span className="font-bold text-slate-900 tabular-nums">
                          {Number(plat.reach || 0).toLocaleString()}{' '}
                          <span className="text-slate-400 font-medium">reach</span>
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${style.bar} transition-all duration-500`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-6 text-center text-xs text-slate-400">
                  No platform channel data yet.
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Total Audience Reach</span>
            <span className="font-bold text-slate-900 tabular-nums">
              {totalReach.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* BENTO ROW 2: 4-col Stepped Retention/Engagement + 4-col Stacked Dot-Matrix + 4-col Gradient AI Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Stepped Engagement Rate Chart (Pink signature card) */}
        <div className="lg:col-span-4 zentra-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Engagement Pulse
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Daily engagement rate trajectory</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-pink-50 text-pink-700 border border-pink-200 tabular-nums">
              Peak: {peakEngRate}%
            </span>
          </div>

          <div className="h-44 mt-1">
            {engagementSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={engagementSeries}
                  margin={{ top: 10, right: 6, left: -24, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="pinkStepGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EC4899" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#EC4899" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: '#94A3B8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#94A3B8' }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip content={<SteppedTooltip />} />
                  <Area
                    type="stepAfter"
                    dataKey="rate"
                    stroke="#EC4899"
                    strokeWidth={2}
                    fill="url(#pinkStepGrad)"
                    dot={false}
                    activeDot={{ r: 4, fill: '#EC4899', stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Log daily metrics to view engagement pulse.
              </div>
            )}
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Overall Engagement Rate</span>
            <span className="font-bold text-slate-900 tabular-nums">
              {kpis.engagement_rate ?? 0}%
            </span>
          </div>
        </div>

        {/* Stacked Dot-Matrix Micro-Cards */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <DotMatrixCard
            title="Engagements"
            value={totalEngagements.toLocaleString()}
            subValueLabel="Daily Avg"
            subValue={`${avgEngPerDay.toLocaleString()}/day`}
            data={engagementDots}
            color="emerald"
          />
          <DotMatrixCard
            title="Conversions"
            value={totalConversions.toLocaleString()}
            subValueLabel="Conv. Yield"
            subValue={`${convRatePct}%`}
            data={conversionDots}
            color="blue"
          />
        </div>

        {/* Flagship Gradient AI Insights Card */}
        <div className="lg:col-span-4 rounded-[22px] zentra-insight-gradient p-6 text-white shadow-lg flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-xs font-semibold text-white">
              <Sparkles className="w-3.5 h-3.5" /> AI Insights
            </span>

            <div className="mt-5 flex items-baseline gap-2.5">
              <span className="font-display text-5xl font-extrabold tracking-tight tabular-nums">
                {score?.total_score ?? 0}%
              </span>
              <span className="text-sm font-semibold text-white/90 bg-white/15 px-2.5 py-0.5 rounded-full">
                {score?.grade || 'Score'}
              </span>
            </div>

            <p className="text-sm font-semibold text-white mt-3 leading-snug">
              {topRec
                ? topRec.recommended_action
                : 'Your AI Marketing Health Index measures readiness across profile, content, campaigns, and offers.'}
            </p>
            <p className="text-xs text-white/85 mt-1.5 leading-relaxed">
              {topRec ? topRec.expected_benefit : score?.methodology}
            </p>
          </div>

          <div className="relative z-10 mt-6 pt-3 border-t border-white/25 flex items-center justify-between gap-2">
            <button
              onClick={() => navigate('/recommendations')}
              className="text-xs font-bold text-white hover:underline flex items-center gap-1"
            >
              View Full Action Plan <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => openAssistant?.()}
              className="px-3 py-1.5 rounded-full bg-white text-slate-900 text-xs font-bold shadow-sm hover:bg-slate-100 transition-colors"
            >
              Ask AI
            </button>
          </div>
        </div>
      </div>

      {/* Marketing Health Pillars (Clear 4-step breakdown) */}
      <div className="zentra-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Business Growth Score Breakdown
            </h2>
            <p className="text-xs text-slate-500">{score?.methodology}</p>
          </div>
          <Badge variant={score?.total_score >= 70 ? 'emerald' : 'blue'}>
            Total: {score?.total_score ?? 0} / 100
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {(score?.breakdown || []).map((b) => {
            const pct = Math.round((b.score / b.max_score) * 100);
            return (
              <div
                key={b.pillar}
                className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>{b.pillar}</span>
                    <span className="text-blue-700 tabular-nums">
                      {b.score}/{b.max_score}
                    </span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 to-sky-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-2.5 leading-relaxed">{b.tip}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Actionable Grid: Priority Recommendations + Festival Marketing Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Priority AI Recommendations */}
        <div className="zentra-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Recommended Next Steps
                </h2>
                <p className="text-xs text-slate-500">Simple actions to grow faster</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/recommendations')}
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recs.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-blue-700">{r.category}</span>
                  <Badge
                    variant={
                      r.priority === 'High' ? 'rose' : r.priority === 'Medium' ? 'amber' : 'slate'
                    }
                  >
                    {r.priority} Priority
                  </Badge>
                </div>
                <p className="text-sm font-semibold text-slate-900 mt-1.5">
                  {r.recommended_action}
                </p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{r.expected_benefit}</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Festival Marketing Calendar */}
        <div className="zentra-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Upcoming Seasonal Moments
                </h2>
                <p className="text-xs text-slate-500">Plan festival promotions in 1 click</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/recommendations?tab=festivals')}
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              Full Calendar <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {festivals.map((f) => (
              <div
                key={f.id}
                className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex items-center justify-between gap-3 hover:border-slate-300 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 truncate">{f.name}</span>
                    <Badge variant="blue">{f.date_label}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 truncate">{f.marketing_angle}</p>
                </div>
                <button
                  onClick={() => navigate(`/content-studio?festival=${encodeURIComponent(f.name)}`)}
                  className="px-3 py-1.5 rounded-full bg-[#14151A] hover:bg-slate-800 text-white text-xs font-semibold shrink-0 transition-colors"
                >
                  Create Post
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
