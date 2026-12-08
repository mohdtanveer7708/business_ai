import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  badge,
  trend,
}) {
  const accentMap = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    violet: 'bg-violet-50 text-violet-600 border-violet-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    gold: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className="zentra-card p-5 hover:border-slate-300/90 transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 truncate">{title}</p>
          <p className="font-display text-2xl sm:text-[28px] font-bold text-slate-900 mt-1.5 tracking-tight tabular-nums leading-none">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-2 truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
              accentMap[accent] || accentMap.blue
            }`}
          >
            <Icon className="w-[18px] h-[18px]" />
          </div>
        )}
      </div>

      {(trend || badge) && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
          {trend && (
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full tabular-nums">
              {trend}
            </span>
          )}
          {badge}
        </div>
      )}
    </motion.div>
  );
}
