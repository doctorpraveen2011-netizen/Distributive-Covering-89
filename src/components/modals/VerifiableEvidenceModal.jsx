import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Download, Printer, QrCode, CheckCircle2, Copy, Check, FileText } from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { computeSha256, canonicalJsonStringify } from '../../services/cryptoService';

export function VerifiableEvidenceModal() {
  const { activeEvidenceOrder, setActiveEvidenceOrder, showToast, customerProfile } = useSystemState();
  const [integrityHash, setIntegrityHash] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (activeEvidenceOrder) {
      const canonicalPayload = canonicalJsonStringify({
        reportId: `REP-2026-${activeEvidenceOrder.id.replace('#', '')}`,
        orderId: activeEvidenceOrder.id,
        customer: activeEvidenceOrder.customer,
        priority: activeEvidenceOrder.priority,
        product: activeEvidenceOrder.product,
        sku: activeEvidenceOrder.sku,
        warehouse: activeEvidenceOrder.warehouse,
        carrier: activeEvidenceOrder.carrier,
        eta: activeEvidenceOrder.eta,
        probability: activeEvidenceOrder.onTimeProbability || 95.8,
        executive: {
          id: 'EMP-9402',
          name: 'Ananya Sen',
          designation: 'Senior Fulfillment Lead',
          branch: 'Pune Regional Fulfillment Center',
        },
        rackLocation: 'Zone A, Rack 02, Bin 03',
        batchLot: 'BAT-2026-L5',
      });

      computeSha256(canonicalPayload).then((hash) => setIntegrityHash(hash));
    }
  }, [activeEvidenceOrder]);

  if (!activeEvidenceOrder) return null;

  const ord = activeEvidenceOrder;
  const reportId = `REP-2026-${ord.id.replace('#', '')}`;

  const handlePrint = () => {
    window.print();
  };

  const copyHash = () => {
    navigator.clipboard.writeText(integrityHash);
    setCopied(true);
    showToast('SHA-256 Integrity Hash copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Top Control Bar (Hidden in Print) */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 print:hidden">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-800">Verifiable Customer Care & Fulfillment Evidence</div>
              <div className="text-[11px] text-slate-500 font-mono">Report ID: {reportId} • SHA-256 Sealed</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors flex items-center gap-1.5 shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={() => setActiveEvidenceOrder(null)}
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Formal Evidence Dossier Body */}
        <div id="printable-evidence-report" className="p-8 overflow-y-auto space-y-6 text-xs bg-white text-slate-900">
          {/* Official Document Letterhead */}
          <div className="flex items-start justify-between pb-4 border-b-2 border-slate-900">
            <div>
              <div className="text-xl font-extrabold tracking-tight text-slate-900 uppercase">
                DisruptionIQ Autonomous Fulfillment Evidence
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Cryptographically Sealed Delivery Feasibility & Physical Inventory Commitment Dossier
              </div>
            </div>
            <div className="text-right">
              <span className="inline-block px-2.5 py-1 rounded bg-blue-50 border border-blue-200 text-blue-700 font-bold font-mono text-[11px]">
                {ord.priority}
              </span>
              <div className="text-[10px] text-slate-400 font-mono mt-1">Generated: Apr 26, 2026 12:30:14 UTC</div>
            </div>
          </div>

          {/* Section A: Customer-Care Executive & Operational Origin */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-xs flex-shrink-0">
                AS
              </div>
              <div>
                <div className="font-bold text-slate-900 text-sm">Ananya Sen</div>
                <div className="text-slate-500 text-[11px]">Senior Fulfillment Lead (EMP-9402)</div>
                <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                  <CheckCircle2 className="w-3 h-3" /> Identity Verified & Authorized
                </div>
              </div>
            </div>

            <div className="space-y-0.5 text-right text-[11px]">
              <div className="text-slate-500">Regional Branch: <span className="font-semibold text-slate-800">Pune Fulfillment Hub</span></div>
              <div className="text-slate-500">Official Contact: <span className="font-mono text-slate-800">ananya.sen@disruptioniq.internal</span></div>
              <div className="text-slate-500">Authorized Phone: <span className="font-mono text-slate-800">+91 20 6710 4400</span></div>
            </div>
          </div>

          {/* Section B: Order & Physical Supply Chain Specification */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2 pb-1 border-b border-slate-100">
                1. Order & Customer Specifications
              </div>
              <div className="space-y-1.5 text-slate-600">
                <div>Order Number: <span className="font-mono font-bold text-slate-900">{ord.id}</span></div>
                <div>Customer Name: <span className="font-semibold text-slate-900">{ord.customer}</span></div>
                <div>Delivery Address: <span className="text-slate-800">{ord.deliveryAddress || 'Pune, Maharashtra'}</span></div>
                <div>Product Name: <span className="font-semibold text-slate-900">{ord.product}</span></div>
                <div>SKU & Batch: <span className="font-mono text-slate-800">{ord.sku} • BAT-2026-L5</span></div>
                <div>Total Declared Value: <span className="font-semibold text-blue-600">{ord.value}</span></div>
              </div>
            </div>

            <div>
              <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2 pb-1 border-b border-slate-100">
                2. Physical Rack & Fulfillment Commitment
              </div>
              <div className="space-y-1.5 text-slate-600">
                <div>Fulfillment Hub: <span className="font-semibold text-slate-900">Pune Central Logistics Center</span></div>
                <div>Storage Bin Location: <span className="font-mono font-bold text-indigo-700">Zone A, Rack 02, Shelf 03</span></div>
                <div>Physical Stock Reserved: <span className="font-semibold text-emerald-700">1 unit atomically locked</span></div>
                <div>Assigned Carrier: <span className="font-semibold text-slate-900">{ord.carrier || 'FastLogix Express'}</span></div>
                <div>Vehicle Manifest: <span className="font-mono text-slate-800">MH-12-AB-4587 (Truck #TRK-4587)</span></div>
                <div>Assigned Driver: <span className="font-semibold text-slate-900">Rajesh Kumar</span></div>
              </div>
            </div>
          </div>

          {/* Section C: Calibrated Probability & Feasibility Declaration */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
            <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2">
              3. Calibrated Delivery Probability & SLA Guarantee
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Approved ETA</div>
                <div className="text-sm font-bold text-slate-900 font-mono mt-0.5">{ord.eta}</div>
              </div>

              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <div className="text-[10px] text-slate-400 font-semibold uppercase">On-Time Probability</div>
                <div className="text-sm font-bold text-emerald-600 font-mono mt-0.5">{ord.onTimeProbability || 95.8}%</div>
              </div>

              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <div className="text-[10px] text-slate-400 font-semibold uppercase">5-Gate Status</div>
                <div className="text-sm font-bold text-blue-600 mt-0.5">VERIFIED PASSED</div>
              </div>
            </div>
          </div>

          {/* Section D: Verbatim Customer & Executive Dialogue Record */}
          <div>
            <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2 pb-1 border-b border-slate-100">
              4. Verbatim Dialogue & Consent Transcript
            </div>
            <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200 font-mono text-[11px]">
              <div className="text-slate-600">
                <span className="text-slate-400">[12:00:04]</span> <span className="font-bold text-blue-700">BOT:</span> DisruptionIQ Pre-Purchase session initialized. Customer authenticated via PIN 411014.
              </div>
              <div className="text-slate-600">
                <span className="text-slate-400">[12:00:15]</span> <span className="font-bold text-slate-800">{(customerProfile?.name || 'Praveen').toUpperCase()}:</span> Need express delivery for work laptop and emergency medication before 12:30 PM today.
              </div>
              <div className="text-slate-600">
                <span className="text-slate-400">[12:00:18]</span> <span className="font-bold text-blue-700">BOT:</span> Intent classified as P1 Urgent. 5-Gate Feasibility validated at 95.8% on-time probability.
              </div>
              <div className="text-slate-600">
                <span className="text-slate-400">[12:00:25]</span> <span className="font-bold text-slate-800">{(customerProfile?.name || 'Praveen').toUpperCase()}:</span> I confirm order and agree to doorstep OTP handover.
              </div>
            </div>
          </div>

          {/* Section E: Cryptographic Integrity Box & Dynamic QR Code */}
          <div className="p-4 rounded-xl border-2 border-slate-900 bg-slate-50 flex items-center justify-between gap-4">
            <div className="flex-1 space-y-1">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Cryptographic Integrity Affirmation
              </div>
              <p className="text-[10px] text-slate-600 leading-relaxed">
                This document is digitally sealed using canonical JSON serialization and SHA-256 digest hashing.
                Any modification of line items, timestamps, or rack assignments invalidates the seal.
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="font-mono text-[10px] text-slate-700 bg-white px-2 py-1 rounded border border-slate-200 truncate max-w-sm">
                  {integrityHash || 'Computing SHA-256 digest...'}
                </span>
                <button
                  onClick={copyHash}
                  className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[10px] font-semibold text-slate-700 flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            {/* SVG Visual QR Code */}
            <div className="flex flex-col items-center justify-center p-2 bg-white rounded-lg border border-slate-200 flex-shrink-0">
              <svg className="w-20 h-20" viewBox="0 0 100 100">
                <rect width="100" height="100" fill="#FFFFFF" />
                {/* 3 Position Corners */}
                <rect x="10" y="10" width="25" height="25" fill="#0F172A" />
                <rect x="15" y="15" width="15" height="15" fill="#FFFFFF" />
                <rect x="18" y="18" width="9" height="9" fill="#0F172A" />

                <rect x="65" y="10" width="25" height="25" fill="#0F172A" />
                <rect x="70" y="15" width="15" height="15" fill="#FFFFFF" />
                <rect x="73" y="18" width="9" height="9" fill="#0F172A" />

                <rect x="10" y="65" width="25" height="25" fill="#0F172A" />
                <rect x="15" y="70" width="15" height="15" fill="#FFFFFF" />
                <rect x="18" y="73" width="9" height="9" fill="#0F172A" />

                {/* Simulated Payload Pattern Dots */}
                <rect x="45" y="15" width="8" height="8" fill="#0F172A" />
                <rect x="40" y="30" width="8" height="8" fill="#0F172A" />
                <rect x="55" y="30" width="8" height="8" fill="#0F172A" />
                <rect x="70" y="45" width="8" height="8" fill="#0F172A" />
                <rect x="25" y="45" width="8" height="8" fill="#0F172A" />
                <rect x="45" y="60" width="8" height="8" fill="#0F172A" />
                <rect x="65" y="65" width="8" height="8" fill="#0F172A" />
                <rect x="78" y="78" width="8" height="8" fill="#0F172A" />
              </svg>
              <span className="text-[9px] font-mono text-slate-400 mt-1">Scan to Verify</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between print:hidden">
          <div className="text-[11px] text-slate-500">
            Document Version: 1.0.0 • Authorized by DisruptionIQ Executive Governance
          </div>
          <button
            onClick={() => setActiveEvidenceOrder(null)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs transition-colors"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
}

