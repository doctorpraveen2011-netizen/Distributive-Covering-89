import React, { useState, useEffect, useRef } from 'react';
import {
  Factory,
  MapPin,
  Clock,
  Truck,
  Box,
  Eye,
  ChevronDown,
  Activity,
  ArrowUpRight,
  Barcode,
  Flag,
  FileText,
  User,
  CheckCircle2,
  AlertTriangle,
  X,
  Maximize2,
  Info,
  ShieldCheck,
  Zap,
  Globe,
  Radio,
  Flame,
  Layers,
  Compass,
  Cpu,
  Sliders,
  Check,
  Search,
  Crosshair,
  RefreshCw,
  Phone,
  Plus,
  Play,
  Pause,
  Volume2,
  ExternalLink,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { SYNTHETIC_SUPPLIERS } from '../../services/syntheticSuppliers';
import L from 'leaflet';

export function SuppliersView() {
  const { showToast } = useSystemState();

  // All synthetic suppliers
  const [suppliersList, setSuppliersList] = useState(SYNTHETIC_SUPPLIERS);

  // Selected supplier code (defaults to SUP-01 / Gujarat Chem as in reference image)
  const [selectedSupplierId, setSelectedSupplierId] = useState('SUP-01');

  // Active supplier object
  const activeSupplier =
    suppliersList.find((s) => s.id === selectedSupplierId || s.code === selectedSupplierId) ||
    suppliersList[0];

  // Prediction Category Filter: 'ALL' | 'P1' | 'P2' | 'P3'
  const [selectedPredictionFilter, setSelectedPredictionFilter] = useState('ALL');

  // Search keyword for purchase orders
  const [searchQuery, setSearchQuery] = useState('');

  // Status Filter for POs
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Active Purchase Orders state (dynamic, allows issuing emergency POs, checking, and updating)
  const [purchaseOrders, setPurchaseOrders] = useState(activeSupplier.activePurchaseOrders);

  // Interactive Compliance Checks state
  const [complianceChecks, setComplianceChecks] = useState(activeSupplier.complianceChecks);

  // Terminal Satellite Recon Mode Toggles (matching the computer monitor image)
  const [isThermalActive, setIsThermalActive] = useState(true);
  const [isWireframeActive, setIsWireframeActive] = useState(true);
  const [isSimulatingMovement, setIsSimulatingMovement] = useState(true);

  // Dynamic Terminal Targets (Simulated moving objects on Supplier Terminal Apron)
  const [terminalTargets, setTerminalTargets] = useState([
    { id: 'P_01', type: 'FORKLIFT', label: 'P_01: MOVING [FORKLIFT / TRANSLOADER]', x: 46, y: 50, heading: 'NE', temp: '38.4°C', status: 'ACTIVE' },
    { id: 'P_02', type: 'STATIONARY', label: 'P_02: STATIONARY [PALLET DOCK 3]', x: 64, y: 36, heading: 'N', temp: '21.5°C', status: 'STAGING' },
    { id: 'T_09', type: 'DOCKED_TRUCK', label: 'T_09: DOCKED [BLUEDART LINEHAUL]', x: 76, y: 46, heading: 'W', temp: '42.1°C', status: 'LOADING' },
    { id: 'P_04', type: 'WALKING', label: 'P_04: WALKING [QC INSPECTOR]', x: 32, y: 64, heading: 'SE', temp: '36.8°C', status: 'PATROL' },
  ]);

  // Loading states
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Delay Escalation Alert Banner state
  const [activeEscalation, setActiveEscalation] = useState(null);

  // Emergency PO Confirmation state
  const [emergencyPoIssued, setEmergencyPoIssued] = useState(false);

  // Transit Acknowledged state
  const [transitAcknowledged, setTransitAcknowledged] = useState(false);

  // New PO Modal state
  const [isNewPoModalOpen, setIsNewPoModalOpen] = useState(false);
  const [newPoForm, setNewPoForm] = useState({
    item: 'Paracetamol API Grade (5,000 kg)',
    qty: '5,000 kg',
    carrier: 'BlueDart Logistics',
    destination: 'Mumbai Bhiwandi Hub (BOM-02)',
    predictionUrgency: 'P1 Urgent',
  });

  // Re-sync states when active supplier changes
  useEffect(() => {
    setPurchaseOrders(activeSupplier.activePurchaseOrders);
    setComplianceChecks(activeSupplier.complianceChecks);
    setActiveEscalation(null);
    setEmergencyPoIssued(false);
    setTransitAcknowledged(false);
  }, [selectedSupplierId]);

  // Periodic Movement Simulation (Drifting targets across terminal apron)
  useEffect(() => {
    if (!isSimulatingMovement) return;

    const interval = setInterval(() => {
      setTerminalTargets((prev) =>
        prev.map((t) => {
          if (t.type === 'STATIONARY' || t.type === 'DOCKED_TRUCK') return t;
          const deltaX = (Math.random() - 0.5) * 2.5;
          const deltaY = (Math.random() - 0.5) * 2.5;
          return {
            ...t,
            x: Math.min(85, Math.max(15, t.x + deltaX)),
            y: Math.min(85, Math.max(15, t.y + deltaY)),
          };
        })
      );
    }, 2000);

    return () => clearInterval(interval);
  }, [isSimulatingMovement]);

  // =========================================================================
  // LEAFLET MAP REFERENCES:
  // 1. Goods Transit Normal Google Road Map (Right Panel)
  // 2. Terminal Vision & Satellite Mapping Recon Deck (Central Workspace)
  // =========================================================================
  const goodsMapContainerRef = useRef(null);
  const goodsMapInstanceRef = useRef(null);
  const goodsRoutePolylineRef = useRef(null);
  const goodsTruckMarkerRef = useRef(null);

  const terminalVisionMapRef = useRef(null);
  const terminalVisionInstanceRef = useRef(null);

  // 1. Initialize Map 1: Goods Transit Normal Road Map (Right Panel)
  useEffect(() => {
    if (!goodsMapContainerRef.current) return;

    const truckPos = activeSupplier.currentTruckCoords || [20.3700, 72.9100];
    const originPos = activeSupplier.originCoords || [23.0225, 72.5714];
    const destPos = activeSupplier.destinationCoords || [19.2812, 73.0583];

    if (!goodsMapInstanceRef.current) {
      const map = L.map(goodsMapContainerRef.current, {
        center: truckPos,
        zoom: 7,
        zoomControl: false,
        attributionControl: false,
      });

      // Google Maps Standard Road Tile Layer (lyrs=m)
      L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
        maxZoom: 19,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);

      // Route Waypoints Polyline
      const latlngs = activeSupplier.transitWaypoints.map((w) => w.coords);
      const polyline = L.polyline(latlngs, {
        color: '#2563EB',
        weight: 4,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
      goodsRoutePolylineRef.current = polyline;

      // Origin Pin (Green)
      const originIcon = L.divIcon({
        className: 'custom-origin-pin',
        html: `<div style="background:#10B981; color:white; font-size:10px; font-weight:bold; padding:2px 6px; border-radius:6px; box-shadow:0 2px 6px rgba(0,0,0,0.3); border:2px solid white; white-space:nowrap; display:flex; align-items:center; gap:3px;">
          <span>●</span> <span>${activeSupplier.name.split(' ')[0]}</span>
        </div>`,
        iconSize: [110, 24],
        iconAnchor: [55, 12],
      });
      L.marker(originPos, { icon: originIcon }).addTo(map);

      // Destination Pin (Red)
      const destIcon = L.divIcon({
        className: 'custom-dest-pin',
        html: `<div style="background:#EF4444; color:white; font-size:10px; font-weight:bold; padding:2px 6px; border-radius:6px; box-shadow:0 2px 6px rgba(0,0,0,0.3); border:2px solid white; white-space:nowrap;">
          <span>to HUBs</span>
        </div>`,
        iconSize: [60, 24],
        iconAnchor: [30, 12],
      });
      L.marker(destPos, { icon: destIcon }).addTo(map);

      // Live In-Transit Truck Marker
      const truckIcon = L.divIcon({
        className: 'custom-truck-pin',
        html: `<div style="background:#1E40AF; color:white; padding:4px 8px; border-radius:8px; box-shadow:0 0 12px rgba(37,99,235,0.7); border:2px solid white; display:flex; align-items:center; gap:4px; font-size:10px; font-weight:bold; white-space:nowrap;">
          <span style="display:inline-block; width:6px; height:6px; border-radius:50%; background:#60A5FA; animation:ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>
          <span>TRK-2940 (68 km/h)</span>
        </div>`,
        iconSize: [130, 26],
        iconAnchor: [65, 13],
      });
      const truckMarker = L.marker(truckPos, { icon: truckIcon }).addTo(map);
      goodsTruckMarkerRef.current = truckMarker;

      goodsMapInstanceRef.current = map;
    } else {
      goodsMapInstanceRef.current.invalidateSize();
      goodsMapInstanceRef.current.flyTo(truckPos, 7, { duration: 1 });
      if (goodsTruckMarkerRef.current) {
        goodsTruckMarkerRef.current.setLatLng(truckPos);
      }
      if (goodsRoutePolylineRef.current) {
        goodsRoutePolylineRef.current.setLatLngs(activeSupplier.transitWaypoints.map((w) => w.coords));
      }
    }
  }, [activeSupplier.id]);

  // 2. Initialize Map 2: Terminal Vision & Satellite Mapping Recon Deck (Central Workspace)
  useEffect(() => {
    if (!terminalVisionMapRef.current) return;
    const originPos = activeSupplier.originCoords || [23.0225, 72.5714];

    if (!terminalVisionInstanceRef.current) {
      const map = L.map(terminalVisionMapRef.current, {
        center: originPos,
        zoom: 17,
        zoomControl: false,
        attributionControl: false,
      });

      // Google Satellite Tile Layer (lyrs=s)
      L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
        maxZoom: 20,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);

      terminalVisionInstanceRef.current = map;
    } else {
      terminalVisionInstanceRef.current.invalidateSize();
      terminalVisionInstanceRef.current.flyTo(originPos, 17, { duration: 1.2 });
    }
  }, [activeSupplier.id]);

  // 1. Issue Emergency PO Action
  const handleIssueEmergencyPO = async () => {
    setIsActionLoading(true);
    try {
      await fetch('/api/suppliers/emergency-po', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplierId: activeSupplier.id,
          item: 'Expedited Critical Reorder Batch (Air Clearance)',
        }),
      }).catch(() => {});

      const newPoNumber = `PO-${Math.floor(9890 + Math.random() * 90)}`;
      const newPO = {
        poNumber: newPoNumber,
        item: 'Emergency Active Ingredient Replenishment (Batch Exp.)',
        status: 'Dispatched (Priority Expedited)',
        progress: 82,
        eta: '18 hours',
        transportMetrics: 'Emergency Air Freight Allocated • ETA: 18h',
        barcode: `${newPoNumber}-EMERGENCY-AIR`,
        carrier: 'BlueDart Air Cargo',
        vehicle: 'GJ-01-EXP-900',
        driver: 'Kishore Parmar',
        checked: true,
        predictionRisk: 'P1 Urgent',
        predictedAlert: 'Expedited Flight Departure Cleared (Ahmedabad Airport)',
        isNew: true,
      };

      setPurchaseOrders((prev) => [newPO, ...prev]);
      setEmergencyPoIssued(true);
      showToast(
        `Emergency PO ${newPoNumber} transmitted to ${activeSupplier.name}. Priority Linehaul booked!`,
        'success'
      );
    } finally {
      setIsActionLoading(false);
    }
  };

  // 2. Acknowledge Transit Action
  const handleAcknowledgeTransit = async () => {
    setIsActionLoading(true);
    try {
      await fetch('/api/suppliers/acknowledge-transit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ supplierId: activeSupplier.id, poNumber: 'PO-9801' }),
      }).catch(() => {});

      // Visibly advance top PO status
      setPurchaseOrders((prev) =>
        prev.map((po, idx) =>
          idx === 0
            ? {
                ...po,
                status: 'Transit Confirmed (Gate Clearance Approved)',
                transportMetrics: 'Gate #04 Passed • Speed: 72 km/h • On Track',
                progress: 80,
              }
            : po
        )
      );

      setTransitAcknowledged(true);
      showToast(
        `Transit telemetry acknowledged. Gate clearance validated for linehaul cargo.`,
        'success'
      );
    } finally {
      setIsActionLoading(false);
    }
  };

  // 3. Escalate Delay / Hold Action
  const handleEscalateDelay = async () => {
    setIsActionLoading(true);
    try {
      await fetch('/api/suppliers/escalate-delay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplierId: activeSupplier.id,
          reason: 'Highway Bottleneck / ASN Delay Predicted',
        }),
      }).catch(() => {});

      setActiveEscalation({
        supplier: activeSupplier.name,
        reason: 'Predicted +3.4h Route Variance on Vapi Corridor',
        action: 'Vendor notified • Regional buffer inventory allocated',
        timestamp: 'Just now',
      });

      // Mark first PO as Delayed/Safety Hold
      setPurchaseOrders((prev) =>
        prev.map((po, idx) =>
          idx === 0
            ? {
                ...po,
                status: 'Safety Hold - Delay Escalated',
                predictedAlert: 'Escalation Active: Safety Hold Enforced',
              }
            : po
        )
      );

      showToast(
        `Delay escalation logged for ${activeSupplier.name}. Alternate supplier buffer reserved.`,
        'warning'
      );
    } finally {
      setIsActionLoading(false);
    }
  };

  // Resolve Escalation
  const handleResolveEscalation = () => {
    setActiveEscalation(null);
    setPurchaseOrders((prev) =>
      prev.map((po, idx) =>
        idx === 0
          ? {
              ...po,
              status: 'Dispatched (ASN Confirmed)',
              predictedAlert: 'Normal Transit Resumed',
            }
          : po
      )
    );
    showToast(`Escalation resolved for ${activeSupplier.name}. Normal procurement flow restored.`, 'success');
  };

  // Toggle Compliance Check Item
  const handleToggleCompliance = (id) => {
    setComplianceChecks((prev) =>
      prev.map((c) => (c.id === id ? { ...c, verified: !c.verified, timestamp: 'Just now' } : c))
    );
    showToast(`Updated compliance checklist item. Cryptographic audit log updated.`, 'info');
  };

  // Toggle PO Checkbox
  const handleTogglePoCheck = (poNumber) => {
    setPurchaseOrders((prev) =>
      prev.map((po) => (po.poNumber === poNumber ? { ...po, checked: !po.checked } : po))
    );
  };

  // Save New PO Modal
  const handleCreateNewPO = () => {
    const poNum = `PO-${Math.floor(9860 + Math.random() * 120)}`;
    const created = {
      poNumber: poNum,
      item: `${newPoForm.item} (${newPoForm.qty})`,
      status: 'In Production',
      progress: 25,
      eta: '2.0 days',
      transportMetrics: `Carrier: ${newPoForm.carrier} • Dest: ${newPoForm.destination}`,
      barcode: `${poNum}-AUTO-ASN-GEN`,
      carrier: newPoForm.carrier,
      checked: true,
      predictionRisk: newPoForm.predictionUrgency,
      predictedAlert: 'Automated ASN Invariant Enforced',
      isNew: true,
    };

    setPurchaseOrders((prev) => [created, ...prev]);
    setIsNewPoModalOpen(false);
    showToast(`Purchase order ${poNum} created successfully!`, 'success');
  };

  // Filter Purchase Orders based on Prediction Category, Search Query, and Status
  const filteredSuppliers = suppliersList.filter((sup) => {
    if (selectedPredictionFilter === 'ALL') return true;
    if (selectedPredictionFilter === 'P1') return sup.predictionCategory.includes('P1');
    if (selectedPredictionFilter === 'P2') return sup.predictionCategory.includes('P2');
    if (selectedPredictionFilter === 'P3') return sup.predictionCategory.includes('P3');
    return true;
  });

  const filteredOrders = purchaseOrders.filter((po) => {
    const matchesSearch =
      po.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      po.item.toLowerCase().includes(searchQuery.toLowerCase()) ||
      po.status.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL'
        ? true
        : statusFilter === 'DISPATCHED'
        ? po.status.toLowerCase().includes('dispatched')
        : statusFilter === 'PRODUCTION'
        ? po.status.toLowerCase().includes('production')
        : true;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4 pt-1">
      {/* ========================================================= */}
      {/* TOP HEADER: Title, Subtitle & Action Button               */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Supplier Ecosystem & Upstream Purchase Orders
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Vendor lead-time reliability, ASN telemetry, and contract SLA compliance monitoring
          </p>
        </div>

        <button
          onClick={handleIssueEmergencyPO}
          disabled={isActionLoading}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          <span>+ Issue Emergency PO to {activeSupplier.name.split(' ')[0]}</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* PREDICTION CATEGORY FILTER TOOLBAR                        */}
      {/* (User requested: Work based on a prediction category)     */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold text-slate-800">Prediction Category:</span>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'ALL', label: 'All Predictions (6)', color: 'blue' },
              { id: 'P1', label: '⚡ P1 Disruption Imminent (3)', color: 'rose' },
              { id: 'P2', label: '⚠️ P2 Lead-Time Variance (2)', color: 'amber' },
              { id: 'P3', label: '✓ P3 On-Schedule Stable (1)', color: 'emerald' },
            ].map((cat) => {
              const isActive = selectedPredictionFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedPredictionFilter(cat.id);
                    const matching = suppliersList.filter((s) => {
                      if (cat.id === 'ALL') return true;
                      if (cat.id === 'P1') return s.predictionCategory.includes('P1');
                      if (cat.id === 'P2') return s.predictionCategory.includes('P2');
                      if (cat.id === 'P3') return s.predictionCategory.includes('P3');
                      return true;
                    });
                    if (matching.length > 0 && !matching.some((m) => m.id === activeSupplier.id)) {
                      setSelectedSupplierId(matching[0].id);
                    }
                  }}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Prediction Delta Pill */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-500">Predicted Arrival Delta:</span>
          <span
            className={`font-bold px-2 py-0.5 rounded border ${
              activeSupplier.riskLevel === 'critical'
                ? 'bg-rose-50 text-rose-700 border-rose-300'
                : activeSupplier.riskLevel === 'warning'
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-emerald-50 text-emerald-700 border-emerald-300'
            }`}
          >
            {activeSupplier.predictedArrivalVariance}
          </span>
        </div>
      </div>

      {/* Delay Escalation Alert Banner if active */}
      {activeEscalation && (
        <div className="bg-rose-50 border-2 border-rose-500 rounded-xl p-3.5 shadow-md text-rose-900 flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-600 animate-bounce flex-shrink-0" />
            <div>
              <div className="text-xs font-bold text-rose-800">
                ⚠️ VENDOR DELAY ESCALATED: {activeEscalation.supplier}
              </div>
              <div className="text-[11px] text-rose-700">
                {activeEscalation.reason} • {activeEscalation.action}
              </div>
            </div>
          </div>
          <button
            onClick={handleResolveEscalation}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            Resolve Escalation
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3-COLUMN MAIN WORKSPACE (MATCHING USER SCREENSHOT)        */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ========================================================= */}
        {/* LEFT PANEL: Supplier Profiling & Risk metrics (col-span-3) */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            LEFT PANEL
            <span className="block text-slate-700 font-semibold normal-case text-xs">
              Supplier Profiling & Risk metrics
            </span>
          </div>

          {/* Card 1: Supplier Profile */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            {/* Supplier Selector Dropdown */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Select Active Supplier</label>
              <select
                value={activeSupplier.id}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="w-full text-xs font-bold bg-slate-50 border border-slate-200 hover:border-blue-400 text-slate-900 px-2.5 py-1.5 rounded-lg focus:outline-none cursor-pointer"
              >
                {filteredSuppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.location})
                  </option>
                ))}
              </select>
            </div>

            {/* Profile badge & details */}
            <div className="flex items-start gap-2.5 pt-1">
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center font-bold text-xs flex-shrink-0">
                <Factory className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-slate-400 font-bold block leading-none">
                  {activeSupplier.code}
                </span>
                <div className="font-extrabold text-sm text-slate-900 mt-1 leading-tight">
                  {activeSupplier.name}
                </div>
              </div>
            </div>

            <div className="space-y-1 text-xs text-slate-600 pt-1">
              <div>
                Category: <span className="font-semibold text-slate-800">{activeSupplier.category}</span>
              </div>
              <div>
                Location: <span className="font-medium text-slate-800">{activeSupplier.location}</span>
              </div>
              <div>
                Contact Lead:{' '}
                <span className="text-slate-800 font-medium">
                  {activeSupplier.contactLead} ({activeSupplier.phone})
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Procurement Metrics (Spend & Contract Value) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-800">
              Procurement Metrics
              <span className="block text-[11px] font-normal text-slate-500">
                Overall Spend & Contract Value
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              {/* Overall Spend */}
              <div className="space-y-1">
                <span className="text-[10px] font-semibold text-slate-400 block">Overall Spend &</span>
                <span className="font-bold text-slate-900 font-mono text-xs block">
                  {activeSupplier.overallSpend}
                </span>
                {/* Sparkline curve */}
                <div className="w-full h-7">
                  <svg viewBox="0 0 100 28" className="w-full h-full">
                    <path
                      d="M 0 20 Q 20 8, 40 22 T 80 10 T 100 15"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              </div>

              {/* Contract Spend */}
              <div className="space-y-1">
                <span className="text-[10px] font-semibold text-slate-400 block">Contract Spend</span>
                <span className="font-bold text-slate-900 font-mono text-xs block">
                  {activeSupplier.contractSpend}
                </span>
                {/* Sparkline curve */}
                <div className="w-full h-7">
                  <svg viewBox="0 0 100 28" className="w-full h-full">
                    <path
                      d="M 0 22 Q 25 15, 50 18 T 75 8 T 100 12"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Active Timeline / History Tracker */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-800">Active Timeline/History Tracker</div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-600">SLA Adherence: <b>{activeSupplier.slaCurrent}</b></span>
                <span className="text-slate-600">SLA Adherence: <b>{activeSupplier.slaCurrent}</b></span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-semibold block">Past SLAs</span>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden flex">
                  <div className="bg-blue-600 h-full rounded-full" style={{ width: '98%' }}></div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                <span>SLA Adherence: {activeSupplier.slaPast}</span>
                <span>SLA Adherence: {activeSupplier.slaCurrent}</span>
              </div>
            </div>
          </div>

          {/* Card 4: Supply Chain Vulnerability & Risk Alerts */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="text-xs font-bold text-slate-800">
              Supply Chain Vulnerability & Risk Alerts
              <span className="block text-[11px] font-normal text-slate-500">
                Real-time feedback loop
              </span>
            </div>

            <div className="space-y-2.5 pt-1 text-xs">
              {/* Row 1: Indicators */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-600">Indicators</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {activeSupplier.riskIndicators.indicatorsPct}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${activeSupplier.riskIndicators.indicatorsPct}%` }}
                  ></div>
                </div>
              </div>

              {/* Row 2: Risk Alert */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1 text-slate-700">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    <span>Risk Alert</span>
                  </div>
                  <span className="font-mono font-bold text-amber-700">
                    {activeSupplier.riskIndicators.riskAlertPct}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-amber-400 h-full rounded-full"
                    style={{ width: `${activeSupplier.riskIndicators.riskAlertPct}%` }}
                  ></div>
                </div>
              </div>

              {/* Row 3: Vulnerability */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1 text-slate-700">
                    <Flag className="w-3.5 h-3.5 text-rose-500" />
                    <span>Vulnerability</span>
                  </div>
                  <span className="font-mono font-bold text-rose-700">
                    {activeSupplier.riskIndicators.vulnerabilityPct}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-rose-500 h-full rounded-full"
                    style={{ width: `${activeSupplier.riskIndicators.vulnerabilityPct}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* CENTRAL WORKSPACE: PO Workflow & Live Terminal Recon      */}
        {/* (Sample images replaced with Satellite Mapping & Terminal Vision) */}
        {/* ========================================================= */}
        <div className="lg:col-span-6 space-y-4">
          {/* Card 1: Purchase Order Workflow & Fulfillment Tracking */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  CENTRAL WORKSPACE
                </div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Purchase Order Workflow & Fulfillment Tracking
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {activeSupplier.reliability} Reliability
                </span>
                <span className="text-[11px] text-slate-500 font-semibold">
                  Lead Time: {activeSupplier.leadTimeText}
                </span>
              </div>
            </div>

            {/* Search & Sort Filters Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Search search/filters for current active PO...  Ctrl+K"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-blue-400 font-medium"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-slate-700 text-xs px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer"
                >
                  <option value="ALL">Sort by: Filter ∨</option>
                  <option value="DISPATCHED">Dispatched (ASN Confirmed)</option>
                  <option value="PRODUCTION">In Production</option>
                </select>

                <button
                  onClick={() => setIsNewPoModalOpen(true)}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 transition-colors cursor-pointer"
                >
                  Filters ∨
                </button>
              </div>
            </div>

            {/* Table Header Columns */}
            <div className="grid grid-cols-12 gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 pt-2 border-t border-slate-100 px-1">
              <div className="col-span-5 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={purchaseOrders.every((p) => p.checked)}
                  onChange={() => {
                    const allChecked = purchaseOrders.every((p) => p.checked);
                    setPurchaseOrders((prev) => prev.map((p) => ({ ...p, checked: !allChecked })));
                  }}
                  className="rounded border-slate-300 text-blue-600 cursor-pointer"
                />
                <span>Active Purchase Orders</span>
              </div>
              <div className="col-span-3">Status</div>
              <div className="col-span-2">Transport Metrics</div>
              <div className="col-span-2 text-right">Barcodes</div>
            </div>

            {/* Active PO Rows */}
            <div className="space-y-3 pt-1">
              {filteredOrders.map((po) => (
                <div
                  key={po.poNumber}
                  className={`border rounded-xl p-3 text-xs transition-all ${
                    po.isNew
                      ? 'bg-blue-50/80 border-blue-300 shadow-xs ring-1 ring-blue-300'
                      : po.checked
                      ? 'bg-white border-blue-200 shadow-2xs hover:border-blue-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="grid grid-cols-12 gap-2 items-center">
                    {/* Column 1: PO Number & Item */}
                    <div className="col-span-5 flex items-start gap-2">
                      <input
                        type="checkbox"
                        checked={po.checked || false}
                        onChange={() => handleTogglePoCheck(po.poNumber)}
                        className="rounded border-slate-300 text-blue-600 mt-1 cursor-pointer"
                      />
                      <div>
                        <div className="font-bold text-slate-900 font-mono text-[11px] flex items-center gap-1.5">
                          <span>{po.poNumber}:</span>
                          <span className="font-sans font-semibold text-slate-800">{po.item}</span>
                        </div>
                        {po.isNew && (
                          <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-bold bg-blue-100 text-blue-800 border border-blue-200 mt-0.5">
                            ★ Just Issued
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Column 2: Status Badge */}
                    <div className="col-span-3">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          po.status.includes('Safety Hold')
                            ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse'
                            : po.status.includes('Confirmed') || po.status.includes('Approved')
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-teal-50 text-teal-800 border-teal-200'
                        }`}
                      >
                        {po.status}
                      </span>
                    </div>

                    {/* Column 3: Transport Metrics */}
                    <div className="col-span-2 text-[10px] text-slate-600">
                      <div className="font-semibold text-slate-800 leading-tight">
                        {po.status.includes('Dispatched') ? 'Vehicle Dispatch:' : 'Estimated Packaging:'}
                      </div>
                      <div className="text-slate-500 font-mono">ETA: {po.eta}</div>
                      <div className="flex items-center gap-1 text-emerald-600 font-bold mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>Status</span>
                      </div>
                    </div>

                    {/* Column 4: Barcode SVG */}
                    <div className="col-span-2 flex flex-col items-end">
                      <span className="text-[9px] text-slate-400 font-mono">Barcodes</span>
                      <svg viewBox="0 0 100 24" className="w-24 h-6 mt-0.5">
                        <rect x="2" y="0" width="3" height="24" fill="#1E293B" />
                        <rect x="7" y="0" width="1" height="24" fill="#1E293B" />
                        <rect x="10" y="0" width="4" height="24" fill="#1E293B" />
                        <rect x="16" y="0" width="2" height="24" fill="#1E293B" />
                        <rect x="20" y="0" width="5" height="24" fill="#1E293B" />
                        <rect x="27" y="0" width="2" height="24" fill="#1E293B" />
                        <rect x="31" y="0" width="1" height="24" fill="#1E293B" />
                        <rect x="34" y="0" width="3" height="24" fill="#1E293B" />
                        <rect x="39" y="0" width="4" height="24" fill="#1E293B" />
                        <rect x="45" y="0" width="1" height="24" fill="#1E293B" />
                        <rect x="48" y="0" width="6" height="24" fill="#1E293B" />
                        <rect x="56" y="0" width="2" height="24" fill="#1E293B" />
                        <rect x="60" y="0" width="4" height="24" fill="#1E293B" />
                        <rect x="66" y="0" width="1" height="24" fill="#1E293B" />
                        <rect x="69" y="0" width="3" height="24" fill="#1E293B" />
                        <rect x="74" y="0" width="5" height="24" fill="#1E293B" />
                        <rect x="81" y="0" width="2" height="24" fill="#1E293B" />
                        <rect x="85" y="0" width="4" height="24" fill="#1E293B" />
                        <rect x="91" y="0" width="2" height="24" fill="#1E293B" />
                        <rect x="95" y="0" width="3" height="24" fill="#1E293B" />
                      </svg>
                    </div>
                  </div>

                  {/* Progress Bar & ETA Sub-row */}
                  <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-3 text-[10px]">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between text-slate-500 font-medium">
                        <span>Progress tracking</span>
                        <span className="font-mono font-bold text-slate-700">ETA: {po.eta}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            po.status.includes('Confirmed') ? 'bg-blue-600' : 'bg-teal-500'
                          }`}
                          style={{ width: `${po.progress}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] text-blue-600 font-semibold cursor-pointer hover:underline flex items-center gap-0.5">
                        <span>Tracking informed</span>
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom PO Controls */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsNewPoModalOpen(true)}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Issue New PO</span>
              </button>

              <button
                onClick={() => setIsNewPoModalOpen(true)}
                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg border border-emerald-300 transition-all cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Issue New PO</span>
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* CARD 2: TERMINAL VISION & SATELLITE MAPPING RECON DECK    */}
          {/* (Replaces sample image with live Google Satellite & HUD)  */}
          {/* ========================================================= */}
          <div className="bg-slate-950 rounded-xl border border-slate-700/80 overflow-hidden shadow-xl text-white space-y-0 relative">
            {/* Top Tactical Google Maps Search Bar & Controls */}
            <div className="bg-slate-900/90 backdrop-blur-md px-3.5 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center">
                  <Globe className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5 font-mono">
                    <span>{activeSupplier.name}</span>
                    <span className="text-[10px] text-cyan-400 bg-cyan-950 px-1.5 py-0.2 rounded border border-cyan-800">
                      TERMINAL SATELLITE 3D MESH
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {activeSupplier.originCoords[0].toFixed(4)}° N, {activeSupplier.originCoords[1].toFixed(4)}° E • ELEVATION: 54m • AZIMUTH: 184°
                  </div>
                </div>
              </div>

              {/* Mode Pills: Thermal IR | 3D Wireframe | Movement: Live */}
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  onClick={() => setIsThermalActive(!isThermalActive)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    isThermalActive
                      ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-300 shadow-xs'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  <Flame className="w-3 h-3" />
                  <span>Thermal IR</span>
                </button>

                <button
                  onClick={() => setIsWireframeActive(!isWireframeActive)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    isWireframeActive
                      ? 'bg-cyan-500 text-slate-950 ring-2 ring-cyan-300 shadow-xs'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>3D Wireframe</span>
                </button>

                <button
                  onClick={() => setIsSimulatingMovement(!isSimulatingMovement)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    isSimulatingMovement
                      ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Radio className="w-3 h-3 animate-pulse" />
                  <span>{isSimulatingMovement ? 'Movement: Live' : 'Movement: Paused'}</span>
                </button>
              </div>
            </div>

            {/* Tactical Google Maps Canvas Workspace */}
            <div className="relative w-full h-[360px] bg-slate-950 overflow-hidden">
              {/* 1. Underlying Real Google Maps Satellite View */}
              <div ref={terminalVisionMapRef} className="w-full h-full z-0 opacity-80 filter contrast-125"></div>

              {/* 2. 3D Wireframe Building Mesh Overlay (SVG) */}
              {isWireframeActive && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 600 360">
                  <defs>
                    <linearGradient id="supWireframeGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#00F0FF" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0.8" />
                    </linearGradient>
                  </defs>

                  {/* 3D Isometric Building Roof Polygonal Mesh */}
                  <polygon
                    points="140,80 440,70 540,160 220,180"
                    fill="rgba(6, 182, 212, 0.08)"
                    stroke="url(#supWireframeGrad)"
                    strokeWidth="2"
                    strokeDasharray="4 2"
                  />
                  <line x1="140" y1="80" x2="140" y2="240" stroke="#00F0FF" strokeWidth="2" />
                  <line x1="440" y1="70" x2="440" y2="230" stroke="#00F0FF" strokeWidth="2" />
                  <line x1="540" y1="160" x2="540" y2="300" stroke="#00F0FF" strokeWidth="2" />
                  <line x1="220" y1="180" x2="220" y2="320" stroke="#00F0FF" strokeWidth="2" />
                  <line x1="140" y1="240" x2="220" y2="320" stroke="#00F0FF" strokeWidth="2" />
                  <line x1="220" y1="320" x2="540" y2="300" stroke="#00F0FF" strokeWidth="2" />

                  {/* Loading Dock Doors Wireframe Outlines */}
                  <rect x="230" y="270" width="30" height="42" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" strokeWidth="1.5" />
                  <text x="245" y="265" textAnchor="middle" fill="#10B981" fontSize="8" fontFamily="monospace">BAY-01</text>

                  <rect x="270" y="268" width="30" height="42" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" strokeWidth="1.5" />
                  <text x="285" y="263" textAnchor="middle" fill="#10B981" fontSize="8" fontFamily="monospace">BAY-02</text>

                  <rect x="310" y="265" width="32" height="44" fill="rgba(37, 99, 235, 0.3)" stroke="#38BDF8" strokeWidth="2" />
                  <text x="326" y="260" textAnchor="middle" fill="#38BDF8" fontSize="8" fontWeight="bold" fontFamily="monospace">BAY-03</text>

                  <rect x="350" y="263" width="32" height="44" fill="rgba(37, 99, 235, 0.3)" stroke="#38BDF8" strokeWidth="2" />
                  <text x="366" y="258" textAnchor="middle" fill="#38BDF8" fontSize="8" fontWeight="bold" fontFamily="monospace">BAY-04</text>

                  {/* Ground Perimeter Grid Lines */}
                  <line x1="80" y1="340" x2="580" y2="340" stroke="#00F0FF" strokeWidth="1" strokeDasharray="6 4" opacity="0.6" />
                  <line x1="120" y1="310" x2="570" y2="310" stroke="#00F0FF" strokeWidth="1" strokeDasharray="6 4" opacity="0.4" />
                </svg>
              )}

              {/* 3. Thermal IR Heatmap Blobs Overlay */}
              {isThermalActive && (
                <div className="absolute inset-0 pointer-events-none z-10">
                  {terminalTargets.map((t) => (
                    <div
                      key={t.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-out"
                      style={{ left: `${t.x}%`, top: `${t.y}%` }}
                    >
                      <div
                        className="w-24 h-24 rounded-full opacity-70 animate-pulse pointer-events-none"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(239,68,68,0.9) 0%, rgba(245,158,11,0.6) 35%, rgba(16,185,129,0.3) 65%, rgba(59,130,246,0) 100%)',
                          filter: 'blur(8px)',
                        }}
                      ></div>
                    </div>
                  ))}
                </div>
              )}

              {/* 4. Interactive Target Markers & Reticles */}
              <div className="absolute inset-0 z-20 pointer-events-auto">
                {terminalTargets.map((t) => (
                  <div
                    key={t.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-out cursor-pointer group"
                    style={{ left: `${t.x}%`, top: `${t.y}%` }}
                    onClick={() => showToast(`Tactical Lock on ${t.label} (Temp: ${t.temp})`, 'info')}
                  >
                    <div className="relative flex flex-col items-center">
                      <div className="w-5 h-5 rounded-full border-2 border-amber-400 bg-amber-500/30 flex items-center justify-center shadow-lg group-hover:scale-125 transition-transform">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                      </div>

                      <div className="mt-1 bg-slate-950/90 text-amber-300 border border-amber-500/60 rounded px-2 py-0.5 font-mono text-[9px] font-bold whitespace-nowrap shadow-md flex items-center gap-1">
                        <span>{t.label}</span>
                        <span className="text-white text-[8px] opacity-75">• {t.temp}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 5. Floating Tactical HUD Box (Top-Left, matching reference monitor photo) */}
              <div className="absolute top-3 left-3 z-30 bg-slate-950/90 backdrop-blur-md border border-amber-500/50 rounded-lg p-2.5 font-mono text-[9px] text-white shadow-xl space-y-1 pointer-events-none">
                <div className="text-amber-400 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>GPS STATUS: LOCK ACTIVE</span>
                </div>
                <div className="text-slate-300">ACT_STATE: ACQUIRING... [REALTIME]</div>
                <div className="text-slate-300">
                  GPS LOCATION: <b className="text-white">{activeSupplier.originCoords[0].toFixed(4)}° N, {activeSupplier.originCoords[1].toFixed(4)}° E</b>
                </div>
                <div className="text-slate-300">
                  TERMINAL APRON: <b className="text-emerald-400">4 DOCKS CONCURRENT</b>
                </div>
                <div className="text-amber-400/90 text-[8px]">
                  THERMAL_IR: SENSORS OPTIMAL [8.0-14.0 µm]
                </div>
              </div>

              {/* 6. Inset Right Telemetry Drawer (Cyberpunk / Tactical GIS HUD from monitor photo) */}
              <div className="absolute top-3 right-3 bottom-12 w-36 z-30 bg-slate-950/90 backdrop-blur-md border border-slate-700/80 rounded-lg p-2 font-mono text-[9px] text-slate-300 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="text-cyan-400 font-bold flex items-center justify-between border-b border-slate-800 pb-1">
                    <span>SAT_RECON</span>
                    <span className="text-emerald-400">98%</span>
                  </div>
                  <div className="text-[8px] text-slate-400 mt-1">
                    AZ: 184° • EL: 62°
                  </div>
                  <div className="text-[8px] text-slate-400">
                    SIG_PWR: -74 dBm
                  </div>

                  {/* Thermal Color Spectrum Legend */}
                  <div className="mt-2">
                    <div className="text-[8px] text-slate-400">THERMAL SPECTRUM</div>
                    <div className="h-2 w-full rounded-sm mt-0.5 bg-gradient-to-r from-blue-600 via-green-500 via-yellow-400 to-red-600"></div>
                    <div className="flex justify-between text-[7px] text-slate-400 mt-0.5">
                      <span>4°C</span>
                      <span>22°C</span>
                      <span>42°C</span>
                    </div>
                  </div>
                </div>

                {/* Live Sensor Waveform inside right HUD */}
                <div className="border-t border-slate-800 pt-1">
                  <div className="text-[8px] text-slate-400 mb-0.5">RF TELEMETRY:</div>
                  <svg viewBox="0 0 100 24" className="w-full h-6">
                    <path
                      d="M 0 12 L 15 12 L 20 4 L 28 20 L 35 8 L 42 16 L 50 12 L 70 12 L 75 6 L 82 18 L 88 12 L 100 12"
                      fill="none"
                      stroke="#06B6D4"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="text-[8px] text-emerald-400 font-bold text-center mt-0.5">
                    ALL DOCKS ONLINE
                  </div>
                </div>
              </div>

              {/* 7. Bottom Tactical HUD Bar (Matching monitor photo) */}
              <div className="absolute bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-md px-3 py-1.5 border-t border-slate-800 flex items-center justify-between text-[9px] font-mono text-slate-300">
                <div className="flex items-center gap-3">
                  <span className="text-amber-400 font-bold flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    <span>THERMAL / IR RECON MODE: ENABLED</span>
                  </span>
                  <span className="text-slate-500 hidden sm:inline">|</span>
                  <span className="text-slate-400 hidden sm:inline">
                    FOV: 84° • FPS: 60 • ENCRYPTION: AES-256
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (terminalVisionInstanceRef.current) {
                        terminalVisionInstanceRef.current.setView(activeSupplier.originCoords, 18, { animate: true });
                      }
                      showToast('Re-centered Google Satellite 3D map on terminal apron.', 'info');
                    }}
                    className="px-2 py-0.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-[8px] font-bold cursor-pointer transition-colors"
                  >
                    Center Recon
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT PANEL: Goods Transit Normal Road Map & Actions     */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            RIGHT PANEL
            <span className="block text-slate-700 font-semibold normal-case text-xs">
              Logistics, Dispatch & Emergency Response
            </span>
          </div>

          {/* ========================================================= */}
          {/* GOODS TRANSIT HIGHWAY ROUTE MAP (GOOGLE MAPS ROAD LAYER) */}
          {/* ========================================================= */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs space-y-2.5 p-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-800">
                Tracking current procurement routes
                <span className="block text-[10px] font-normal text-slate-500">
                  Normal Mapping for Goods Transit
                </span>
              </div>
              <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                GOOGLE ROAD MAP
              </span>
            </div>

            {/* NORMAL MAPPING FOR GOODS TRANSIT (Google Maps Road Layer) */}
            <div className="relative rounded-xl overflow-hidden border border-slate-300 shadow-inner h-[240px]">
              <div ref={goodsMapContainerRef} className="w-full h-full z-0"></div>

              {/* Inset Telemetry Tag on Map */}
              <div className="absolute bottom-2 left-2 right-2 bg-white/95 backdrop-blur-md rounded-lg p-2 border border-slate-200 text-[10px] font-mono shadow-md flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span>TRK-2940: Vapi Toll Plaza</span>
                  </div>
                  <div className="text-slate-500 text-[9px]">Speed: 68 km/h • ETA: 1.5 Days</div>
                </div>
                <button
                  onClick={() => {
                    if (goodsMapInstanceRef.current) {
                      goodsMapInstanceRef.current.setView(activeSupplier.currentTruckCoords, 8);
                      showToast('Re-centered on goods transit corridor.', 'info');
                    }
                  }}
                  className="px-2 py-0.5 bg-blue-600 text-white rounded text-[9px] font-bold hover:bg-blue-700 cursor-pointer"
                >
                  Center
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Interactive Compliance Check Visual Log */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-800">
                Interactive compliance check visual log
              </div>
              <span className="text-[10px] text-blue-600 font-semibold cursor-pointer">
                Audit
              </span>
            </div>

            <div className="space-y-2 pt-1 text-xs">
              {complianceChecks.map((chk) => (
                <div
                  key={chk.id}
                  onClick={() => handleToggleCompliance(chk.id)}
                  className="flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors ${
                        chk.verified ? 'bg-emerald-600 text-white' : 'border border-slate-300 text-transparent'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </div>
                    <span
                      className={`font-semibold ${
                        chk.verified ? 'text-slate-800' : 'text-slate-400 line-through'
                      }`}
                    >
                      {chk.label}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono text-slate-400 group-hover:text-slate-600">
                    {chk.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: Control Actions (3 Large Action Buttons matching screenshot) */}
          <div className="space-y-2 pt-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Control Actions
            </div>

            {/* Button 1 (Blue): Issue Emergency PO (F8) */}
            <button
              onClick={handleIssueEmergencyPO}
              disabled={isActionLoading}
              className={`w-full py-2.5 px-4 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                emergencyPoIssued
                  ? 'bg-emerald-600 hover:bg-emerald-700 ring-2 ring-emerald-300'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isActionLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : emergencyPoIssued ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>{emergencyPoIssued ? '✓ Emergency PO Active (Air Linehaul)' : 'Issue Emergency PO (F8)'}</span>
            </button>

            {/* Button 2 (Green): Acknowledge Transit (F5) */}
            <button
              onClick={handleAcknowledgeTransit}
              disabled={isActionLoading}
              className={`w-full py-2.5 px-4 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                transitAcknowledged
                  ? 'bg-emerald-700 ring-2 ring-emerald-300'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{transitAcknowledged ? '✓ Transit Confirmed (Gate Clearance Validated)' : 'Acknowledge Transit (F5)'}</span>
            </button>

            {/* Button 3 (Red): Escalate Delay/Hold */}
            {activeEscalation ? (
              <button
                onClick={handleResolveEscalation}
                disabled={isActionLoading}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Resolve Delay Escalation</span>
              </button>
            ) : (
              <button
                onClick={handleEscalateDelay}
                disabled={isActionLoading}
                className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Escalate Delay/Hold</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* ISSUE NEW PURCHASE ORDER MODAL                            */}
      {/* ========================================================= */}
      {isNewPoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Issue Upstream Purchase Order</h3>
                  <p className="text-xs text-slate-500">To: {activeSupplier.name} ({activeSupplier.code})</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewPoModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Item Specification & SKU</label>
                <input
                  type="text"
                  value={newPoForm.item}
                  onChange={(e) => setNewPoForm({ ...newPoForm, item: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg font-semibold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Quantity / Units</label>
                  <input
                    type="text"
                    value={newPoForm.qty}
                    onChange={(e) => setNewPoForm({ ...newPoForm, qty: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg font-semibold text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Prediction Urgency</label>
                  <select
                    value={newPoForm.predictionUrgency}
                    onChange={(e) => setNewPoForm({ ...newPoForm, predictionUrgency: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg font-semibold text-slate-800"
                  >
                    <option value="P1 Urgent">P1 Urgent (Critical Buffer)</option>
                    <option value="P2 Moderate">P2 Moderate Variance</option>
                    <option value="P3 Stable">P3 Stable Regular</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Assigned Logistics Linehaul</label>
                <input
                  type="text"
                  value={newPoForm.carrier}
                  onChange={(e) => setNewPoForm({ ...newPoForm, carrier: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg font-semibold text-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Destination Fulfillment Hub</label>
                <input
                  type="text"
                  value={newPoForm.destination}
                  onChange={(e) => setNewPoForm({ ...newPoForm, destination: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg font-semibold text-slate-800"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsNewPoModalOpen(false)}
                className="px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateNewPO}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer"
              >
                Confirm & Issue PO
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
