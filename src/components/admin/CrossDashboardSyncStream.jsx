import React, { useState } from 'react';
import {
  Radio,
  User,
  Package,
  Building,
  RefreshCw,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Sparkles,
  Zap,
  Activity,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';

export function CrossDashboardSyncStream() {
  const {
    activityStream,
    fetchAllData,
    placeOrder,
    advanceNextTask,
    products,
    isFetching,
    showToast,
    customerProfile,
  } = useSystemState();

  const [filter, setFilter] = useState('all'); // 'all' | 'user' | 'worker' | 'main'
  const [isSimulating, setIsSimulating] = useState(false);

  const filteredStream = activityStream.filter((act) => {
    if (filter === 'all') return true;
    if (filter === 'user') return act.type === 'user' || (act.source || '').toLowerCase().includes('user');
    if (filter === 'worker') return act.type === 'worker' || (act.source || '').toLowerCase().includes('worker');
    if (filter === 'main') return act.type === 'main' || (act.source || '').toLowerCase().includes('main');
    return true;
  });

  const handleSimulateUserOrder = async () => {
    setIsSimulating(true);
    const prod = products[0] || { name: 'Laptop 15" Pro', sku: 'SKU-001', price: 53990 };
    await placeOrder({
      product: prod,
      qty: 1,
      priority: 'P1 Urgent',
      customerName: customerProfile?.name ? `${customerProfile.name} (Live Client)` : 'Praveen (Live Client)',
      address: 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014',
    });
    setIsSimulating(false);
  };

  const handleSimulateWorkerPick = async () => {
    setIsSimulating(true);
    await advanceNextTask();
    setIsSimulating(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header with Connectivity Status */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-gradient-to-r from-slate-50 via-white to-blue-50/30">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-600 text-white shadow-xs">
              <Activity className="w-4 h-4" />
            </span>
            <h3 className="font-bold text-sm text-slate-800">
              Live Cross-Dashboard Synced Activity Stream
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Bi-Directional Sync Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Features executed in User and Worker dashboards immediately synchronize and fetch into this Main Dashboard
          </p>
        </div>

        {/* Live Channel Badges & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* User Portal Link Pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
            <User className="w-3.5 h-3.5 text-emerald-600" />
            <span>Customer Portal:</span>
            <span className="font-mono text-[10px] text-emerald-600 bg-white px-1.5 py-0.2 rounded border border-emerald-200">
              ONLINE
            </span>
          </div>

          {/* Worker Floor Link Pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-xs font-semibold">
            <Package className="w-3.5 h-3.5 text-purple-600" />
            <span>Worker Operations:</span>
            <span className="font-mono text-[10px] text-purple-600 bg-white px-1.5 py-0.2 rounded border border-purple-200">
              ONLINE
            </span>
          </div>

          {/* Refresh Button */}
          <button
            onClick={fetchAllData}
            disabled={isFetching}
            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer border border-slate-200"
            title="Fetch Latest from Backend Server"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin text-blue-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter Tabs & Quick Cross-Trigger Actions */}
      <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1 text-xs">
          <span className="text-slate-400 font-medium text-[11px] mr-1">Filter Source:</span>
          <button
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer text-xs ${
              filter === 'all'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            All Portals ({activityStream.length})
          </button>
          <button
            onClick={() => setFilter('user')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer text-xs flex items-center gap-1 ${
              filter === 'user'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
          >
            <User className="w-3 h-3" />
            Customer ({activityStream.filter((a) => a.type === 'user' || (a.source || '').toLowerCase().includes('user')).length})
          </button>
          <button
            onClick={() => setFilter('worker')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer text-xs flex items-center gap-1 ${
              filter === 'worker'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-purple-50 hover:text-purple-700'
            }`}
          >
            <Package className="w-3 h-3" />
            Worker ({activityStream.filter((a) => a.type === 'worker' || (a.source || '').toLowerCase().includes('worker')).length})
          </button>
        </div>

        {/* Quick Testing Cross-triggers */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleSimulateUserOrder}
            disabled={isSimulating}
            className="px-2.5 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
            title="Create an instant order from User Dashboard to test real-time reception on Main Dashboard"
          >
            <Zap className="w-3 h-3 text-emerald-600" />
            <span>+ Test User Order</span>
          </button>
          <button
            onClick={handleSimulateWorkerPick}
            disabled={isSimulating}
            className="px-2.5 py-1 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
            title="Advance a worker task to test order status transition on Main Dashboard"
          >
            <Sparkles className="w-3 h-3 text-purple-600" />
            <span>+ Test Worker Pick</span>
          </button>
        </div>
      </div>

      {/* Stream List */}
      <div className="p-4 divide-y divide-slate-100 max-h-80 overflow-y-auto">
        {filteredStream.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No activity events recorded for this filter.
          </div>
        ) : (
          filteredStream.map((item, idx) => {
            const isUser = item.type === 'user' || (item.source || '').toLowerCase().includes('user');
            const isWorker = item.type === 'worker' || (item.source || '').toLowerCase().includes('worker');

            return (
              <div
                key={item.id || idx}
                className={`py-3 first:pt-0 last:pb-0 flex items-start gap-3 transition-colors ${
                  idx === 0 ? 'bg-blue-50/30 -mx-4 px-4 rounded-xl' : ''
                }`}
              >
                {/* Source Icon Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-2xs ${
                    isUser
                      ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                      : isWorker
                      ? 'bg-purple-100 text-purple-700 border border-purple-200'
                      : 'bg-blue-100 text-blue-700 border border-blue-200'
                  }`}
                >
                  {isUser ? (
                    <User className="w-4 h-4" />
                  ) : isWorker ? (
                    <Package className="w-4 h-4" />
                  ) : (
                    <Building className="w-4 h-4" />
                  )}
                </div>

                {/* Event Details */}
                <div className="flex-1 min-w-0 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">{item.action}</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.2 rounded-full border ${
                          isUser
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : isWorker
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {item.source}
                      </span>
                      {idx === 0 && (
                        <span className="text-[9px] font-bold uppercase tracking-wider text-blue-600 bg-blue-100/70 px-1.5 py-0.2 rounded">
                          LATEST
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {item.timestamp}
                    </span>
                  </div>

                  <p className="text-slate-600 mt-1 leading-relaxed">{item.details}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

