import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export function StatCard({ title, value, change, period, icon: Icon, iconBg, iconColor, isNegativeGood = false, compact = false }) {
  const isPositive = typeof change === 'string' ? change.startsWith('+') : false;
  const isGood = isNegativeGood ? !isPositive : isPositive;

  if (compact) {
    return (
      <div className="bg-white p-2 px-3 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-all flex items-center justify-between gap-2 overflow-hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${iconBg} ${iconColor}`}>
            <Icon className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] text-slate-400 font-medium truncate uppercase tracking-wider">{title}</div>
            <div className="text-base font-extrabold text-slate-900 tracking-tight leading-tight truncate">{value}</div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <span
            className={`inline-flex items-center gap-0.5 text-[11px] font-bold ${
              isGood ? 'text-emerald-600' : 'text-red-600'
            }`}
          >
            {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {change}
          </span>
          <div className="text-[9px] text-slate-400 font-mono hidden xl:block">{period}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg} ${iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-xs text-slate-500 font-medium truncate">{title}</div>
          <div className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">{value}</div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-xs">
        <span
          className={`inline-flex items-center gap-0.5 font-semibold ${
            isGood ? 'text-emerald-600' : 'text-red-600'
          }`}
        >
          {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
          {change}
        </span>
        <span className="text-slate-400 font-normal">{period}</span>
      </div>
    </div>
  );
}

