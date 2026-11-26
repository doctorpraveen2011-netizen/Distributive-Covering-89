import React from 'react';
import { AlertOctagon, ArrowUpRight } from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { StatusPill } from '../common/StatusPill';

export function DisruptionsTable() {
  const { disruptions, setActiveDisruption } = useSystemState();

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 text-red-500" />
          <span className="font-semibold text-sm text-slate-800">Recent Disruptions</span>
        </div>
        <span className="text-xs text-blue-600 font-medium cursor-pointer hover:underline">View All</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-medium pb-2">
              <th className="py-2 font-medium">ID</th>
              <th className="py-2 font-medium">Type</th>
              <th className="py-2 font-medium">Location</th>
              <th className="py-2 font-medium">Severity</th>
              <th className="py-2 font-medium">Status</th>
              <th className="py-2 font-medium text-right">Detected</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {disruptions.slice(0, 4).map((d) => (
              <tr
                key={d.id}
                onClick={() => setActiveDisruption(d)}
                className="hover:bg-slate-50 transition-colors cursor-pointer group"
              >
                <td className="py-2.5 font-semibold text-blue-600 group-hover:underline flex items-center gap-1">
                  {d.id}
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </td>
                <td className="py-2.5 font-medium text-slate-800">{d.type}</td>
                <td className="py-2.5 text-slate-600">{d.location}</td>
                <td className="py-2.5">
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                      d.severity === 'High'
                        ? 'bg-orange-50 text-orange-700 border border-orange-200'
                        : d.severity === 'Medium'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}
                  >
                    {d.severity}
                  </span>
                </td>
                <td className="py-2.5">
                  <StatusPill status={d.status} />
                </td>
                <td className="py-2.5 text-right font-mono text-slate-400 text-[11px]">{d.detected}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

