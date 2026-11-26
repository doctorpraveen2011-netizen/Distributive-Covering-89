import React, { useState } from 'react';
import { useSystemState } from '../../context/SystemStateContext';

export function DeliveryTrendChart() {
  const { performanceTrend } = useSystemState();
  const [hoveredIndex, setHoveredIndex] = useState(null);

  // SVG dimensions
  const width = 360;
  const height = 150;
  const padLeft = 35;
  const padRight = 15;
  const padTop = 15;
  const padBottom = 25;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const pointsCount = performanceTrend.length;
  const xStep = chartW / (pointsCount - 1);

  // Scale Y: 0 to 100%
  const getY = (val) => padTop + chartH - (val / 100) * chartH;
  const getX = (idx) => padLeft + idx * xStep;

  // Build SVG path strings
  const onTimePoints = performanceTrend.map((d, i) => `${getX(i)},${getY(d.onTimeRate)}`);
  const latePoints = performanceTrend.map((d, i) => `${getX(i)},${getY(d.lateRate)}`);

  const onTimePath = `M ${onTimePoints.join(' L ')}`;
  const latePath = `M ${latePoints.join(' L ')}`;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-sm text-slate-800">Delivery Performance Trend</span>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1 text-blue-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-blue-600"></span> On-Time Rate
          </span>
          <span className="flex items-center gap-1 text-red-500 font-medium">
            <span className="w-2 h-2 rounded-full bg-red-500"></span> Late Rate
          </span>
        </div>
      </div>

      <div className="relative w-full overflow-hidden my-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none">
          {/* Horizontal Grid lines */}
          {[0, 25, 50, 75, 100].map((val) => {
            const y = getY(val);
            return (
              <g key={val}>
                <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#F1F5F9" strokeWidth="1" />
                <text x={padLeft - 6} y={y + 3} textAnchor="end" className="text-[9px] fill-slate-400 font-mono">
                  {val}%
                </text>
              </g>
            );
          })}

          {/* On-Time Rate Line (Blue) */}
          <path d={onTimePath} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Late Rate Line (Red) */}
          <path d={latePath} fill="none" stroke="#EF4444" strokeWidth="2" strokeDasharray="3 3" strokeLinecap="round" />

          {/* Interactive Data Dots */}
          {performanceTrend.map((d, i) => {
            const ox = getX(i);
            const oy = getY(d.onTimeRate);
            const ly = getY(d.lateRate);
            const isHovered = hoveredIndex === i;

            return (
              <g key={d.date} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
                {/* On-time dot */}
                <circle cx={ox} cy={oy} r={isHovered ? 5 : 3.5} fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" className="cursor-pointer transition-all" />

                {/* Late dot */}
                <circle cx={ox} cy={ly} r={isHovered ? 4 : 2.5} fill="#EF4444" stroke="#FFFFFF" strokeWidth="1" className="cursor-pointer transition-all" />

                {/* Date Label on bottom */}
                <text x={ox} y={height - 8} textAnchor="middle" className="text-[9px] fill-slate-400 font-medium">
                  {d.date}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip */}
        {hoveredIndex !== null && (
          <div className="absolute top-2 right-4 bg-slate-900/90 text-white text-[11px] p-2 rounded-lg shadow-lg pointer-events-none">
            <div className="font-semibold">{performanceTrend[hoveredIndex].date}</div>
            <div className="text-emerald-400">On-Time: {performanceTrend[hoveredIndex].onTimeRate}%</div>
            <div className="text-red-400">Late: {performanceTrend[hoveredIndex].lateRate}%</div>
          </div>
        )}
      </div>
    </div>
  );
}

