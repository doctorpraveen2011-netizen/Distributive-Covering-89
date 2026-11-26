import React, { useState } from 'react';
import { useSystemState } from '../../context/SystemStateContext';

export function PriorityDonutChart() {
  const { priorityDistribution, metrics } = useSystemState();
  const [hoveredTier, setHoveredTier] = useState(null);

  const totalOrders = metrics.totalOrders.value;

  // Compute SVG circular segments
  // Circumference for r=40 is 2 * PI * 40 = ~251.327
  const r = 40;
  const c = 2 * Math.PI * r;

  let cumulativeOffset = 0;
  const segments = priorityDistribution.map((item) => {
    const strokeLength = (item.percentage / 100) * c;
    const strokeDasharray = `${strokeLength} ${c - strokeLength}`;
    const strokeDashoffset = -cumulativeOffset;
    cumulativeOffset += strokeLength;

    return {
      ...item,
      strokeDasharray,
      strokeDashoffset,
    };
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-sm text-slate-800">Order Priority Distribution</span>
        <span className="text-[11px] text-slate-400">Policy Classified</span>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 my-auto">
        {/* SVG Donut */}
        <div className="relative w-36 h-36 flex items-center justify-center flex-shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background ring */}
            <circle cx="50" cy="50" r={r} fill="transparent" stroke="#F1F5F9" strokeWidth="16" />

            {/* Segments */}
            {segments.map((seg) => (
              <circle
                key={seg.code}
                cx="50"
                cy="50"
                r={r}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={hoveredTier === seg.code ? '18' : '15'}
                strokeDasharray={seg.strokeDasharray}
                strokeDashoffset={seg.strokeDashoffset}
                strokeLinecap="butt"
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setHoveredTier(seg.code)}
                onMouseLeave={() => setHoveredTier(null)}
              />
            ))}
          </svg>

          {/* Center Label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-lg font-bold text-slate-900 leading-none">
              {hoveredTier
                ? priorityDistribution.find((p) => p.code === hoveredTier)?.count
                : totalOrders.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5">
              {hoveredTier
                ? priorityDistribution.find((p) => p.code === hoveredTier)?.label
                : 'Total Orders'}
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-1.5 text-xs flex-1 min-w-[140px]">
          {priorityDistribution.map((item) => (
            <div
              key={item.code}
              onMouseEnter={() => setHoveredTier(item.code)}
              onMouseLeave={() => setHoveredTier(null)}
              className={`flex items-center justify-between p-1 rounded-md transition-colors cursor-pointer ${
                hoveredTier === item.code ? 'bg-slate-50 font-semibold' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                <span className="text-slate-600 truncate max-w-[110px]">{item.label}</span>
              </div>
              <span className="font-semibold text-slate-800">
                {item.percentage}% <span className="text-slate-400 font-normal">({item.count})</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

