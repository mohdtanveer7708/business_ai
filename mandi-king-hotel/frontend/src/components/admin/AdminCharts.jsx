import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function MiniSparkline({ data = [], color = '#D4AF37' }) {
  if (!data.length) return null;
  const w = 86;
  const h = 28;
  const max = Math.max(1, ...data);
  const min = Math.min(...data);
  const range = Math.max(1, max - min);

  const pts = data
    .map((val, i) => {
      const x = (i / Math.max(1, data.length - 1)) * w;
      const y = h - 4 - ((val - min) / range) * (h - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <motion.polyline
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
    </svg>
  );
}

export function RevenueAreaChart({
  data = [],
  timeframe,
  setTimeframe,
  title = 'Revenue & Sales Analytics',
  onClickDetails,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const w = 640;
  const h = 225;
  const padX = 34;
  const padTop = 20;
  const padBottom = 30;
  const chartW = w - padX * 2;
  const chartH = h - padTop - padBottom;

  const maxRev = Math.max(100, ...data.map((d) => Number(d.revenue || 0)));
  const hasAnyRevenue = data.some((d) => Number(d.revenue || 0) > 0 || Number(d.orders || 0) > 0);

  const points = data.map((d, idx) => {
    const x =
      data.length > 1 ? padX + (idx / (data.length - 1)) * chartW : padX + chartW / 2;
    const y = padTop + chartH - (Number(d.revenue || 0) / maxRev) * chartH;
    return { x, y, ...d };
  });

  const linePath = points.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[i - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${padTop + chartH} L ${points[0].x} ${
          padTop + chartH
        } Z`
      : '';

  const activePt = hoveredIdx !== null ? points[hoveredIdx] : points[points.length - 1];

  return (
    <div className="luxury-glass rounded-[22px] p-5 sm:p-6 flex flex-col justify-between h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-400">
            Live Financial Trajectory
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <h2 className="font-serif text-lg sm:text-xl font-bold text-cream-50">{title}</h2>
            {onClickDetails && (
              <button
                type="button"
                onClick={onClickDetails}
                className="text-[11px] font-semibold text-gold-300 hover:underline"
              >
                Reports →
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activePt && (
            <div className="px-3 py-1.5 rounded-xl bg-black/55 border border-gold-500/25 text-xs tabular-nums">
              <span className="text-cream-200/70 mr-2">{activePt.label}:</span>
              <span className="font-bold text-gold-300">
                ₹{Number(activePt.revenue || 0).toLocaleString('en-IN')}
              </span>
              <span className="text-cream-200/45 ml-2">({activePt.orders} orders)</span>
            </div>
          )}

          {setTimeframe && (
            <div className="inline-flex rounded-xl bg-black/60 p-1 border border-gold-500/20">
              {['weekly', 'monthly'].map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                    timeframe === tf
                      ? 'gold-gradient text-obsidian shadow-sm font-bold'
                      : 'text-cream-100/60 hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="relative w-full">
        {points.length > 0 ? (
          <div className="relative">
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56 overflow-visible">
              <defs>
                <linearGradient id="mkGoldArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.4" />
                  <stop offset="70%" stopColor="#D4AF37" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="mkGoldStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#B58E24" />
                  <stop offset="50%" stopColor="#F6E09E" />
                  <stop offset="100%" stopColor="#D4AF37" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = padTop + chartH - t * chartH;
                const val = Math.round(t * maxRev);
                return (
                  <g key={t}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={w - padX}
                      y2={y}
                      stroke="rgba(212, 175, 55, 0.1)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padX - 6}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-cream-200/45 text-[9px] tabular-nums"
                    >
                      {val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                    </text>
                  </g>
                );
              })}

              <motion.path
                key={data.map((d) => `${d.label}:${d.revenue}`).join('|')}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                d={areaPath}
                fill="url(#mkGoldArea)"
              />
              <motion.path
                key={`line-${data.map((d) => `${d.label}:${d.revenue}`).join('|')}`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                d={linePath}
                fill="none"
                stroke="url(#mkGoldStroke)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />

              {points.map((pt, idx) => {
                const isSelected = hoveredIdx === idx;
                return (
                  <g
                    key={pt.label}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <line
                        x1={pt.x}
                        y1={padTop}
                        x2={pt.x}
                        y2={padTop + chartH}
                        stroke="rgba(246, 224, 158, 0.35)"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 6 : 3.5}
                      fill={isSelected ? '#F6E09E' : '#0A0806'}
                      stroke="#D4AF37"
                      strokeWidth={isSelected ? 3 : 2}
                    />
                    <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />
                    <text
                      x={pt.x}
                      y={h - 6}
                      textAnchor="middle"
                      className={`text-[10px] ${
                        isSelected ? 'fill-gold-300 font-bold' : 'fill-cream-200/50'
                      }`}
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {!hasAnyRevenue && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="px-3.5 py-1.5 rounded-full bg-black/75 border border-gold-500/25 text-[11px] text-cream-200/75">
                  Awaiting live orders in this window — use Quick Bill or storefront checkout
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="h-56 flex items-center justify-center text-xs text-cream-200/50">
            No database records for this timeframe yet.
          </div>
        )}
      </div>
    </div>
  );
}

export function OrderStatusDonut({ breakdown = [], total = 0, onSelectStatus }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = Math.max(1, total);

  let cumulative = 0;

  return (
    <div className="luxury-glass rounded-[22px] p-5 sm:p-6 flex flex-col justify-between h-full">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-400">
          Kitchen Pipeline
        </span>
        <h2 className="font-serif text-lg sm:text-xl font-bold text-cream-50 mt-0.5">
          Order Status Overview
        </h2>
      </div>

      <div className="my-5 flex items-center justify-center">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="12"
            />
            {total > 0 &&
              breakdown.map((seg) => {
                if (seg.count <= 0) return null;
                const frac = seg.count / safeTotal;
                const dash = frac * circumference;
                const offset = -cumulative * circumference;
                cumulative += frac;
                return (
                  <motion.circle
                    key={seg.status}
                    initial={{ strokeDasharray: `0 ${circumference}` }}
                    animate={{ strokeDasharray: `${dash} ${circumference}` }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke={seg.stroke}
                    strokeWidth="12"
                    strokeDashoffset={offset}
                    strokeLinecap="butt"
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-serif text-2xl font-extrabold text-cream-50 tabular-nums leading-none">
              {total}
            </span>
            <span className="text-[10px] uppercase tracking-widest text-cream-200/55 mt-1 font-semibold">
              Orders
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {breakdown.map((seg) => {
          const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
          return (
            <button
              key={seg.status}
              type="button"
              onClick={() => onSelectStatus?.(seg.status)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.05] text-xs transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.stroke }}
                />
                <span className="text-cream-100/85 font-medium truncate">{seg.status}</span>
              </div>
              <div className="flex items-center gap-2 tabular-nums shrink-0">
                <span className="font-bold text-cream-50">{seg.count}</span>
                <span className="text-[10px] text-cream-200/45 w-8 text-right">{pct}%</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SalesBarChart({ data = [], title = 'Sales Comparison', comparison }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const maxVal = Math.max(100, ...data.map((d) => Number(d.revenue || 0)));

  return (
    <div className="luxury-glass rounded-[22px] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-400">
            Period Performance
          </span>
          <h3 className="font-serif text-lg font-bold text-cream-50 mt-0.5">{title}</h3>
        </div>

        {comparison && (
          <div className="flex items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold tabular-nums border ${
                comparison.revenueDeltaPct >= 0
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
              }`}
            >
              {comparison.revenueDeltaPct >= 0 ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {comparison.revenueDeltaPct >= 0 ? '+' : ''}
              {comparison.revenueDeltaPct}% vs prior
            </span>
          </div>
        )}
      </div>

      {hoveredIdx !== null && data[hoveredIdx] && (
        <div className="mb-3 text-xs font-semibold text-gold-300 tabular-nums">
          {data[hoveredIdx].label}: ₹{Number(data[hoveredIdx].revenue || 0).toLocaleString('en-IN')} •{' '}
          {data[hoveredIdx].orders} orders
        </div>
      )}

      <div className="h-44 flex items-end gap-2 sm:gap-3 pt-2">
        {data.map((d, idx) => {
          const pct =
            Number(d.revenue || 0) > 0
              ? Math.max(10, Math.round((Number(d.revenue || 0) / maxVal) * 100))
              : 4;
          const isHover = hoveredIdx === idx;
          return (
            <div
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex-1 flex flex-col items-center gap-2 h-full justify-end cursor-pointer"
            >
              <div className="w-full flex-1 flex items-end justify-center">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${pct}%` }}
                  transition={{ duration: 0.45, delay: idx * 0.04, ease: 'easeOut' }}
                  className={`w-full max-w-[38px] rounded-t-xl transition-colors ${
                    Number(d.revenue || 0) === 0
                      ? 'bg-white/[0.06]'
                      : isHover
                      ? 'gold-gradient shadow-gold'
                      : 'bg-gradient-to-t from-amber-700/45 via-gold-500/70 to-gold-300/90'
                  }`}
                />
              </div>
              <span
                className={`text-[10px] font-medium truncate max-w-full ${
                  isHover ? 'text-gold-300' : 'text-cream-200/55'
                }`}
              >
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
