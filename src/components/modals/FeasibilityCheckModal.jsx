import React, { useState } from 'react';
import { X, CheckCircle2, AlertTriangle, ShieldCheck, Clock, MapPin, Gauge, Sparkles, ArrowRight } from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { evaluateDeliveryFeasibility } from '../../services/probabilityEngine';

export function FeasibilityCheckModal() {
  const {
    isFeasibilityOpen,
    setIsFeasibilityOpen,
    selectedProductForFeasibility,
    placeOrder,
    setActiveEvidenceOrder,
    customerProfile,
  } = useSystemState();

  const [requestedDeadline, setRequestedDeadline] = useState('2 hours (Express)');
  const [declaredUrgency, setDeclaredUrgency] = useState('P1 Urgent');

  if (!isFeasibilityOpen || !selectedProductForFeasibility) return null;

  const prod = selectedProductForFeasibility;
  const feasibility = evaluateDeliveryFeasibility({
    product: prod,
    availableStock: prod.availableQty,
    requestedQty: 1,
    warehouseCity: 'Pune',
    destinationCity: 'Pune',
    trafficCongestion: 0.25,
    weatherRisk: 0.2,
  });

  const handleConfirmOrder = () => {
    const order = placeOrder({
      product: prod,
      qty: 1,
      priority: declaredUrgency,
      deliverySpeed: requestedDeadline,
      customerName: customerProfile?.name || 'Praveen',
      address: 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014',
    });

    setIsFeasibilityOpen(false);
    setActiveEvidenceOrder(order);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-800">Delivery Feasibility & Probability Engine</div>
              <div className="text-[11px] text-slate-500">Real-Time Operational Gating & ETA Calculation</div>
            </div>
          </div>
          <button
            onClick={() => setIsFeasibilityOpen(false)}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Product Banner */}
          <div className="flex items-center gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <img src={prod.image} alt={prod.name} className="w-14 h-14 object-cover rounded-lg border border-slate-200" />
            <div className="flex-1">
              <div className="font-bold text-sm text-slate-900">{prod.name}</div>
              <div className="text-slate-500">{prod.subtitle}</div>
              <div className="text-blue-600 font-bold mt-0.5">₹ {prod.price.toLocaleString('en-IN')}</div>
            </div>
            <div className="text-right">
              <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                ● {prod.availableQty} Units Eligible
              </span>
              <div className="text-[10px] text-slate-400 mt-1">Origin: Pune Fulfillment Hub</div>
            </div>
          </div>

          {/* Probability Score Meter */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
            <div className="space-y-1">
              <div className="text-xs text-emerald-800 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                Calibrated On-Time Delivery Probability
              </div>
              <div className="text-3xl font-extrabold text-emerald-700 font-mono">
                {feasibility.onTimeProbability}%
              </div>
              <div className="text-[11px] text-emerald-600">
                Confidence Interval: ±{feasibility.confidenceIntervalMins} mins • Model: {feasibility.modelVersion}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-slate-500 font-medium">Estimated Arrival</div>
              <div className="text-lg font-bold text-slate-800 font-mono">~{feasibility.estimatedMins} Mins</div>
              <div className="text-[10px] text-slate-400">Doorstep Handover in Pune</div>
            </div>
          </div>

          {/* 5-Gate Operational Feasibility Matrix */}
          <div>
            <div className="font-bold text-slate-800 mb-2 uppercase tracking-wider text-[11px]">
              5-Gate Feasibility Verification
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 bg-white">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium text-slate-800">Gate 1: Physical Stock Available</span>
                </div>
                <span className="text-emerald-700 font-semibold">{feasibility.gates.stockAvailable.detail}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 bg-white">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium text-slate-800">Gate 2: Warehouse Readiness</span>
                </div>
                <span className="text-emerald-700 font-semibold">{feasibility.gates.warehouseReady.detail}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 bg-white">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium text-slate-800">Gate 3: Supplier Status</span>
                </div>
                <span className="text-emerald-700 font-semibold">{feasibility.gates.supplierConfirmed.detail}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 bg-white">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium text-slate-800">Gate 4: Carrier Fleet Capacity</span>
                </div>
                <span className="text-emerald-700 font-semibold">{feasibility.gates.carrierCapacity.detail}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 bg-white">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium text-slate-800">Gate 5: Deadline Achievable</span>
                </div>
                <span className="text-emerald-700 font-semibold">{feasibility.gates.deadlineAchievable.detail}</span>
              </div>
            </div>
          </div>

          {/* Explainability Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl">
              <span className="font-bold text-emerald-800 block mb-1.5">Top Positive Factors</span>
              <ul className="space-y-1 text-slate-600 list-disc list-inside text-[11px]">
                {feasibility.positiveFactors.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>

            <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-xl">
              <span className="font-bold text-amber-800 block mb-1.5">Risk & Variance Factors</span>
              <ul className="space-y-1 text-slate-600 list-disc list-inside text-[11px]">
                {feasibility.negativeFactors.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="text-[11px] text-slate-500">
            Atomic reservation locks 1 unit upon confirmation.
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFeasibilityOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmOrder}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs flex items-center gap-1.5"
            >
              <span>Confirm Purchase & Lock Stock</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

