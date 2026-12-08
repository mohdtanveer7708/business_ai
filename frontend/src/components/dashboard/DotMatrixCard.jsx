import React, { useState } from 'react';

export default function DotMatrixCard({
  title,
  value,
  subValueLabel,
  subValue,
  data = [],
  color = 'emerald',
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // Use last 12 buckets for crisp dot-matrix layout
  const slice = data.slice(-12);
  const maxVal = Math.max(1, ...slice.map((d) => Number(d.value || 0)));

  let peakIdx = 0;
  slice.forEach((d, idx) => {
    if (Number(d.value || 0) >= Number(slice[peakIdx]?.value || 0)) peakIdx = idx;
  });

  const peakItem = slice[peakIdx];
  const activeColor =
    color === 'blue'
      ? {
          bright: 'bg-blue-600',
          mid: 'bg-blue-400',
          soft: 'bg-blue-200',
          badge: 'bg-blue-50 text-blue-700 border-blue-200',
        }
      : {
          bright: 'bg-emerald-500',
          mid: 'bg-emerald-400',
          soft: 'bg-emerald-200',
          badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        };

  const rows = 5;

  return (
    <div className="zentra-card p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-sm font-semibold text-slate-800">{title}</span>
        {peakItem && (
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${activeColor.badge} tabular-nums`}
          >
            {hoveredIdx !== null && slice[hoveredIdx]
              ? `${slice[hoveredIdx].label}: ${Number(slice[hoveredIdx].value).toLocaleString()}`
              : `Peak: ${peakItem.label}`}
          </span>
        )}
      </div>

      <div className="flex items-end justify-between gap-3">
        {/* Big Metric Value */}
        <div className="shrink-0">
          <p className="font-display text-2xl sm:text-[26px] font-bold text-slate-900 tabular-nums leading-none">
            {value}
          </p>
        </div>

        {/* Dot Matrix Columns */}
        <div className="flex items-end gap-1.5 px-1" aria-label={`${title} activity matrix`}>
          {slice.length > 0 ? (
            slice.map((d, colIdx) => {
              const ratio = Number(d.value || 0) / maxVal;
              const litCount = Math.max(1, Math.round(ratio * rows));

              return (
                <div
                  key={`${d.label}-${colIdx}`}
                  onMouseEnter={() => setHoveredIdx(colIdx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="flex flex-col-reverse gap-[3px] cursor-pointer"
                  title={`${d.label}: ${Number(d.value || 0).toLocaleString()}`}
                >
                  {Array.from({ length: rows }).map((_, rowIdx) => {
                    const isLit = rowIdx < litCount;
                    let dotClass = 'bg-slate-100';
                    if (isLit) {
                      if (rowIdx >= rows - 2 || colIdx === peakIdx) dotClass = activeColor.bright;
                      else if (rowIdx >= 1) dotClass = activeColor.mid;
                      else dotClass = activeColor.soft;
                    }
                    return (
                      <span
                        key={rowIdx}
                        className={`w-[7px] h-[7px] rounded-[2px] transition-transform ${
                          hoveredIdx === colIdx ? 'scale-110' : ''
                        } ${dotClass}`}
                      />
                    );
                  })}
                </div>
              );
            })
          ) : (
            <span className="text-[11px] text-slate-400">No trend data</span>
          )}
        </div>

        {/* Right Delta / Sub-info */}
        <div className="text-right shrink-0">
          <p className="text-[11px] text-slate-400">{subValueLabel}</p>
          <p className="text-xs font-bold text-slate-900 mt-0.5 tabular-nums">{subValue}</p>
        </div>
      </div>
    </div>
  );
}
