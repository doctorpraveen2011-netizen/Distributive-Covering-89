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

export function StatusPill({ status }) {
  const s = (status || '').toLowerCase();

  if (s.includes('delivered') || s.includes('healthy') || s.includes('completed')) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
        ● {status}
      </span>
    );
  }
  if (s.includes('in transit')) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
        ● {status}
      </span>
    );
  }
  if (s.includes('packed')) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
        ● {status}
      </span>
    );
  }
  if (s.includes('picking') || s.includes('in progress')) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
        ● {status}
      </span>
    );
  }
  if (s.includes('dispatched')) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200">
        ● {status}
      </span>
    );
  }
  if (s.includes('stockout') || s.includes('delayed') || s.includes('active') || s.includes('high')) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
        ● {status}
      </span>
    );
  }
  if (s.includes('investigating') || s.includes('low stock') || s.includes('medium')) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
        ● {status}
      </span>
    );
  }
  if (s.includes('mitigating')) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200">
        ● {status}
      </span>
    );
  }
  if (s.includes('monitoring') || s.includes('pending') || s.includes('assigned')) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
        ● {status}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
      {status}
    </span>
  );
}

