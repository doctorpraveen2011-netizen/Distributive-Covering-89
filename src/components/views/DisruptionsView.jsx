import React, { useState, useEffect, useRef } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Zap,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  User,
  Package,
  Layers,
  ChevronDown,
  Activity,
  Plus,
  Minus,
  Check,
  X,
  Radio,
  FileCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Sliders,
  Send,
  Navigation,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { SYNTHETIC_DISRUPTIONS } from '../../services/syntheticDisruptions';
import confetti from 'canvas-confetti';
import L from 'leaflet';

export function DisruptionsView() {
  const { showToast, customerProfile } = useSystemState();

  // All synthetic disruptions
  const [disruptionsList, setDisruptionsList] = useState(SYNTHETIC_DISRUPTIONS);

  // Selected disruption ID (defaults to DIS-001 as in reference screenshot)
  const [selectedDisruptionId, setSelectedDisruptionId] = useState('DIS-001');

  // Active disruption object
  const activeDisruption =
    disruptionsList.find((d) => d.id === selectedDisruptionId) || disruptionsList[0];

  // Execution states
  const [isRecovering, setIsRecovering] = useState(false);
  const [isRecovered, setIsRecovered] = useState(activeDisruption.status === 'Mitigated');
  const [recoverySteps, setRecoverySteps] = useState(activeDisruption.recoveryPlan);
  const [isHalted, setIsHalted] = useState(false);

  // Modals
  const [isExecutionModalOpen, setIsExecutionModalOpen] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [selectedCorridor, setSelectedCorridor] = useState(
    activeDisruption.mapData.bypassCorridors?.[0]?.id || 'BYPASS-A'
  );
  const [manualSpeedLimit, setManualSpeedLimit] = useState(55);

  // Execution Log Steps during live autonomous recovery
  const [executionLog, setExecutionLog] = useState([]);

  // Category filter for disruptions
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Re-sync states when active disruption changes
  useEffect(() => {
    setIsRecovered(activeDisruption.status === 'Mitigated');
    setRecoverySteps(activeDisruption.recoveryPlan);
    setIsHalted(false);
    if (activeDisruption.mapData.bypassCorridors?.length > 0) {
      setSelectedCorridor(activeDisruption.mapData.bypassCorridors[0].id);
    }
  }, [activeDisruption.id]);

  // Leaflet Map Refs
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const strandedLineRef = useRef(null);
  const alternateLineRef = useRef(null);
  const hotspotCircleRef = useRef(null);
  const truckMarkerRef = useRef(null);
  const originMarkerRef = useRef(null);
  const destMarkerRef = useRef(null);

  // Initialize and update Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    const mapData = activeDisruption.mapData;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: mapData.center,
        zoom: mapData.zoom,
        zoomControl: false,
        attributionControl: false,
      });

      // Google Maps Road Layer
      L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
        maxZoom: 19,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);

      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView(mapData.center, mapData.zoom);
    }

    const map = mapInstanceRef.current;

    // Clear previous dynamic layers
    if (strandedLineRef.current) map.removeLayer(strandedLineRef.current);
    if (alternateLineRef.current) map.removeLayer(alternateLineRef.current);
    if (hotspotCircleRef.current) map.removeLayer(hotspotCircleRef.current);
    if (truckMarkerRef.current) map.removeLayer(truckMarkerRef.current);
    if (originMarkerRef.current) map.removeLayer(originMarkerRef.current);
    if (destMarkerRef.current) map.removeLayer(destMarkerRef.current);

    // 1. Stranded Line (Red / Orange Solid along flooded/congested segment)
    strandedLineRef.current = L.polyline(mapData.strandedPath, {
      color: isRecovered ? '#94A3B8' : '#EF4444',
      weight: 5,
      opacity: isRecovered ? 0.6 : 0.9,
    }).addTo(map);

    // 2. Alternate Route (Proposed Blue Dotted or Active Green Solid Line)
    alternateLineRef.current = L.polyline(mapData.alternatePath, {
      color: isRecovered ? '#10B981' : '#2563EB',
      weight: isRecovered ? 5 : 3.5,
      opacity: 0.9,
      dashArray: isRecovered ? null : '5, 8',
    }).addTo(map);

    // 3. Red Disruption Hotspot Pulsing Circle around Incident Point
    hotspotCircleRef.current = L.circle(mapData.disruptionCoords, {
      radius: isRecovered ? 2000 : 4500,
      color: isRecovered ? '#10B981' : '#DC2626',
      fillColor: isRecovered ? '#34D399' : '#EF4444',
      fillOpacity: isRecovered ? 0.15 : 0.35,
      weight: 2,
    }).addTo(map);

    // 4. Origin Marker (Blue Warehouse Hub Pin)
    const originIcon = L.divIcon({
      className: 'custom-hub-pin',
      html: `
        <div style="background:#2563EB; color:white; font-size:10px; font-weight:bold; padding:2px 6px; border-radius:4px; border:2px solid white; box-shadow:0 2px 6px rgba(0,0,0,0.4); white-space:nowrap;">
          ${mapData.mumbaiLabel}
        </div>
      `,
      iconSize: [80, 24],
      iconAnchor: [40, 12],
    });
    originMarkerRef.current = L.marker(mapData.mumbaiCoords, { icon: originIcon }).addTo(map);

    // 5. Truck Marker Callout Box
    const truckLabel = isHalted
      ? 'TRK-4587 HALTED ON SHOULDER'
      : isRecovered
      ? 'TRK-4587 Rerouted via Bypass • En-Route'
      : mapData.disruptionLabel;

    const truckPinColor = isHalted ? '#DC2626' : isRecovered ? '#10B981' : '#DC2626';

    const strandedIcon = L.divIcon({
      className: 'custom-stranded-callout',
      html: `
        <div style="display:flex; flex-direction:column; align-items:center;">
          <div style="background:white; color:#1E293B; font-size:9px; font-weight:bold; padding:3px 7px; border-radius:6px; box-shadow:0 3px 10px rgba(0,0,0,0.3); border:1.5px solid ${truckPinColor}; white-space:nowrap;">
            ${truckLabel}
          </div>
          <div style="width:14px; height:14px; background:${truckPinColor}; border:2.5px solid white; border-radius:50%; box-shadow:0 2px 6px rgba(0,0,0,0.4); margin-top:3px; animation:ping 2s cubic-bezier(0,0,0.2,1) infinite;"></div>
        </div>
      `,
      iconSize: [180, 42],
      iconAnchor: [90, 28],
    });
    truckMarkerRef.current = L.marker(mapData.disruptionCoords, { icon: strandedIcon }).addTo(map);

    // 6. Destination / Arrival Pin
    const destIcon = L.divIcon({
      className: 'custom-dest-callout',
      html: `
        <div style="background:white; color:#1E293B; font-size:9px; font-weight:bold; padding:3px 6px; border-radius:6px; box-shadow:0 3px 8px rgba(0,0,0,0.25); border:1.5px solid #2563EB; white-space:nowrap; line-height:1.2;">
          <div>${activeDisruption.customer.name.split('(')[0].trim()}</div>
          <div style="color:#64748B; font-size:8px;">Dispatch: Priority Route Locked</div>
        </div>
      `,
      iconSize: [160, 32],
      iconAnchor: [80, 16],
    });
    destMarkerRef.current = L.marker(mapData.destinationCoords, { icon: destIcon }).addTo(map);
  }, [activeDisruption.id, isRecovered, isHalted]);

  // Zoom handlers
  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();

  // 1. Action: Execute Autonomous Recovery (F8) - VISIBLY SHOWS THE WORK
  const handleExecuteRecovery = async () => {
    setIsRecovering(true);
    setIsExecutionModalOpen(true);
    setExecutionLog([
      { time: '10:35:01', msg: 'CAN bus diagnostic telemetry handshake initiated...', done: true },
      { time: '10:35:02', msg: 'Analyzing NH-48 Khopoli waterlogging sensor breach (+18 km backlog)...', done: true },
    ]);

    // Live step-by-step progress simulation
    setTimeout(() => {
      setExecutionLog((prev) => [
        ...prev,
        { time: '10:35:03', msg: 'GIS Engine calculated optimal alternate bypass: Talegaon-Chakan Link (42 km, +12m buffer)', done: true },
      ]);
    }, 800);

    setTimeout(() => {
      setExecutionLog((prev) => [
        ...prev,
        { time: '10:35:05', msg: 'Pre-cleared FASTag RFID clearance at Toll Plaza 3 (Automated green corridor wave)', done: true },
      ]);
    }, 1600);

    setTimeout(() => {
      setExecutionLog((prev) => [
        ...prev,
        { time: '10:35:07', msg: `Encrypted dispatch packet sent to Rajesh Kumar (${activeDisruption.driver.phone}) & ${customerProfile?.name || 'Praveen'} (+91 99123 55678)`, done: true },
        { time: '10:35:08', msg: 'Cryptographic policy validation confirmed: SHA-256: 3b8c7... strategy verified.', done: true },
      ]);

      // Complete recovery
      setIsRecovered(true);
      setIsHalted(false);
      setRecoverySteps((prev) =>
        prev.map((s) => ({ ...s, checked: true, status: '✓ Executed' }))
      );

      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
      });

      showToast(
        `Autonomous recovery successfully enacted for ${activeDisruption.id}! Bypass route active on fleet vehicle.`,
        'success'
      );
      setIsRecovering(false);
    }, 2400);

    // Call backend endpoint
    fetch(`/api/disruptions/${activeDisruption.id}/recover`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ proposalId: 'PROP-01' }),
    }).catch(() => {});
  };

  // 2. Action: Authorize Manual Rerouting (F5) - OPENS MANUAL DISPATCH TERMINAL
  const handleManualReroute = () => {
    setIsManualModalOpen(true);
  };

  const handleConfirmManualReroute = async () => {
    setIsRecovering(true);
    try {
      await fetch(`/api/disruptions/${activeDisruption.id}/manual-reroute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ corridorId: selectedCorridor, speedLimit: manualSpeedLimit }),
      }).catch(() => {});

      setIsRecovered(true);
      setIsHalted(false);
      setIsManualModalOpen(false);

      showToast(
        `Manual reroute corridor (${selectedCorridor}) authorized! Driver instructions dispatched with speed limit ${manualSpeedLimit} km/h.`,
        'info'
      );
    } finally {
      setIsRecovering(false);
    }
  };

  // 3. Action: Override AI & Force Stop - VISIBLY HALTS & SHOWS EMERGENCY STATE
  const handleForceStop = async () => {
    setIsHalted(true);
    setIsRecovered(false);
    showToast(
      `AI autonomy overridden! Emergency stop signal dispatched: TRK-4587 pulled over safely on shoulder.`,
      'warning'
    );

    await fetch(`/api/disruptions/${activeDisruption.id}/force-stop`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).catch(() => {});
  };

  // Keyboard shortcut listeners (F8, F5)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F8') {
        e.preventDefault();
        handleExecuteRecovery();
      } else if (e.key === 'F5') {
        e.preventDefault();
        handleManualReroute();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDisruption.id]);

  // Filter disruptions
  const filteredDisruptions = disruptionsList.filter((d) => {
    if (categoryFilter === 'ALL') return true;
    if (categoryFilter === 'WEATHER') return d.category.includes('Weather');
    if (categoryFilter === 'TRAFFIC') return d.category.includes('Traffic') || d.category.includes('Collision');
    if (categoryFilter === 'COLD') return d.category.includes('Temp') || d.category.includes('Refrigeration');
    if (categoryFilter === 'SUPPLIER') return d.category.includes('Supply') || d.category.includes('Manufacturing');
    return true;
  });

  return (
    <div className="space-y-4 pt-1">
      {/* ========================================================= */}
      {/* 1. TOP HEADER & PRAVEEN IDENTITY CARD                     */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Disruption Detection & Autonomous Recovery Engine
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Closed-loop bottleneck identification, algorithmic impact assessment & multi-strategy optimization
          </p>
        </div>

        {/* User Identity Inset matching screenshot top right */}
        <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-xs">
          <img
            src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80"
            alt={customerProfile?.name || 'Praveen'}
            className="w-9 h-9 rounded-full object-cover border-2 border-emerald-500 shadow-xs"
          />
          <div className="text-left leading-tight">
            <div className="font-extrabold text-xs text-slate-900">{customerProfile?.name || 'Praveen'}</div>
            <div className="text-[10px] text-slate-500">Authorized Account Owner</div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* PREFERENCE & DISRUPTION CATEGORY TOOLBAR (More synthetic) */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <span className="font-bold text-slate-800">Incident Category:</span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'ALL', label: 'All Incidents (5)' },
              { id: 'WEATHER', label: '🌧️ Monsoon & Sandstorm (2)' },
              { id: 'TRAFFIC', label: '🚨 Highway Collision (1)' },
              { id: 'COLD', label: '❄️ Cold-Chain Temp (1)' },
              { id: 'SUPPLIER', label: '🏭 Upstream Supplier (1)' },
            ].map((cat) => {
              const isActive = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setCategoryFilter(cat.id);
                    const matching = disruptionsList.filter((d) => {
                      if (cat.id === 'ALL') return true;
                      if (cat.id === 'WEATHER') return d.category.includes('Weather');
                      if (cat.id === 'TRAFFIC') return d.category.includes('Traffic') || d.category.includes('Collision');
                      if (cat.id === 'COLD') return d.category.includes('Temp') || d.category.includes('Refrigeration');
                      if (cat.id === 'SUPPLIER') return d.category.includes('Supply') || d.category.includes('Manufacturing');
                      return true;
                    });
                    if (matching.length > 0 && !matching.some((m) => m.id === activeDisruption.id)) {
                      setSelectedDisruptionId(matching[0].id);
                    }
                  }}
                  className={`px-2.5 py-1 font-bold rounded-lg transition-all cursor-pointer ${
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

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-500">Autonomous State:</span>
          <span
            className={`font-bold px-2 py-0.5 rounded text-[11px] ${
              isHalted
                ? 'bg-red-100 text-red-800 border border-red-300 animate-pulse'
                : isRecovered
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'bg-blue-100 text-blue-800 border border-blue-300'
            }`}
          >
            {isHalted
              ? '⛔ Emergency AI Halted'
              : isRecovered
              ? '✓ Autonomous Reroute Active'
              : '⚡ AI Optimization Online'}
          </span>
        </div>
      </div>

      {/* EMERGENCY HALT BANNER (Appears when Override AI & Force Stop is clicked) */}
      {isHalted && (
        <div className="p-3 bg-red-50 border-2 border-red-500 rounded-xl shadow-md flex items-center justify-between gap-3 text-red-900 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <AlertOctagon className="w-5 h-5 text-red-600 animate-bounce flex-shrink-0" />
            <div className="text-xs">
              <span className="font-extrabold uppercase">EMERGENCY AI OVERRIDE ACTIVE:</span>{' '}
              Vehicle {activeDisruption.driver.vehicle} commanded to pull over safely on highway shoulder. Speed 0 km/h. Autonomous engine suspended.
            </div>
          </div>
          <button
            onClick={() => {
              setIsHalted(false);
              showToast('Autonomous supervision resumed. Real-time telemetry re-engaged.', 'info');
            }}
            className="px-3 py-1 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 cursor-pointer flex-shrink-0"
          >
            Resume Autonomy
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. 4 TOP KPI METRIC CARDS ROW                             */}
      {/* ========================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {/* Card 1: Active Incidents */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-slate-500 font-medium">Active Incidents</span>
          <div className="text-2xl font-extrabold text-red-600 mt-1 font-mono">
            {activeDisruption.metrics.activeIncidents}
          </div>
          <span className="text-[11px] text-amber-600 font-semibold block mt-0.5">
            {activeDisruption.metrics.criticalCount} Critical investigation
          </span>
        </div>

        {/* Card 2: Estimated Financial Risk */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-slate-500 font-medium">Estimated Financial Risk</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">
            {activeDisruption.metrics.financialRisk}
          </div>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            Orders at risk of SLA breach
          </span>
        </div>

        {/* Card 3: Affected Orders */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-slate-500 font-medium">Affected Orders</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">
            {activeDisruption.metrics.affectedOrders}
          </div>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            Across 3 transit lanes
          </span>
        </div>

        {/* Card 4: Autonomous Recovery Rate */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-slate-500 font-medium">Autonomous Recovery Rate</span>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1 font-mono">
            {activeDisruption.metrics.recoveryRate}
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold block mt-0.5">
            +3.2% vs manual dispatch
          </span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. 3-COLUMN MAIN WORKSPACE                                */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ========================================================= */}
        {/* COLUMN 1: LEFT PANEL - Disruption Detail (col-span-3)     */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3.5 text-xs">
            {/* Header with Incident Switcher */}
            <div className="space-y-1.5 pb-2 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-400 text-[10px] uppercase tracking-wider">
                  Disruption Detail
                </span>
                {/* Switcher */}
                <select
                  value={selectedDisruptionId}
                  onChange={(e) => setSelectedDisruptionId(e.target.value)}
                  className="text-[10px] font-mono font-bold bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-slate-700 cursor-pointer"
                >
                  {filteredDisruptions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.id}: {d.type} ({d.location})
                    </option>
                  ))}
                </select>
              </div>

              <div className="font-extrabold text-sm text-slate-900 leading-tight">
                {activeDisruption.title}
              </div>

              {/* Status Badges */}
              <div className="flex items-center gap-1.5 pt-0.5">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    isRecovered
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-blue-50 text-blue-700 border border-blue-200'
                  }`}
                >
                  {isRecovered ? 'Mitigated' : activeDisruption.status}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                  {activeDisruption.severity}
                </span>
              </div>
            </div>

            {/* Root Cause */}
            <div className="space-y-1">
              <span className="font-bold text-slate-800 block text-[11px]">Root Cause</span>
              <p className="text-slate-700 text-[11px] leading-relaxed">
                {activeDisruption.rootCause}
              </p>
            </div>

            {/* Assigned Driver */}
            <div className="space-y-1.5 pt-1 border-t border-slate-100">
              <span className="font-bold text-slate-800 block text-[11px]">Assigned Driver</span>
              <div className="flex items-center gap-2.5">
                <img
                  src={activeDisruption.driver.avatar}
                  alt={activeDisruption.driver.name}
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-xs flex-shrink-0"
                />
                <div>
                  <div className="font-bold text-slate-900 text-xs">
                    {activeDisruption.driver.name}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {activeDisruption.driver.title}
                  </div>
                </div>
              </div>
            </div>

            {/* Carrier & Owner */}
            <div className="space-y-1 pt-1 border-t border-slate-100">
              <span className="font-bold text-slate-800 block text-[11px]">Carrier & Owner</span>
              <div className="flex items-center gap-1.5 text-slate-800 font-semibold text-[11px]">
                <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span>{activeDisruption.carrier.name}</span>
              </div>
              <div className="text-slate-600 font-mono text-[11px] pl-5">
                {activeDisruption.carrier.phone}
              </div>
              <div className="text-[10px] text-slate-400 pl-5">
                {activeDisruption.carrier.tag}
              </div>
            </div>

            {/* Customer & Order Impact */}
            <div className="space-y-1 pt-1 border-t border-slate-100">
              <span className="font-bold text-slate-800 block text-[11px]">Customer & Order Impact</span>
              <div className="flex items-center gap-1.5 font-bold text-slate-900 font-mono text-[11px]">
                <Package className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                <span>{activeDisruption.customer.orderId}</span>
              </div>
              <div className="text-[11px] text-slate-700 font-medium">
                {activeDisruption.customer.name}
              </div>
              <div className="text-[10px] text-slate-500 leading-snug">
                {activeDisruption.customer.address}
              </div>
            </div>

            {/* Contact details */}
            <div className="space-y-1 pt-1 border-t border-slate-100">
              <span className="font-bold text-slate-800 block text-[11px]">Contact details</span>
              <div className="flex items-center gap-2 text-[11px] text-slate-700">
                <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span>{activeDisruption.customer.email}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-700">
                <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span className="font-mono">{activeDisruption.customer.phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* COLUMN 2: CENTRAL WORKSPACE - Map + Time Graph (col-span-5) */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 space-y-4">
          {/* Card 1: Google Map Route GIS */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-900">Google Map Route GIS</h2>
              {isRecovered && (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Alternate Bypass Active
                </span>
              )}
            </div>

            <div className="relative h-[290px] bg-slate-100">
              <div ref={mapContainerRef} className="w-full h-full z-0"></div>

              {/* Floating Legend (Top Right matching screenshot) */}
              <div className="absolute top-3 right-3 z-10 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-lg p-2 shadow-md text-[10px] font-bold text-slate-700 space-y-1">
                <div className="text-[9px] text-slate-400 uppercase tracking-wider">Legend</div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                  <span>Warehouse Hub</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span>Supplier</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                  <span>Delayed (Red Warning)</span>
                </div>
              </div>

              {/* Alternate Route Overlay Callout Pill */}
              <div
                className={`absolute bottom-12 right-12 z-10 rounded px-2 py-0.5 shadow-sm text-[9px] font-mono font-bold pointer-events-none ${
                  isRecovered
                    ? 'bg-emerald-50 border border-emerald-400 text-emerald-700'
                    : 'bg-blue-50/95 border border-blue-300 text-blue-700'
                }`}
              >
                {isRecovered ? 'Alternate Route (Dispatched)' : 'Alternate Route (Proposed)'}
              </div>

              {/* Zoom Buttons Bottom Right */}
              <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1">
                <button
                  onClick={handleZoomIn}
                  className="w-6 h-6 bg-white hover:bg-slate-100 rounded border border-slate-300 shadow-xs flex items-center justify-center text-slate-700 font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleZoomOut}
                  className="w-6 h-6 bg-white hover:bg-slate-100 rounded border border-slate-300 shadow-xs flex items-center justify-center text-slate-700 font-bold cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Google Watermark Attribution */}
              <div className="absolute bottom-1 left-2 z-10 text-[8px] font-sans text-slate-500 bg-white/70 px-1 rounded pointer-events-none">
                Map data ©2026 Google • Terms of Use
              </div>
            </div>
          </div>

          {/* Card 2: Disruption Status Time Graph */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-900">Disruption Status Time Graph</h3>

            {/* Stepper / Timeline matching screenshot */}
            <div className="grid grid-cols-4 gap-2 items-center text-center pt-2">
              {activeDisruption.timeGraph.map((item, idx) => (
                <div key={item.step} className="flex flex-col items-center relative">
                  {/* Circle Node */}
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow-xs z-10 ${
                      item.color === 'red'
                        ? 'bg-red-500 ring-2 ring-red-200'
                        : item.color === 'purple'
                        ? 'bg-purple-600 ring-2 ring-purple-200'
                        : item.color === 'teal'
                        ? 'bg-cyan-600 ring-2 ring-cyan-200'
                        : isRecovered
                        ? 'bg-emerald-600 ring-4 ring-emerald-300 animate-pulse'
                        : 'bg-emerald-600 ring-2 ring-emerald-200'
                    }`}
                  >
                    {isRecovered && idx === 3 ? '✓' : item.step}
                  </div>

                  {/* Connecting Wave SVG Line */}
                  {idx < activeDisruption.timeGraph.length - 1 && (
                    <div className="absolute top-2.5 left-1/2 w-full -z-0 pointer-events-none">
                      <svg className="w-full h-3" viewBox="0 0 80 12" preserveAspectRatio="none">
                        <path
                          d="M0,6 Q20,0 40,6 T80,6"
                          fill="none"
                          stroke={idx === 0 ? '#DC2626' : idx === 1 ? '#9333EA' : '#0D9488'}
                          strokeWidth="2"
                          strokeDasharray="3 3"
                        />
                      </svg>
                    </div>
                  )}

                  {/* Label & Timestamp */}
                  <div className="mt-2 text-[10px] font-bold text-slate-800 leading-tight">
                    {idx === 3 && isRecovered ? 'Route Change Active' : item.label}
                  </div>
                  <div className="text-[9px] font-mono text-slate-400 mt-0.5">
                    {idx === 3 && isRecovered ? '(11:10 Active)' : `(${item.time})`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* COLUMN 3: RIGHT PANEL - Autonomous Action & Evidence (col-span-4) */}
        {/* ========================================================= */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-4 text-xs">
            <h2 className="text-xs font-bold text-slate-900 pb-1 border-b border-slate-100">
              Autonomous Action & Evidence
            </h2>

            {/* AI Recommended Autonomous Recovery Plan */}
            <div className="space-y-2.5">
              <span className="font-bold text-slate-800 block text-[11px]">
                AI Recommended Autonomous Recovery Plan
              </span>

              <div className="space-y-2">
                {recoverySteps.map((step) => (
                  <div
                    key={step.id}
                    className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors"
                  >
                    <div className="mt-0.5 flex-shrink-0">
                      {step.checked ? (
                        <div className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-slate-300"></div>
                      )}
                    </div>

                    <div className="flex-1 leading-tight">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-slate-900 text-[11px]">
                          {step.title}
                        </span>
                        {step.status && (
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                              step.status.includes('Executed')
                                ? 'bg-emerald-100 text-emerald-800'
                                : step.status === 'In-progress'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {step.status}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500">{step.detail}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Regulatory Audit & Cryptographic Evidence Banner */}
            <div className="space-y-1 pt-1 border-t border-slate-100">
              <span className="font-bold text-slate-800 block text-[11px]">
                Regulatory Audit & Cryptographic Evidence
              </span>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Algorithm Policy Validation Passed</span>
                </div>
                <div className="text-[10px] text-emerald-800 leading-snug">
                  Cryptographic confirmation dispatched to {activeDisruption.evidence.parties}.
                </div>
                <div className="text-[9px] font-mono text-emerald-700 font-bold">
                  {activeDisruption.evidence.hash}
                </div>
              </div>
            </div>

            {/* ========================================================= */}
            {/* 3 CONTROL ACTION BUTTONS (EXACTLY MATCHING USER SCREENSHOT) */}
            {/* ========================================================= */}
            <div className="space-y-2.5 pt-1">
              {/* Button 1 (Blue): Execute Autonomous Recovery [F8] */}
              <button
                onClick={handleExecuteRecovery}
                disabled={isRecovering}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs rounded-2xl shadow-sm transition-all flex items-center justify-between cursor-pointer disabled:opacity-50"
              >
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-white" />
                  <span className="text-xs">Execute Autonomous Recovery</span>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg bg-blue-500 text-white shadow-xs">
                  F8
                </span>
              </button>

              {/* Button 2 (Dark Green): Authorize Manual Rerouting [F5] */}
              <button
                onClick={handleManualReroute}
                disabled={isRecovering}
                className="w-full py-3 px-4 bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white font-bold text-xs rounded-2xl shadow-sm transition-all flex items-center justify-between cursor-pointer disabled:opacity-50"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-white" />
                  <span className="text-xs">Authorize Manual Rerouting</span>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg bg-emerald-600 text-white shadow-xs">
                  F5
                </span>
              </button>

              {/* Button 3 (Red): Override AI & Force Stop (Centered) */}
              <button
                onClick={handleForceStop}
                disabled={isRecovering}
                className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-xs rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <AlertCircle className="w-4 h-4 text-white" />
                <span className="text-xs">Override AI & Force Stop</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: AUTONOMOUS RECOVERY DISPATCH EXECUTION MODAL     */}
      {/* (SHOWS THE WORK OF BUTTON 1: F8)                          */}
      {/* ========================================================= */}
      {isExecutionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md">
                  <Zap className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Autonomous Dispatch & Telemetry Execution
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Incident {activeDisruption.id} • {activeDisruption.driver.vehicle}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsExecutionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live Progress Terminal */}
            <div className="bg-slate-950 rounded-xl p-4 font-mono text-xs text-white space-y-2 max-h-56 overflow-y-auto">
              <div className="text-emerald-400 font-bold flex items-center gap-2 pb-1 border-b border-slate-800">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span>DISRUPTIONIQ AUTONOMOUS RESOLUTION LOG</span>
              </div>
              {executionLog.map((log, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[11px] leading-tight">
                  <span className="text-slate-500 flex-shrink-0">[{log.time}]</span>
                  <span className="text-slate-200">{log.msg}</span>
                </div>
              ))}
              {isRecovering && (
                <div className="text-cyan-400 flex items-center gap-1.5 text-[11px] pt-1 animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                  <span>Transmitting cryptographic proof to ledger...</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500 font-medium">
                Target Destination: <b className="text-slate-800">{activeDisruption.customer.name.split('(')[0]}</b>
              </span>
              <button
                onClick={() => setIsExecutionModalOpen(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                Close & View Active Map
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: MANUAL REROUTING DISPATCH TERMINAL               */}
      {/* (SHOWS THE WORK OF BUTTON 2: F5)                          */}
      {/* ========================================================= */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center shadow-md">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Manual Dispatch & Corridor Override Terminal
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Operator-Supervised Highway Arterial Selection
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsManualModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Corridor Selection */}
            <div className="space-y-2 text-xs">
              <span className="font-bold text-slate-800 block">Select Approved Bypass Corridor:</span>
              <div className="space-y-2">
                {activeDisruption.mapData.bypassCorridors?.map((corridor) => (
                  <div
                    key={corridor.id}
                    onClick={() => setSelectedCorridor(corridor.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      selectedCorridor === corridor.id
                        ? 'border-emerald-500 bg-emerald-50/70 shadow-xs'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>{corridor.name}</span>
                      <span className="font-mono text-emerald-700 text-[11px]">{corridor.timeDelta}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                      <span>Distance: {corridor.distanceKm} km</span>
                      <span>{corridor.tollFastag}</span>
                      <span className="font-bold text-slate-700">Risk: {corridor.riskScore}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Speed Governor Slider */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Enforced Speed Governor Limit:</span>
                  <span className="font-mono text-emerald-800">{manualSpeedLimit} km/h</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="80"
                  value={manualSpeedLimit}
                  onChange={(e) => setManualSpeedLimit(parseInt(e.target.value))}
                  className="w-full accent-emerald-700 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsManualModalOpen(false)}
                className="px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmManualReroute}
                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-lg shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Confirm & Dispatch Manual Route</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
