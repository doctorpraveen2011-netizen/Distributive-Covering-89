import React from 'react';
import { Boxes } from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { StatusPill } from '../common/StatusPill';

export function InventoryAlertsTable() {
  const { inventoryAlerts } = useSystemState();

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Boxes className="w-4 h-4 text-amber-500" />
          <span className="font-semibold text-sm text-slate-800">Top Inventory Alerts</span>
        </div>
        <span className="text-xs text-blue-600 font-medium cursor-pointer hover:underline">View All</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-medium pb-2">
              <th className="py-2 font-medium">Product / SKU</th>
              <th className="py-2 font-medium text-right">Current Stock</th>
              <th className="py-2 font-medium text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inventoryAlerts.slice(0, 5).map((item) => (
              <tr key={item.sku} className="hover:bg-slate-50 transition-colors">
                <td className="py-2">
                  <div className="font-medium text-slate-800 truncate max-w-[160px]">{item.name}</div>
                  <div className="text-[10px] text-slate-400 font-mono">({item.sku})</div>
                </td>
                <td className="py-2 text-right font-mono font-semibold text-slate-800">
                  {item.currentStock.toLocaleString()}
                </td>
                <td className="py-2 text-right">
                  <StatusPill status={item.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

