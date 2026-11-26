import React from 'react';
import { ShoppingBag, FileText, ArrowRight } from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { PriorityBadge } from '../common/PriorityBadge';
import { StatusPill } from '../common/StatusPill';

export function RecentOrdersTable() {
  const { recentOrders, setActiveEvidenceOrder, setActiveTrackingShipment } = useSystemState();

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-blue-600" />
          <span className="font-semibold text-sm text-slate-800">Recent Orders</span>
        </div>
        <span className="text-xs text-blue-600 font-medium cursor-pointer hover:underline">View All</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-medium pb-2">
              <th className="py-2 font-medium">Order ID</th>
              <th className="py-2 font-medium">Customer</th>
              <th className="py-2 font-medium">Priority</th>
              <th className="py-2 font-medium">Status</th>
              <th className="py-2 font-medium text-right">ETA</th>
              <th className="py-2 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recentOrders.slice(0, 5).map((ord) => (
              <tr key={ord.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-2.5 font-bold text-slate-800 font-mono">{ord.id}</td>
                <td className="py-2.5 font-medium text-slate-700">{ord.customer}</td>
                <td className="py-2.5">
                  <PriorityBadge priority={ord.priority} />
                </td>
                <td className="py-2.5">
                  <StatusPill status={ord.status} />
                </td>
                <td className="py-2.5 text-right font-mono text-slate-500 text-[11px]">{ord.eta}</td>
                <td className="py-2.5 text-right">
                  <button
                    onClick={() => setActiveEvidenceOrder(ord)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded border border-blue-200 transition-colors"
                    title="View Cryptographically Verified Evidence Report"
                  >
                    <FileText className="w-3 h-3" />
                    Evidence
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

