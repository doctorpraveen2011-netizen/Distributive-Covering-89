import React, { useState } from 'react';
import {
  FileText,
  Search,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Download,
  ExternalLink,
  ChevronRight,
  Plus,
  Package,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { PriorityBadge } from '../common/PriorityBadge';
import { StatusPill } from '../common/StatusPill';

export function CustomerOrdersView({
  onSelectOrder,
  onApproveOrder,
  onFlagDispute,
  onTrackOrder,
  onDownloadReceipt,
  onViewOrderDetails,
  onOpenPlaceOrder,
}) {
  const { recentOrders, customerOrders: contextCustomerOrders, placeOrder, products, showToast, customerProfile } = useSystemState();
  const [filter, setFilter] = useState('all'); // 'all' | 'active' | 'delivered' | 'disputed'
  const [searchQuery, setSearchQuery] = useState('');
  const [isOrdering, setIsOrdering] = useState(false);

  // Combine user-placed orders and system orders without duplicates
  const allCombined = [
    ...(contextCustomerOrders || []),
    ...(recentOrders || []),
  ].filter(Boolean);
  const uniqueOrders = Array.from(
    new Map(
      allCombined.map((o) => {
        const normalizedId = String(o?.id || o?.orderId || `#ORD-${Math.random().toString(36).substring(7)}`);
        return [normalizedId, { ...o, id: normalizedId, orderId: normalizedId }];
      })
    ).values()
  );

  // Filter orders matching customer profile preferences
  const custNameLower = (customerProfile?.name || 'praveen').toLowerCase();
  const customerOrdersList = uniqueOrders.filter(
    (o) => {
      const orderIdStr = String(o?.id || o?.orderId || '');
      const custStr = String(o?.customer || '').toLowerCase();
      return (
        custStr.includes(custNameLower) ||
        custStr.includes('priya') ||
        custStr.includes('praveen') ||
        o?.customerId === 'CUST-4018' ||
        orderIdStr === '#ORD-7842' ||
        orderIdStr === '#ORD-7841' ||
        (orderIdStr && orderIdStr.startsWith('#ORD-'))
      );
    }
  );

  const displayOrders = customerOrdersList.length > 0 ? customerOrdersList : uniqueOrders.slice(0, 8);

  const filteredOrders = displayOrders.filter((ord) => {
    // Search query
    const idStr = String(ord?.id || ord?.orderId || '').toLowerCase();
    const prodStr = String(ord?.product || '').toLowerCase();
    const carrierStr = String(ord?.carrier || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    const matchesSearch = idStr.includes(query) || prodStr.includes(query) || carrierStr.includes(query);

    if (!matchesSearch) return false;

    if (filter === 'active') {
      return ord.status !== 'Delivered' && ord.status !== 'Delivered (Approved)';
    }
    if (filter === 'delivered') {
      return ord.status === 'Delivered' || ord.status === 'Delivered (Approved)';
    }
    if (filter === 'disputed') {
      return ord.status === 'Dispute Flagged';
    }
    return true;
  });

  const handleCreateNewOrder = async () => {
    setIsOrdering(true);
    const prod = products[1] || products[0] || { name: 'Smart Watch Series 9', sku: 'SKU-002', price: 24990 };
    await placeOrder({
      product: prod,
      qty: 1,
      priority: 'P1 Urgent',
      deliverySpeed: 'Express Direct',
      customerName: customerProfile?.name || 'praveen',
      address: customerProfile?.deliveryAddress || 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014',
    });
    setIsOrdering(false);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <FileText className="w-4 h-4" />
            </span>
            <h2 className="font-bold text-base text-slate-900">Your Incoming Orders & Fulfillment Status</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time fulfillment tracking pipeline. Every status update reflects actions executed across warehouse and driver telematics.
          </p>
        </div>

        {/* Place New Order Actions */}
        <div className="flex items-center gap-2">
          {onOpenPlaceOrder && (
            <button
              onClick={onOpenPlaceOrder}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Package className="w-3.5 h-3.5 text-blue-400" />
              <span>+ Place Custom Order</span>
            </button>
          )}

          <button
            onClick={handleCreateNewOrder}
            disabled={isOrdering}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Zap className="w-3.5 h-3.5 text-blue-200" />
            <span>{isOrdering ? 'Placing...' : '+ Express Instant Order'}</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        {/* Filters */}
        <div className="flex items-center gap-1.5 text-xs">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Orders ({displayOrders.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
              filter === 'active'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            In-Transit / Active ({displayOrders.filter((o) => o.status !== 'Delivered' && o.status !== 'Delivered (Approved)').length})
          </button>
          <button
            onClick={() => setFilter('delivered')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
              filter === 'delivered'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Delivered & Approved ({displayOrders.filter((o) => o.status === 'Delivered' || o.status === 'Delivered (Approved)').length})
          </button>
          <button
            onClick={() => setFilter('disputed')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
              filter === 'disputed'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Disputes ({displayOrders.filter((o) => o.status === 'Dispute Flagged').length})
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search orders or products..."
            className="w-full py-1.5 pl-8 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:border-blue-500"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Orders List Cards */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
            No orders found matching the selected filter criteria.
          </div>
        ) : (
          filteredOrders.map((ord) => {
            const isDelivered = ord.status === 'Delivered' || ord.status === 'Delivered (Approved)';
            const isDisputed = ord.status === 'Dispute Flagged';

            return (
              <div
                key={ord.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-slate-300 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-extrabold text-sm text-blue-600">{ord.id}</span>
                    <PriorityBadge priority={ord.priority || 'P1 Urgent'} />
                    <StatusPill status={ord.status} />
                  </div>

                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>ETA: {ord.eta}</span>
                    <span className="text-slate-300">•</span>
                    <span className="font-mono text-slate-700">{ord.value || '₹ 53,990'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Item Details</div>
                    <div className="font-bold text-slate-900 text-sm mt-0.5">{ord.product}</div>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">SKU: {ord.sku || 'SKU-001'}</div>
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Logistics & Escort</div>
                    <div className="text-slate-800 font-semibold mt-0.5 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-slate-500" />
                      <span>{ord.carrier || 'FastLogix Express'} • Vehicle MH-12-AB-4587</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">Tracking ID: {ord.trackingId || 'TRK-4587'}</div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      onClick={() => onViewOrderDetails && onViewOrderDetails(ord)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 text-xs shadow-2xs"
                    >
                      <FileText className="w-3 h-3 text-blue-400" />
                      <span>Live Dossier</span>
                    </button>

                    <button
                      onClick={() => onTrackOrder && onTrackOrder(ord)}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <span>Track Live</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>

                    <button
                      onClick={() => onDownloadReceipt && onDownloadReceipt(ord)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      <span>Receipt</span>
                    </button>

                    {!isDelivered && !isDisputed && (
                      <>
                        <button
                          onClick={() => onApproveOrder && onApproveOrder(ord.id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => onFlagDispute && onFlagDispute(ord)}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <AlertTriangle className="w-3 h-3" />
                          <span>Flag</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

