import React, { useState } from 'react';
import { X, AlertOctagon, CheckCircle2, ArrowRight, ShieldCheck, Zap, DollarSign, Clock, TrendingUp } from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import confetti from 'canvas-confetti';

export function DisruptionRecoveryModal() {
  const { activeDisruption, setActiveDisruption, approveDisruptionRecovery } = useSystemState();
  const [selectedProposal, setSelectedProposal] = useState('PROP-01');

  if (!activeDisruption) return null;

  const d = activeDisruption;
  const proposals = d.proposals || [
    {
      id: 'PROP-01',
      title: 'Expedite via Pune Suburban Bypass Route',
      type: 'Route Deviation',
      costDelta: '₹ 450',
      timeSaved: '35 mins',
      newProbability: '96.2%',
      riskLevel: 'Low',
      description: 'Reroutes TRK-4587 through Talegaon-Chakan arterial link, avoiding NH-48 bottleneck.',
    },
    {
      id: 'PROP-02',
      title: 'Dispatch Standby Hyperlocal Electric Van',
      type: 'Carrier Reassignment',
      costDelta: '₹ 950',
      timeSaved: '55 mins',
      newProbability: '98.8%',
      riskLevel: 'Minimal',
      description: 'Allocates local electric van #MH-12-EV-901 for priority doorstep handover.',
    },
  ];

  const handleApprove = () => {
    approveDisruptionRecovery(d.id, selectedProposal);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
    });
    setActiveDisruption(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-red-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <span>Disruption Impact & Autonomous Recovery Optimizer</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold">
                  {d.id}
                </span>
              </div>
              <div className="text-[11px] text-slate-500">Autonomous Bottleneck Mitigation Engine</div>
            </div>
          </div>
          <button
            onClick={() => setActiveDisruption(null)}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Incident Overview Card */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="font-bold text-slate-800 text-sm">{d.type} ({d.location})</div>
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-orange-100 text-orange-800">
                Severity: {d.severity}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-slate-600 pt-1">
              <div>
                <div>Affected Entity: <span className="font-semibold text-slate-900">{d.affectedEntity}</span></div>
                <div>Detected: <span className="font-mono text-slate-700">{d.detected}</span></div>
              </div>
              <div>
                <div>Impact Delay: <span className="font-bold text-red-600">+{d.impactMinutes || 45} mins</span></div>
                <div>Orders Impacted: <span className="font-bold text-slate-900">{d.ordersImpacted || 14} orders</span></div>
              </div>
            </div>

            <div className="text-slate-700 pt-1 border-t border-slate-200">
              <span className="font-semibold">Root Cause:</span> {d.rootCause || 'Monsoon waterlogging along transit artery'}
            </div>
          </div>

          {/* Recovery Proposals */}
          <div>
            <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2 flex items-center justify-between">
              <span>Optimized Recovery Strategies</span>
              <span className="text-[10px] text-blue-600 font-semibold">Cost / Benefit Solved</span>
            </div>

            <div className="space-y-3">
              {proposals.map((prop) => {
                const isSelected = selectedProposal === prop.id;
                return (
                  <div
                    key={prop.id}
                    onClick={() => setSelectedProposal(prop.id)}
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/40 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between pb-1 mb-1">
                      <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <input
                          type="radio"
                          checked={isSelected}
                          onChange={() => setSelectedProposal(prop.id)}
                          className="accent-blue-600"
                        />
                        <span>{prop.title}</span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded font-semibold bg-blue-100 text-blue-700">
                        {prop.type}
                      </span>
                    </div>

                    <p className="text-slate-600 mt-1 pl-5">{prop.description}</p>

                    <div className="mt-3 pl-5 grid grid-cols-3 gap-2 text-center">
                      <div className="p-2 rounded bg-white border border-slate-200">
                        <div className="text-[10px] text-slate-400">Cost Delta</div>
                        <div className="font-bold text-slate-800">{prop.costDelta}</div>
                      </div>
                      <div className="p-2 rounded bg-white border border-slate-200">
                        <div className="text-[10px] text-slate-400">Time Saved</div>
                        <div className="font-bold text-emerald-600">+{prop.timeSaved}</div>
                      </div>
                      <div className="p-2 rounded bg-white border border-slate-200">
                        <div className="text-[10px] text-slate-400">New On-Time Prob</div>
                        <div className="font-bold text-blue-600">{prop.newProbability}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="text-[11px] text-slate-500">
            One-click execution dispatches fleet instructions & recalculates ETA.
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveDisruption(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={handleApprove}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Approve & Execute Strategy</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

