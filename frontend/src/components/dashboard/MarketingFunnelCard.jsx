import React, { useState } from 'react';
import { Sparkles, ArrowRight, Info } from 'lucide-react';

function formatCompact(num) {
  const n = Number(num || 0);
  if (n >= 100000) return `${(n / 1000).toFixed(0)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return n.toLocaleString();
}

export default function MarketingFunnelCard({ kpis = {}, onAskAI }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [promptInput, setPromptInput] = useState('');

  const impressions = Number(kpis.total_impressions ?? 0);
  const reach = Number(kpis.total_reach ?? 0);
  const engagements = Number(kpis.total_engagements ?? 0);
  const clicks = Number(kpis.total_clicks ?? 0);
  const conversions = Number(kpis.estimated_conversions ?? 0);

  // Ensure monotonic visual clarity if impressions wasn't logged separately
  const safeImpressions = impressions >= reach ? impressions : Math.round(reach * 1.25);

  const stages = [
    { key: 'impressions', label: 'Impressions', value: safeImpressions },
    { key: 'reach', label: 'Audience Reach', value: reach },
    { key: 'engagements', label: 'Engagements', value: engagements },
    { key: 'clicks', label: 'Link Clicks', value: clicks },
    { key: 'conversions', label: 'Conversions', value: conversions },
  ];

  const maxVal = Math.max(1, ...stages.map((s) => s.value));

  // Visual heights (min 10% so small stages remain clearly clickable & readable)
  const heights = stages.map((s) => {
    if (s.value <= 0) return 6;
    const ratio = s.value / maxVal;
    // Slight perceptual curve so 100% -> 100% and conversions remain visible
    return Math.max(14, Math.round(Math.pow(ratio, 0.58) * 100));
  });

  const activeIdx = hoveredIdx !== null ? hoveredIdx : 2;
  const activeStage = stages[activeIdx];
  const prevStage = activeIdx > 0 ? stages[activeIdx - 1] : null;
  const stepConv =
    prevStage && prevStage.value > 0
      ? ((activeStage.value / prevStage.value) * 100).toFixed(1)
      : '100.0';
  const stepDrop =
    prevStage && prevStage.value > 0
      ? Math.max(0, 100 - (activeStage.value / prevStage.value) * 100).toFixed(1)
      : '0.0';

  const handleSubmitPrompt = (e) => {
    e.preventDefault();
    const q = promptInput.trim();
    if (!q || !onAskAI) return;
    setPromptInput('');
    onAskAI(q);
  };

  const colW = 160;
  const svgW = colW * 5;
  const svgH = 190;
  const baseLineY = 178;
  const topPad = 18;
  const usableH = baseLineY - topPad;

  const yForPct = (pct) => baseLineY - (pct / 100) * usableH;

  return (
    <div className="zentra-card p-5 sm:p-6 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900">Marketing Funnel</h2>
          <span
            title="Tracks how many people discover your brand, engage, click, and convert."
            className="text-slate-400 hover:text-slate-600 cursor-help"
          >
            <Info className="w-4 h-4" />
          </span>
        </div>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
          5-Stage Conversion Flow
        </span>
      </div>

      {/* 5 Stage Header Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-2">
        {stages.map((stage, idx) => {
          const isSelected = hoveredIdx === idx;
          return (
            <button
              key={stage.key}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setHoveredIdx(idx)}
              className={`text-left rounded-xl px-2.5 py-2 transition-all ${
                isSelected ? 'bg-blue-50/80 ring-1 ring-blue-200' : 'hover:bg-slate-50'
              }`}
            >
              <p className="text-[11px] font-medium text-slate-500 truncate">{stage.label}</p>
              <p className="font-display text-xl sm:text-[22px] font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatCompact(stage.value)}
              </p>
            </button>
          );
        })}
      </div>

      {/* Stepped Hatched Blue Funnel SVG */}
      <div className="relative mt-1 select-none">
        {/* Floating Tooltip Pill */}
        <div className="flex justify-center sm:justify-end mb-2">
          <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-sm text-xs">
            <span className="font-bold text-slate-900 tabular-nums">
              {activeStage.value.toLocaleString()} {activeStage.label}
            </span>
            {prevStage && (
              <>
                <span className="text-slate-300">|</span>
                <span className="text-slate-600">
                  Conversion:{' '}
                  <strong className="text-blue-600 tabular-nums">{stepConv}%</strong>
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-slate-600">
                  Drop-off:{' '}
                  <strong className="text-rose-600 tabular-nums">-{stepDrop}%</strong>
                </span>
              </>
            )}
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-xl">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-44 sm:h-48"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="funnelBlueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.92" />
                <stop offset="60%" stopColor="#60A5FA" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0.15" />
              </linearGradient>
              <linearGradient id="funnelConnectorFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0.06" />
              </linearGradient>
              <pattern
                id="blueDiagonalHatch"
                width="7"
                height="7"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <line x1="0" y1="0" x2="0" y2="7" stroke="#2563EB" strokeOpacity="0.22" strokeWidth="2.5" />
              </pattern>
            </defs>

            {/* Horizontal subtle grid lines */}
            {[25, 50, 75, 100].map((tick) => {
              const y = yForPct(tick);
              return (
                <line
                  key={tick}
                  x1={0}
                  y1={y}
                  x2={svgW}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
              );
            })}

            {/* Funnel stepped columns + smooth slope connectors */}
            {stages.map((stage, idx) => {
              const hPct = heights[idx];
              const yTop = yForPct(hPct);
              const xStart = idx * colW + 8;
              const barW = colW - 32;
              const xEnd = xStart + barW;

              const nextPct = idx < stages.length - 1 ? heights[idx + 1] : null;
              const nextYTop = nextPct !== null ? yForPct(nextPct) : null;
              const nextXStart = (idx + 1) * colW + 8;
              const isActive = activeIdx === idx;

              return (
                <g
                  key={stage.key}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  {/* Vertical column divider */}
                  {idx > 0 && (
                    <line
                      x1={idx * colW}
                      y1={8}
                      x2={idx * colW}
                      y2={baseLineY}
                      stroke="#CBD5E1"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                  )}

                  {/* Connector slope to next stage */}
                  {nextYTop !== null && (
                    <polygon
                      points={`${xEnd},${yTop} ${nextXStart},${nextYTop} ${nextXStart},${baseLineY} ${xEnd},${baseLineY}`}
                      fill="url(#funnelConnectorFill)"
                    />
                  )}

                  {/* Main stage column */}
                  <rect
                    x={xStart}
                    y={yTop}
                    width={barW}
                    height={baseLineY - yTop}
                    rx="4"
                    fill="url(#funnelBlueFill)"
                    opacity={isActive ? 1 : 0.85}
                  />
                  <rect
                    x={xStart}
                    y={yTop}
                    width={barW}
                    height={baseLineY - yTop}
                    rx="4"
                    fill="url(#blueDiagonalHatch)"
                  />

                  {/* Top crisp highlight line */}
                  <line
                    x1={xStart}
                    y1={yTop}
                    x2={xEnd}
                    y2={yTop}
                    stroke={isActive ? '#1E40AF' : '#2563EB'}
                    strokeWidth={isActive ? '3' : '2'}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Interactive AI Explorer Prompt Bar (Inspired by Zentra reference) */}
      {onAskAI && (
        <div className="mt-4 pt-3.5 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              What would you like to explore next?
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onAskAI('Why did users drop off between engagements and conversions, and how can I fix it?')
                }
                className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
              >
                Why did conversions drop?
              </button>
              <button
                type="button"
                onClick={() =>
                  onAskAI('Give me 3 high-ROI ways to convert more clicks into paying customers this week.')
                }
                className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200/80 transition-colors"
              >
                Boost conversion rate
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmitPrompt} className="relative flex items-center">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Ask AI what caused the drop-off or how to grow conversions..."
              className="w-full pl-3.5 pr-10 py-2 text-xs sm:text-sm rounded-xl bg-slate-50 border border-slate-200/90 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
            />
            <button
              type="submit"
              disabled={!promptInput.trim()}
              className="absolute right-1.5 p-1.5 rounded-lg bg-[#14151A] text-white disabled:opacity-35 hover:bg-slate-800 transition-colors"
              aria-label="Ask AI"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
