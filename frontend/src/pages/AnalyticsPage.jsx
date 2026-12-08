import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  Megaphone,
  Sparkles,
  Users,
  TrendingUp,
  MousePointerClick,
  Download,
  FileSpreadsheet,
  Plus,
  Info,
  Loader2,
  Calendar,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/common/StatCard';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import { downloadMarketingPdfReport } from '../utils/pdfReport';

const PIE_COLORS = ['#2563EB', '#22C55E', '#EC4899', '#F59E0B', '#0EA5E9', '#64748B'];

const TOOLTIP_STYLE = {
  backgroundColor: '#14151A',
  border: '1px solid #27272A',
  borderRadius: '12px',
  color: '#F8FAFC',
  fontSize: '12px',
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.25)',
};

export default function AnalyticsPage() {
  const { addToast } = useAuth();
  const [days, setDays] = useState('30');
  const [platform, setPlatform] = useState('All');
  const [campaignId, setCampaignId] = useState('All');

  const [data, setData] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logOpen, setLogOpen] = useState(false);
  const [logging, setLogging] = useState(false);
  const [metricForm, setMetricForm] = useState({
    campaign_id: '',
    platform: 'Instagram',
    metric_date: new Date().toISOString().slice(0, 10),
    reach: 500,
    engagements: 45,
    conversions: 6,
    spend: 150,
  });

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ days, platform, campaign_id: campaignId }).toString();
      const [anRes, campRes] = await Promise.all([
        apiRequest(`/api/analytics?${qs}`),
        apiRequest('/api/campaigns'),
      ]);
      setData(anRes);
      setCampaigns(campRes.campaigns || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [days, platform, campaignId, addToast]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handleExportCsv = async () => {
    try {
      const qs = new URLSearchParams({ days, platform, campaign_id: campaignId }).toString();
      const blob = await apiRequest(`/api/analytics/export?${qs}`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'marketmate-analytics-report.csv';
      a.click();
      URL.revokeObjectURL(url);
      addToast('CSV analytics report downloaded.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleExportPdf = async () => {
    try {
      const report = await apiRequest('/api/report/summary');
      downloadMarketingPdfReport(report);
      addToast('Executive PDF report downloaded.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleLogMetric = async (e) => {
    e.preventDefault();
    setLogging(true);
    try {
      await apiRequest('/api/analytics/log', {
        method: 'POST',
        body: JSON.stringify(metricForm),
      });
      setLogOpen(false);
      addToast('Campaign performance metric recorded.');
      fetchAnalytics();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLogging(false);
    }
  };

  const kpis = data?.kpis || {};
  const isSim = data?.is_simulated_data;
  const segments = data?.segment_distribution || [];

  return (
    <div className="space-y-5">
      {/* Header & Pill Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-[32px] font-bold text-slate-900 tracking-tight">
              Analytics
            </h1>
            {isSim && <Badge variant="amber">Simulated Demo Data</Badge>}
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Clear breakdown of campaign reach, channel engagement, and customer conversions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setLogOpen(true)}
            className="px-3.5 py-2 rounded-full bg-white border border-slate-200/90 text-slate-800 hover:bg-slate-50 text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Log Metrics
          </button>
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-full bg-white border border-slate-200/90 text-slate-800 hover:bg-slate-50 text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Export CSV
          </button>
          <button
            onClick={handleExportPdf}
            className="px-4 py-2 rounded-full bg-[#14151A] hover:bg-slate-800 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-amber-300" /> Download PDF
          </button>
        </div>
      </div>

      {/* Clean Pill Filter Bar */}
      <div className="zentra-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            <Calendar className="w-3.5 h-3.5" /> Date Window
          </label>
          <select
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="w-full px-3 py-2 text-sm font-medium text-slate-800 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="7">Last 7 Days</option>
            <option value="14">Last 14 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
        </div>
        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Platform Filter
          </label>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="w-full px-3 py-2 text-sm font-medium text-slate-800 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="All">All Platforms</option>
            <option value="Instagram">Instagram</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Facebook">Facebook</option>
            <option value="LinkedIn">LinkedIn</option>
          </select>
        </div>
        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            <Megaphone className="w-3.5 h-3.5" /> Campaign Filter
          </label>
          <select
            value={campaignId}
            onChange={(e) => setCampaignId(e.target.value)}
            className="w-full px-3 py-2 text-sm font-medium text-slate-800 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="All">All Campaigns</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isSim && (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-amber-50/90 border border-amber-200/80 text-xs text-amber-950">
          <Info className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            Sample demo analytics are clearly marked as simulated. Log your own campaign numbers via{' '}
            <strong>Log Metrics</strong> to see real user-entered performance.
          </span>
        </div>
      )}

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Campaigns" value={kpis.total_campaigns ?? 0} icon={Megaphone} accent="blue" />
        <StatCard title="Active Campaigns" value={kpis.active_campaigns ?? 0} icon={BarChart3} accent="emerald" />
        <StatCard
          title="Content Generated"
          value={kpis.total_content_generated ?? 0}
          icon={Sparkles}
          accent="violet"
        />
        <StatCard
          title="Total Reach"
          value={Number(kpis.total_reach ?? 0).toLocaleString()}
          icon={Users}
          accent="blue"
        />
        <StatCard
          title="Engagement Rate"
          value={`${kpis.engagement_rate ?? 0}%`}
          icon={TrendingUp}
          accent="amber"
        />
        <StatCard
          title="Est. Conversions"
          value={Number(kpis.estimated_conversions ?? 0).toLocaleString()}
          icon={MousePointerClick}
          accent="rose"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-72 rounded-[22px] bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* 1. Weekly Campaign Performance */}
          <div className="zentra-card p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Weekly Campaign Performance
            </h2>
            <p className="text-xs text-slate-500 mb-4">Weekly reach and engagement volume</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.weekly_performance || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="reach" name="Reach" fill="#2563EB" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="engagements" name="Engagements" fill="#22C55E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 2. Engagement & Conversion Trends */}
          <div className="zentra-card p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Engagement & Conversion Trends
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              {data?.monthly_trends?.length > 1
                ? 'Monthly trend trajectory'
                : 'Daily engagement & conversion progression'}
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={
                    (data?.monthly_trends || []).length > 1
                      ? data.monthly_trends
                      : data?.daily_trend || []
                  }
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis
                    dataKey={(data?.monthly_trends || []).length > 1 ? 'month' : 'label'}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="engagements"
                    name="Engagements"
                    stroke="#EC4899"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#EC4899' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="conversions"
                    name="Conversions"
                    stroke="#22C55E"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#22C55E' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 3. Platform-wise Performance */}
          <div className="zentra-card p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Platform-wise Performance
            </h2>
            <p className="text-xs text-slate-500 mb-4">Reach and conversions across channels</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.platform_breakdown || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="platform" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="reach" name="Reach" fill="#2563EB" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="engagements" name="Engagements" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="conversions" name="Conversions" fill="#22C55E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 4. Campaign Comparison */}
          <div className="zentra-card p-6">
            <h2 className="font-display text-base font-bold text-slate-900">Campaign Comparison</h2>
            <p className="text-xs text-slate-500 mb-4">Comparing reach and engagement by campaign</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.campaign_comparison || []} layout="vertical" margin={{ left: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis
                    dataKey="short_name"
                    type="category"
                    width={110}
                    tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="reach" name="Reach" fill="#2563EB" radius={[0, 6, 6, 0]} />
                  <Bar dataKey="engagements" name="Engagements" fill="#F59E0B" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 5. Customer Segment Distribution */}
          <div className="lg:col-span-2 zentra-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Customer Segment Distribution (AI Estimates)
                </h2>
                <p className="text-xs text-slate-500">
                  Estimated audience share by segment — not verified personal customer records.
                </p>
              </div>
              <Badge variant="blue">AI Estimate</Badge>
            </div>

            {segments.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-6 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={segments}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={92}
                        innerRadius={54}
                        paddingAngle={3}
                      >
                        {segments.map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={TOOLTIP_STYLE}
                        formatter={(val) => `${val}% (AI Estimate)`}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="md:col-span-6 space-y-2.5">
                  {segments.map((seg, idx) => (
                    <div
                      key={seg.name}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                        />
                        <span className="text-xs font-semibold text-slate-800 truncate">
                          {seg.name}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-slate-900 tabular-nums">
                        {seg.value}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-56 flex items-center justify-center text-sm text-slate-400">
                Generate segments in Customer Insights to populate distribution chart.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Log Metrics Modal */}
      <Modal
        open={logOpen}
        onClose={() => setLogOpen(false)}
        title="Log Real Campaign Performance"
        subtitle="Record actual daily campaign metrics to update your SQLite database and charts."
      >
        <form onSubmit={handleLogMetric} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Campaign (Optional)
              </label>
              <select
                value={metricForm.campaign_id}
                onChange={(e) => setMetricForm({ ...metricForm, campaign_id: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
              >
                <option value="">General / Organic</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Platform</label>
              <select
                value={metricForm.platform}
                onChange={(e) => setMetricForm({ ...metricForm, platform: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
              >
                <option value="Instagram">Instagram</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Facebook">Facebook</option>
                <option value="LinkedIn">LinkedIn</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reach</label>
              <input
                type="number"
                min="0"
                value={metricForm.reach}
                onChange={(e) => setMetricForm({ ...metricForm, reach: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Engagements</label>
              <input
                type="number"
                min="0"
                value={metricForm.engagements}
                onChange={(e) => setMetricForm({ ...metricForm, engagements: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Conversions</label>
              <input
                type="number"
                min="0"
                value={metricForm.conversions}
                onChange={(e) => setMetricForm({ ...metricForm, conversions: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Spend (₹)</label>
              <input
                type="number"
                min="0"
                value={metricForm.spend}
                onChange={(e) => setMetricForm({ ...metricForm, spend: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setLogOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={logging}
              className="px-5 py-2 rounded-full bg-[#14151A] hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-2 transition-colors"
            >
              {logging && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Metric
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
