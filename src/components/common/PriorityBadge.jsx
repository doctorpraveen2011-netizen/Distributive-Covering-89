import React from 'react';

export function PriorityBadge({ priority }) {
  const p = (priority || '').toLowerCase();
  
  if (p.includes('critical') || p.includes('p0') || p.includes('emergency')) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
        Critical Emergency
      </span>
    );
  }
  if (p.includes('p1') || p.includes('urgent')) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
        P1 Urgent
      </span>
    );
  }
  if (p.includes('p2') || p.includes('high-value')) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
        <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
        P2 High-Value
      </span>
    );
  }
  if (p.includes('p3') || p.includes('time-sensitive')) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
        P3 Time-Sensitive
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
      P4 Standard
    </span>
  );
}

