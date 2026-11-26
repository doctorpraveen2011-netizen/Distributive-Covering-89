import React from 'react';
import {
  X,
  Package,
  Truck,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Download,
  AlertTriangle,
  MessageSquare,
  FileText,
  Calendar,
  Layers,
} from 'lucide-react';
import { StatusPill } from '../common/StatusPill';
import { PriorityBadge } from '../common/PriorityBadge';

export function OrderDetailsModal({
  isOpen,
  onClose,
  order,
  onChatWithExecutive,
  onApproveOrder,
  onFlagDispute,
  onDownloadReceipt,
}) {
  if (!isOpen || !order) return null;

  const rawVal = typeof order.value === 'string'
    ? Number(order.value.replace(/[^0-9]/g, '')) || 53990
    : typeof order.value === 'number'
    ? order.value
    : 53990;

  const subtotal = order.subtotal || Math.round(rawVal / 1.18);
  const gst = order.gst || (rawVal - subtotal);
  const expressFee = order.expressFee || (order.priority === 'P1 Urgent' ? 250 : 0);
  const grandTotal = order.totalAmount || (rawVal + expressFee);

  const isDelivered = order.status?.includes('Delivered') || order.status?.includes('Approved');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150 my-6">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-base text-slate-900 font-mono">
                  {order.id}
                </h2>
                <StatusPill status={order.status} />
                <PriorityBadge priority={order.priority} />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-Time Autonomous Shipment Dossier • DisruptionIQ Telematics
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. 5-Stage Live Fulfillment Progress Tracker */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700">Fulfillment Pipeline Timeline</span>
            <span className="text-[11px] font-semibold text-blue-600">
              ETA: {order.eta || '35 mins (On Schedule)'}
            </span>
          </div>

          <div className="relative flex items-center justify-between pt-2">
            <div className="absolute top-3.5 left-4 right-4 h-0.5 bg-slate-200 z-0">
              <div
                className={`h-full bg-blue-600 transition-all duration-500 ${
                  isDelivered ? 'w-full' : 'w-3/4'
                }`}
              ></div>
            </div>

            {[
              { label: 'Confirmed', sub: 'Dock Staged', done: true },
              { label: 'Weighed & Sealed', sub: '3.45 kg Tare', done: true },
              { label: 'Dispatched', sub: 'FastLogix Linehaul', done: true },
              { label: 'In Transit', sub: 'NH-48 Corridor', done: !isDelivered, current: !isDelivered },
              { label: 'Delivered', sub: 'Client Handover', done: isDelivered, current: isDelivered },
            ].map((st, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center text-center">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-xs ${
                    st.done
                      ? 'bg-blue-600 text-white'
                      : st.current
                      ? 'bg-white border-2 border-blue-600 text-blue-600 ring-4 ring-blue-100'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {st.done ? '✓' : i + 1}
                </div>
                <span className="text-[11px] font-bold text-slate-800 mt-1.5 leading-tight">
                  {st.label}
                </span>
                <span className="text-[9px] text-slate-400">{st.sub}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Grid: Product Info & Carrier Telematics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          {/* Product Details Card */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Itemized Particulars
            </div>
            <div className="font-bold text-sm text-slate-900">{order.product}</div>
            <div className="text-slate-600 text-xs">
              SKU: <span className="font-mono font-medium">{order.sku || 'SKU-005'}</span> • Qty: {order.qty || 1}
            </div>
            <div className="pt-2 border-t border-slate-200 space-y-1 text-[11px] text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-mono font-bold text-slate-800">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%):</span>
                <span className="font-mono text-slate-800">₹{gst.toLocaleString('en-IN')}</span>
              </div>
              {expressFee > 0 && (
                <div className="flex justify-between text-blue-600 font-medium">
                  <span>Priority SLA Surcharge:</span>
                  <span className="font-mono">₹{expressFee.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between pt-1 border-t border-slate-200 font-bold text-xs text-slate-900">
                <span>Total Amount Paid:</span>
                <span className="font-mono text-blue-700">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Carrier & Escort Card */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Logistics & Live Escort
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-blue-600" />
              <span className="font-bold text-sm text-slate-900">
                {order.carrier || 'FastLogix Express'}
              </span>
            </div>
            <div className="text-slate-600 text-xs">
              Driver: <span className="font-semibold text-slate-900">{order.driver || 'Rajesh Kumar'}</span>
            </div>
            <div className="text-slate-600 text-xs">
              Vehicle Plate: <span className="font-mono font-semibold text-slate-900">{order.vehicle || 'MH-12-AB-4587'}</span>
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <a
                href={`tel:${order.driverPhone || '+919823045871'}`}
                className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-xl border border-emerald-200 flex items-center gap-1.5 transition-colors cursor-pointer text-[11px]"
              >
                <Phone className="w-3 h-3 text-emerald-600" />
                <span>Call Driver: {order.driverPhone || '+91 98230 45871'}</span>
              </a>
            </div>

            <div className="pt-2 border-t border-slate-200 space-y-1 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Destination:</span>
                <span className="font-semibold text-slate-800 text-right truncate max-w-[180px]" title={order.deliveryAddress}>
                  {order.deliveryAddress || 'Flat 402, Rohan Heights, Pune'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Scale Tare Weight:</span>
                <span className="font-mono font-bold text-slate-800">{order.tareWeight || '3.45 kg'} (Zero delta)</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Cryptographic Verification Bar */}
        <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-emerald-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <div>
              <span className="font-bold">Cryptographically Verified Proof:</span>
              <span className="font-mono text-[11px] block text-emerald-700 truncate max-w-sm">
                {order.sha256Proof || '8f4a19c0b11234567890abcdef1234567890abcdef1234567890abcdef39b1a'}
              </span>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded font-mono">
            SEALED
          </span>
        </div>

        {/* 4. Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
          <button
            onClick={() => {
              if (onChatWithExecutive) onChatWithExecutive(order);
              onClose();
            }}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
            <span>Chat with Customer Care Executive About This Order</span>
          </button>

          <div className="flex items-center gap-2">
            {onDownloadReceipt && (
              <button
                onClick={() => onDownloadReceipt(order)}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Invoice TXT</span>
              </button>
            )}

            {!isDelivered && onApproveOrder && (
              <button
                onClick={() => {
                  onApproveOrder(order);
                  onClose();
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Mark Received (F8)
              </button>
            )}

            {!isDelivered && onFlagDispute && (
              <button
                onClick={() => {
                  onFlagDispute(order);
                  onClose();
                }}
                className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Flag Dispute (F5)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

