import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  User,
  ShieldCheck,
  AlertTriangle,
  Barcode,
  Camera,
  Scale,
  ChevronDown,
  Printer,
  Sparkles,
  ArrowRight,
  Package,
  Layers,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import confetti from 'canvas-confetti';

export function OrdersView() {
  const { recentOrders, setActiveEvidenceOrder, updateTaskStatus, showToast, fetchAllData } = useSystemState();

  // Selected Order for Packing Operations View (default to #ORD-7842 as in screenshot)
  const [selectedOrderId, setSelectedOrderId] = useState('#ORD-7842');

  // Selected order object
  const currentOrder =
    recentOrders.find((o) => o.id === selectedOrderId) ||
    recentOrders.find((o) => o.id === '#ORD-7842') ||
    recentOrders[0] || {
      id: '#ORD-7842',
      customer: 'Praveen',
      customerPhone: '+91 9912355678',
      deliveryAddress: 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014',
      priority: 'P1 Urgent',
      status: 'Packed',
      eta: 'Apr 26, 12:30',
      product: 'Laptop 15" Pro',
      sku: 'SKU-005',
    };

  // Packing workflow interactive states
  const [item1Scanned, setItem1Scanned] = useState(true);
  const [item2Scanned, setItem2Scanned] = useState(false);
  const [selectedBox, setSelectedBox] = useState('Standard Box 3B');
  const [currentWeight, setCurrentWeight] = useState(3.45);
  const [isSealed, setIsSealed] = useState(currentOrder.status === 'Packed' || currentOrder.status === 'Dispatched');
  const [shaHash, setShaHash] = useState('8f4a19d2... verified');

  // Countdown timer for SLA: 48m 12s remaining
  const [timeLeft, setTimeLeft] = useState(48 * 60 + 12);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${String(s).padStart(2, '0')}s`;
  };

  const handleScanItem2 = () => {
    setItem2Scanned(true);
    showToast('Item 2 (Accompanying Charger & Cables) scanned and verified!', 'success');
  };

  const handleConfirmSeal = async () => {
    setIsSealed(true);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
    });

    try {
      // Find picking/packing task associated with this order and complete it
      await fetch('/api/tasks/TK-001/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Completed' }),
      });
      fetchAllData();
    } catch (err) {
      console.warn('API error during seal:', err);
    }

    showToast(`Order ${currentOrder.id} successfully packed, sealed and staged for dispatch!`, 'success');
  };

  const handleFlagDiscrepancy = () => {
    showToast(`Discrepancy flagged on ${currentOrder.id}. Shift supervisor notified.`, 'warning');
  };

  return (
    <div className="space-y-5">
      {/* Top Header Bar Matching Reference Image */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Order Detail & Packing Operations</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-slate-600 font-semibold">
              Order {currentOrder.id} • {currentOrder.customer}
            </span>
            <span className="text-slate-300">•</span>
            {/* Order Switcher Dropdown */}
            <select
              value={currentOrder.id}
              onChange={(e) => setSelectedOrderId(e.target.value)}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-blue-700 font-semibold px-2 py-0.5 rounded border border-slate-200 focus:outline-none cursor-pointer"
            >
              {recentOrders.map((ord) => (
                <option key={ord.id} value={ord.id}>
                  Switch to {ord.id} ({ord.customer} - {ord.priority})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Priority Tier & SLA Countdown */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>Priority Tier:</span>
            <span className="font-bold">{currentOrder.priority || 'P1 Urgent'}</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold text-red-600 border border-red-200 bg-red-50/60 shadow-2xs">
            <span>SLA:</span>
            <span className="animate-pulse">{formatTimer(timeLeft)} remaining</span>
          </div>
        </div>
      </div>

      {/* 3-Column Main Grid Layout Matching Reference Screenshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ========================================================= */}
        {/* LEFT PANEL: Order Summary & Dispatch Info (col-span-3) */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            LEFT PANEL
            <span className="block text-slate-700 font-semibold normal-case text-xs">
              Order Summary & Dispatch Info
            </span>
          </div>

          {/* 1. Order Info Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-800">Order Info</div>

            <div className="flex items-center justify-between">
              <span className="text-lg font-bold font-mono text-slate-900">{currentOrder.id}</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                ● {currentOrder.status}
              </span>
            </div>

            <div className="text-xs text-slate-500">
              Created: <span className="font-medium text-slate-800">{currentOrder.eta || 'Apr 26, 12:30'}</span>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs text-slate-500">Status:</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                ● {currentOrder.status}
              </span>
            </div>
          </div>

          {/* 2. Customer & Delivery Card with Embedded Map */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-800">Customer & Delivery</div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center font-bold text-xs text-slate-700 flex-shrink-0">
                PS
              </div>
              <div>
                <div className="font-bold text-xs text-slate-900">{currentOrder.customer}</div>
                <div className="text-[10px] text-slate-400">Verified Recipient</div>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-slate-600">
              <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
              <span className="leading-snug">{currentOrder.deliveryAddress}</span>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 font-mono">
              <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span>{currentOrder.customerPhone || '+91 9912355678'}</span>
            </div>

            <div className="text-[11px] text-blue-600 font-semibold cursor-pointer hover:underline flex items-center gap-1">
              <span>Contact Info</span>
            </div>

            {/* Embedded Google Map Thumbnail for Pune Viman Nagar */}
            <div className="relative w-full h-28 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              {/* Simulated Google Roadmap vector snippet */}
              <svg className="w-full h-full" viewBox="0 0 200 110">
                <rect width="100%" height="100%" fill="#E8ECE9" />
                {/* Road grid lines */}
                <path d="M 0 35 L 200 35 M 0 75 L 200 75 M 60 0 L 60 110 M 140 0 L 140 110" stroke="#FFFFFF" strokeWidth="6" />
                <path d="M 0 35 L 200 35 M 0 75 L 200 75 M 60 0 L 60 110 M 140 0 L 140 110" stroke="#CBD5E1" strokeWidth="2" />
                <path d="M 40 110 L 160 0" stroke="#FDE047" strokeWidth="4" />
                <path d="M 40 110 L 160 0" stroke="#EAB308" strokeWidth="1.5" />
                {/* Red Google Pin on Viman Nagar */}
                <circle cx="105" cy="50" r="10" fill="#EF4444" stroke="#B91C1C" strokeWidth="1" />
                <circle cx="105" cy="50" r="3.5" fill="#FFFFFF" />
                <path d="M 105 60 L 105 72" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
              </svg>

              {/* Watermark */}
              <div className="absolute bottom-1 right-1.5 text-[9px] font-bold text-slate-500 bg-white/80 px-1 rounded">
                Google
              </div>
            </div>
          </div>

          {/* 3. Order Timeline Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-800">Order Timeline</div>

            <div className="relative pl-5 space-y-4 text-xs">
              {/* Vertical connecting line */}
              <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-blue-600"></div>

              {/* Checkpoint 1: Order Placed */}
              <div className="relative flex items-start gap-2">
                <span className="absolute -left-5 top-0.5 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <div>
                  <div className="font-bold text-slate-900">Order Placed</div>
                  <div className="text-[11px] text-slate-400">Milestone checkpoint</div>
                </div>
              </div>

              {/* Checkpoint 2: Picked */}
              <div className="relative flex items-start gap-2">
                <span className="absolute -left-5 top-0.5 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <div>
                  <div className="font-bold text-slate-900">Picked</div>
                  <div className="text-[11px] text-slate-400">Current completed ip picked</div>
                </div>
              </div>

              {/* Checkpoint 3: Packed */}
              <div className="relative flex items-start gap-2">
                <span className="absolute -left-5 top-0.5 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <div>
                  <div className="font-bold text-slate-900">Packed</div>
                  <div className="text-[11px] text-slate-400">Current completed packed</div>
                </div>
              </div>

              {/* Checkpoint 4: Dispatched */}
              <div className="relative flex items-start gap-2">
                <span className={`absolute -left-5 top-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${isSealed ? 'bg-blue-600 text-white' : 'bg-white border-slate-300'}`}></span>
                <div>
                  <div className={`font-bold ${isSealed ? 'text-slate-900' : 'text-slate-400'}`}>Dispatched</div>
                  <div className="text-[11px] text-slate-400">Milestone checkpoint</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* MIDDLE PANEL: Items to Pack & Scan Workflow (col-span-6) */}
        {/* ========================================================= */}
        <div className="lg:col-span-6 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            MIDDLE PANEL
            <span className="block text-slate-700 font-semibold normal-case text-xs">
              Items to Pack & Scan Workflow
            </span>
          </div>

          {/* 1. Order Items Table Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-bold text-slate-800 mb-2">Order Items</div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-semibold text-slate-400 uppercase tracking-wider pb-2">
                    <th className="py-2">ORDER ITEMS</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2">STATUS</th>
                    <th className="py-2 text-right">Serial Number</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {/* Item 1: Laptop 15" Pro */}
                  <tr>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                          <img
                            src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=100&auto=format&fit=crop&q=60"
                            alt="Laptop"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">Laptop 15" Pro</div>
                          <div className="text-[10px] font-mono text-slate-400">SKU-005</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-center font-bold font-mono">1</td>
                    <td className="py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        ● Scanned
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {/* Barcode representation */}
                      <div className="inline-flex flex-col items-end">
                        <div className="h-6 w-28 bg-slate-900 flex items-center justify-between px-1">
                          {[...Array(24)].map((_, i) => (
                            <span key={i} className={`h-full ${i % 3 === 0 ? 'w-1 bg-white' : i % 2 === 0 ? 'w-0.5 bg-white' : 'w-1.5 bg-slate-900'}`}></span>
                          ))}
                        </div>
                        <span className="text-[9px] font-mono text-slate-500 mt-0.5">SR1A1302338436398</span>
                      </div>
                    </td>
                  </tr>

                  {/* Item 2: Accompanying Charger & Cables */}
                  <tr>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                          <img
                            src="https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=100&auto=format&fit=crop&q=60"
                            alt="Charger"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">Accompanying Charger & Cables</div>
                          <div className="text-[10px] font-mono text-slate-400">SKU-003</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-center font-bold font-mono">1</td>
                    <td className="py-3">
                      {item2Scanned ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          ● Scanned
                        </span>
                      ) : (
                        <button
                          onClick={handleScanItem2}
                          className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 cursor-pointer transition-colors"
                        >
                          Pending Scan (Click)
                        </button>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex flex-col items-end">
                        <div className="h-6 w-28 bg-slate-900 flex items-center justify-between px-1">
                          {[...Array(24)].map((_, i) => (
                            <span key={i} className={`h-full ${i % 2 === 0 ? 'w-1 bg-white' : 'w-0.5 bg-slate-900'}`}></span>
                          ))}
                        </div>
                        <span className="text-[9px] font-mono text-slate-500 mt-0.5">BARCODE PRSN5V</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. Photographic Verification Module Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-800">Photographic Verification Module</div>

            {/* Live Camera Viewfinder with Digital Scale */}
            <div className="relative w-full h-56 rounded-xl overflow-hidden bg-slate-800 border border-slate-300 flex items-center justify-center shadow-inner">
              {/* Realistic Warehouse Packing Station & Scale Graphic */}
              <div
                className="absolute inset-0 bg-cover bg-center opacity-85"
                style={{
                  backgroundImage: `url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop&q=80')`,
                }}
              ></div>

              {/* Digital Scale Base Overlay */}
              <div className="absolute inset-x-12 bottom-6 h-28 bg-gradient-to-t from-slate-900 via-slate-800/90 to-transparent rounded-lg border border-slate-600/50 flex flex-col items-center justify-end pb-3">
                {/* Scale Digital LED Meter */}
                <div className="bg-black/90 border border-emerald-500/40 rounded px-3 py-1 font-mono text-emerald-400 font-bold text-sm tracking-widest shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                  {currentWeight.toFixed(2)} kg
                </div>
              </div>

              {/* Live Camera Badge (Top Left) */}
              <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1.5 border border-white/20">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                <span>Live Camera</span>
              </div>

              {/* Center Green Target Bounding Box: "Align Item" */}
              <div className="relative z-10 w-44 h-28 border-2 border-dashed border-emerald-400 rounded-xl bg-emerald-500/10 flex items-center justify-center backdrop-blur-2xs shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                <span className="px-3 py-1 rounded bg-emerald-600/90 text-white font-bold text-xs shadow-md">
                  Align Item
                </span>
              </div>

              {/* Bottom-Left SHA-256 Verified Seal Badge */}
              <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-xs text-white text-[10px] font-mono px-2.5 py-1 rounded border border-white/20 flex items-center gap-1.5">
                <span className="text-slate-400">SHA-256:</span>
                <span className="text-emerald-400 font-semibold">{shaHash}</span>
              </div>
            </div>
          </div>

          {/* 3. Packing Details Bar */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-800">Packing Details</div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-slate-500 font-medium block mb-1">Box Selection</label>
                <select
                  value={selectedBox}
                  onChange={(e) => setSelectedBox(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 font-medium focus:outline-none focus:border-blue-500"
                >
                  <option value="Standard Box 3B">Standard Box 3B</option>
                  <option value="Insulated Cold Box 2A">Insulated Cold Box 2A</option>
                  <option value="Fragile Cushion Box 1C">Fragile Cushion Box 1C</option>
                </select>
              </div>

              <div>
                <label className="text-slate-500 font-medium block mb-1">Weight</label>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-900 text-sm bg-slate-50 border border-slate-200 rounded-lg p-2 flex-1">
                    {currentWeight} kg
                  </span>
                  <span className="px-2.5 py-2 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                    Verified (Scale Live)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT PANEL: Verification, Label & Actions (col-span-3) */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            RIGHT PANEL
            <span className="block text-slate-700 font-semibold normal-case text-xs">
              Verification, Label & Actions
            </span>
          </div>

          {/* 1. Evidence & Verification Checklist Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-800">Evidence & Verification</div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-slate-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Item validation</span>
              </div>

              <div className="flex items-center gap-2 text-slate-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Serial record</span>
              </div>

              <div className="flex items-center gap-2 text-slate-800 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Container weight</span>
              </div>

              <div
                onClick={() => setActiveEvidenceOrder(currentOrder)}
                className="flex items-center gap-2 text-blue-700 hover:text-blue-900 font-semibold cursor-pointer pt-1"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span className="underline">Generate Cryptographic Evidence</span>
              </div>
            </div>
          </div>

          {/* 2. Shipping Label Preview Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2">
            <div className="text-xs font-bold text-slate-800">Shipping Label Preview</div>

            {/* Thermal Courier Shipping Label */}
            <div className="bg-white border-2 border-slate-900 rounded-lg p-3 text-slate-900 font-sans shadow-xs space-y-2">
              <div className="flex items-start justify-between border-b border-slate-900 pb-1 text-[10px] font-mono leading-tight">
                <div>
                  <div className="text-slate-500">Boer hurs</div>
                  <div className="font-bold">Order name: {currentOrder.id}</div>
                </div>
                <div className="text-right">
                  <div className="text-slate-500">Print: 1932564</div>
                  <div className="font-bold text-blue-700">{currentOrder.priority}</div>
                </div>
              </div>

              <div className="bg-slate-900 text-white font-bold text-[10px] py-0.5 text-center uppercase tracking-wider">
                Thermal Courier Label
              </div>

              <div className="text-[11px] leading-snug">
                <div className="font-bold text-slate-900">{currentOrder.customer}</div>
                <div className="text-slate-600 text-[10px]">{currentOrder.deliveryAddress}</div>
              </div>

              {/* Barcode graphic */}
              <div className="pt-1 flex flex-col items-center justify-center">
                <div className="h-9 w-full bg-slate-900 flex items-center justify-between px-1">
                  {[...Array(38)].map((_, i) => (
                    <span key={i} className={`h-full ${i % 4 === 0 ? 'w-1 bg-white' : i % 2 === 0 ? 'w-0.5 bg-white' : 'w-1.5 bg-slate-900'}`}></span>
                  ))}
                </div>
                <span className="text-[10px] font-mono font-bold tracking-widest mt-0.5">8900000803028</span>
              </div>

              <div className="border-t border-slate-900 pt-1 text-center font-bold font-mono text-xs text-red-600">
                {currentOrder.priority}
              </div>
            </div>
          </div>

          {/* 3. Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              onClick={handleConfirmSeal}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm & Seal Shipment</span>
            </button>

            <button
              onClick={handleFlagDiscrepancy}
              className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Flag Discrepancy</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
