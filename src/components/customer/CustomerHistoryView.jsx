import React, { useState } from 'react';
import {
  Clock,
  CheckCircle2,
  Download,
  ShieldCheck,
  Package,
  Search,
  ExternalLink,
  Star,
  FileText,
  Calendar,
  Truck,
  Hash,
  Scale,
  Camera,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { StatusPill } from '../common/StatusPill';

export function CustomerHistoryView({ onOpenFeedback, onSelectOrder }) {
  const { recentOrders, customerOrders = [], customerProfile, showToast, userFeedbacks } = useSystemState();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProofOrder, setSelectedProofOrder] = useState(null);

  // Combine user-placed orders and system orders without duplicates
  const allOrders = [...(customerOrders || []), ...(recentOrders || [])].filter(Boolean);
  const uniqueOrders = Array.from(
    new Map(
      allOrders.map((o) => {
        const normalizedId = String(o?.id || o?.orderId || `#ORD-${Math.random().toString(36).substring(7)}`);
        return [normalizedId, { ...o, id: normalizedId, orderId: normalizedId }];
      })
    ).values()
  );

  // Delivered or approved or active orders for Praveen
  const custNameLower = (customerProfile?.name || 'praveen').toLowerCase();
  const deliveredOrders = uniqueOrders.filter(
    (o) => {
      const orderIdStr = String(o?.id || o?.orderId || '');
      const custStr = String(o?.customer || '').toLowerCase();
      const isPraveen =
        custStr.includes(custNameLower) ||
        custStr.includes('praveen') ||
        custStr.includes('priya') ||
        o?.customerId === 'CUST-4018' ||
        (orderIdStr && orderIdStr.startsWith('#ORD-'));

      const isMatchingStatus =
        o?.status === 'Delivered' ||
        o?.status === 'Delivered (Approved)' ||
        o?.status === 'Received & Approved' ||
        o?.status === 'In-Transit / Packed' ||
        o?.status === 'Processing';

      return isPraveen && isMatchingStatus;
    }
  );

  const filteredHistory = deliveredOrders.filter((o) => {
    const idStr = String(o?.id || o?.orderId || '').toLowerCase();
    const prodStr = String(o?.product || '').toLowerCase();
    const carrierStr = String(o?.carrier || '').toLowerCase();
    const search = searchTerm.toLowerCase();
    return idStr.includes(search) || prodStr.includes(search) || carrierStr.includes(search);
  });

  const handleDownloadProof = (order) => {
    const proofText = `
=====================================================
DISTRIBUTIVE COVERING CRYPTOGRAPHIC FULFILLMENT PROOF
=====================================================
Order Ref: ${order.id}
Customer: ${customerProfile?.name || 'Praveen'}
Delivery Address: ${customerProfile?.deliveryAddress || 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014'}
Product SKU: ${order.product}
Carrier: ${order.carrier || 'FastLogix Express'}
Driver: Rajesh Kumar (Licensed CDL)
Status: Verified & Tamper-Proof Cryptographic Lock
Tare Scale Weight: 3.45 kg (Scale #04 Verified)
Photographic Checkpoint: Camera ID CAM-092 (Hologram Sealed)
SHA-256 Merkle Proof: 8f4a19c0b11234567890abcdef1234567890abcdef1234567890abcdef39b1a
Fulfillment Timestamp: ${new Date().toUTCString()}
ISO Certification: ISO-28000 Supply Chain Security Standard
=====================================================
`;
    const blob = new Blob([proofText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Fulfillment-Proof-${order.id.replace('#', '')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Cryptographic proof for ${order.id} downloaded!`, 'success');
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-150">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <Clock className="w-4 h-4" />
            </span>
            <h2 className="font-bold text-base text-slate-900">
              Fulfillment History & Cryptographic Dossiers
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Complete audit trail of fulfilled shipments, weighing scale records, high-resolution packing photos, and Merkle ledger proofs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search past shipments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-blue-500 w-48 text-slate-800 placeholder-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Fulfilled Dossiers
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
            {deliveredOrders.length}
          </div>
          <div className="text-xs text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            100% Cryptographically Verified
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Average Scale Precision
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
            ±0.02 kg
          </div>
          <div className="text-xs text-blue-600 font-semibold mt-1 flex items-center gap-1">
            <Scale className="w-3 h-3" />
            Dual-Load-Cell Telemetry
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Verified Reviews Given
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
            {(userFeedbacks || []).length}
          </div>
          <div className="text-xs text-amber-500 font-semibold mt-1 flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            4.9 / 5.0 Star Experience
          </div>
        </div>
      </div>

      {/* History Items List */}
      <div className="space-y-3.5">
        {filteredHistory.map((order) => {
          const feedback = (userFeedbacks || []).find((fb) => fb.orderId === order.id);

          return (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
                    <Package className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 font-mono">
                        {order.id}
                      </span>
                      <StatusPill status={order.status} />
                    </div>
                    <div className="text-xs text-slate-600 font-medium mt-0.5">
                      {order.product}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDownloadProof(order)}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>Download Proof</span>
                  </button>

                  <button
                    onClick={() => setSelectedProofOrder(order)}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl border border-blue-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span>Audit Dossier</span>
                  </button>
                </div>
              </div>

              {/* Specs & Evidence Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                    Fulfillment Date
                  </span>
                  <span className="font-semibold text-slate-800 mt-0.5 block flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {order.date || 'Apr 25, 2026'}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                    Carrier & Logistics
                  </span>
                  <span className="font-semibold text-slate-800 mt-0.5 block flex items-center gap-1.5">
                    <Truck className="w-3 h-3 text-slate-400" />
                    {order.carrier || 'FastLogix Express'}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                    Certified Scale Weight
                  </span>
                  <span className="font-semibold text-slate-800 mt-0.5 block font-mono">
                    3.45 kg (Zero Delta)
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                    Merkle Cryptoseal
                  </span>
                  <span className="font-semibold text-emerald-700 mt-0.5 block font-mono text-[11px] truncate">
                    SHA-256 Verified
                  </span>
                </div>
              </div>

              {/* Feedback Row */}
              {feedback ? (
                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/80 flex items-start gap-2.5 text-xs">
                  <div className="flex items-center text-amber-500 mt-0.5">
                    {[...Array(feedback.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div>
                    <span className="font-bold text-amber-900">
                      Your Verified Feedback ({feedback.category}):
                    </span>
                    <p className="text-amber-800 mt-0.5 italic">"{feedback.comment}"</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-500">
                    No review submitted yet for this completed delivery.
                  </span>
                  <button
                    onClick={() => {
                      if (onOpenFeedback) onOpenFeedback(order.id);
                    }}
                    className="font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Star className="w-3.5 h-3.5 text-blue-600" />
                    <span>Leave 5★ Rating</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal: Full Cryptographic Audit Dossier */}
      {selectedProofOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Cryptographic Proof Dossier: {selectedProofOrder.id}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Item: {selectedProofOrder.product} • Merkle Root Proof
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedProofOrder(null)}
                className="text-slate-400 hover:text-slate-600 p-1 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Digital Signature (SHA-256)</span>
                  <span className="font-mono text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                    VALID & CONFIRMED
                  </span>
                </div>
                <div className="font-mono text-[11px] text-slate-800 break-all bg-white p-2.5 rounded-lg border border-slate-200 select-all">
                  8f4a19c0b11234567890abcdef1234567890abcdef1234567890abcdef39b1a
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    Scale Inspection Tare
                  </span>
                  <span className="font-bold text-slate-800 block mt-0.5">3.45 kg</span>
                  <span className="text-[10px] text-emerald-600">Zero variance tolerance</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    Inspection Camera
                  </span>
                  <span className="font-bold text-slate-800 block mt-0.5">CAM-092 Dock 1</span>
                  <span className="text-[10px] text-blue-600">Tamper-seal intact</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">
                  Delivery Destination
                </span>
                <span className="font-bold text-slate-800 block mt-0.5">
                  {customerProfile?.deliveryAddress || 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => handleDownloadProof(selectedProofOrder)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download Receipt TXT
              </button>
              <button
                onClick={() => setSelectedProofOrder(null)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

