import React from 'react';

const VARIANTS = {
  indigo: 'bg-indigo-50 text-indigo-800 border-indigo-200/80',
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  amber: 'bg-amber-50 text-amber-800 border-amber-200/80',
  gold: 'bg-amber-50 text-amber-900 border-amber-300/80',
  rose: 'bg-rose-50 text-rose-800 border-rose-200/80',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  navy: 'bg-slate-900 text-amber-300 border-slate-800',
  violet: 'bg-violet-50 text-violet-800 border-violet-200/80',
  blue: 'bg-sky-50 text-sky-800 border-sky-200/80',
};

export default function Badge({ children, variant = 'indigo', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border ${
        VARIANTS[variant] || VARIANTS.indigo
      } ${className}`}
    >
      {children}
    </span>
  );
}
