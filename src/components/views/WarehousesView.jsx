import React, { useState, useEffect, useRef } from 'react';
import {
  Warehouse,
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
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { SYNTHETIC_WAREHOUSES } from '../../services/syntheticWarehouses';
import { WarehouseFloorMap } from '../worker/WarehouseFloorMap';
import { IsometricCorridorTwin } from '../digitaltwin/IsometricCorridorTwin';
import L from 'leaflet';

export function WarehousesView() {
  const { showToast } = useSystemState();

  // Warehouse Feature View Mode: 'recon' (Default) | 'twin' (3D Digital Twin) | 'floorplan' (2D Floorplan)
  const [warehouseViewMode, setWarehouseViewMode] = useState('recon');

  // All synthetic warehouses
  const [warehousesList, setWarehousesList] = useState(SYNTHETIC_WAREHOUSES);

  // Selected warehouse code (defaults to DEL-01 as in reference screenshot)
  const [selectedCode, setSelectedCode] = useState('DEL-01');

  // Active warehouse object
  const activeWarehouse =
    warehousesList.find((w) => w.code === selectedCode) || warehousesList[0];

  // Dynamic Docks state (allows manual editing, dispatching, and state change)
  const [dockBays, setDockBays] = useState(activeWarehouse.dockLoadingBays);

  // Dynamic Hourly Throughput Bar Data (visibly reactive on sweep & shifts)
  const [throughput, setThroughput] = useState(activeWarehouse.hourlyThroughput);

  // Dynamic Metrics states (visibly reactive on sweep & scan)
  const [queueCount, setQueueCount] = useState(
    parseInt(activeWarehouse.metrics.totalDispatchQueue) || 18
  );
  const [loadingTime, setLoadingTime] = useState(
    parseInt(activeWarehouse.metrics.averageLoadingTime) || 38
  );

  // Dynamic Recent Dispatches List (prepends visibly on carrier sweep)
  const [dispatchesList, setDispatchesList] = useState(
    activeWarehouse.recentActiveDispatches
  );

  // Dynamic Active Discrepancy Alert
  const [activeDiscrepancy, setActiveDiscrepancy] = useState(null);

  // Optical / RFID Scan state
  const [isScanning, setIsScanning] = useState(false);
  const [scanVerified, setScanVerified] = useState(false);

  // Sweep Dispatched State
  const [isSweepActive, setIsSweepActive] = useState(false);

  // Reset and synchronize all reactive states when switching warehouses
  useEffect(() => {
    setDockBays(activeWarehouse.dockLoadingBays);
    setThroughput(activeWarehouse.hourlyThroughput);
    setQueueCount(parseInt(activeWarehouse.metrics.totalDispatchQueue) || 18);
    setLoadingTime(parseInt(activeWarehouse.metrics.averageLoadingTime) || 38);
    setDispatchesList(activeWarehouse.recentActiveDispatches);
    setActiveDiscrepancy(null);
    setIsScanning(false);
    setScanVerified(false);
    setIsSweepActive(false);
  }, [selectedCode]);

  // Selected dock for manual control modal
  const [activeEditingBay, setActiveEditingBay] = useState(null);

  // 2D Warehouse Floorplan Modal state
  const [isFloorplanModalOpen, setIsFloorplanModalOpen] = useState(false);

  // Action Loading states
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Recon View Mode: 'satellite' | 'thermal' | 'wireframe' | 'cctv' | 'floorplan'
  const [reconMode, setReconMode] = useState('satellite');

  // Thermal IR Recon Mode Toggle
  const [isThermalActive, setIsThermalActive] = useState(true);

  // 3D Wireframe Mesh Overlay Toggle
  const [isWireframeActive, setIsWireframeActive] = useState(true);

  // Worker/Forklift Animation Simulation Toggle
  const [isSimulatingMovement, setIsSimulatingMovement] = useState(true);

  // Dynamic Target Trackers (Simulated moving objects)
  const [targets, setTargets] = useState([
    { id: 'P_01', type: 'FORKLIFT', label: 'P_01: MOVING [FORKLIFT]', x: 48, y: 52, heading: 'NE', temp: '38.4°C', status: 'ACTIVE' },
    { id: 'P_02', type: 'STATIONARY', label: 'P_02: STATIONARY [PALLET DOCK 3]', x: 62, y: 38, heading: 'N', temp: '21.5°C', status: 'STAGING' },
    { id: 'P_03', type: 'DOCKED_TRUCK', label: 'D_03: DOCKED [FASTLOGIX TRUCK]', x: 74, y: 44, heading: 'W', temp: '42.1°C', status: 'LOADING' },
    { id: 'P_04', type: 'WALKING', label: 'P_04: WALKING [INSPECTOR]', x: 34, y: 65, heading: 'SE', temp: '36.8°C', status: 'PATROL' },
  ]);

  // Leaflet Map References for Real Google Maps Satellite
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersLayerRef = useRef(null);

  // Warehouse Lat/Lng mapping
  const WAREHOUSE_COORDS = {
    'DEL-01': [28.5284, 77.0863], // Kapashera Logistics Hub, New Delhi
    'BOM-02': [19.2812, 73.0583], // Bhiwandi Freight Depot, Mumbai
    'BLR-04': [13.0645, 77.4412], // Nelamangala Logistics Corridor, Bengaluru
    'PUN-03': [18.7512, 73.8345], // Chakan MIDC Industrial Corridor, Pune
    'HYD-05': [17.2403, 78.4294], // Shamshabad Aero Logistics Park, Hyderabad
  };

  // Initialize Real Google Maps Satellite
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const centerPos = WAREHOUSE_COORDS[activeWarehouse.code] || [28.5284, 77.0863];

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: centerPos,
        zoom: 17,
        zoomControl: false,
        attributionControl: false,
      });

      // Google Satellite Tile Layer
      const tile = L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
        maxZoom: 20,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);

      tileLayerRef.current = tile;
      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.flyTo(centerPos, 17, { duration: 1.2 });
    }
  }, [activeWarehouse.code]);

  // Periodic Movement Simulation (Drifting targets across apron)
  useEffect(() => {
    if (!isSimulatingMovement) return;

    const interval = setInterval(() => {
      setTargets((prev) =>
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

  // 1. Manual Carrier Sweep Dispatch (Visibly updates chart, queue, dispatches & docks)
  const handleCarrierSweep = async () => {
    setIsActionLoading(true);
    try {
      await fetch('/api/warehouses/carrier-sweep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ warehouseCode: activeWarehouse.code }),
      }).catch(() => {});

      // 1. Visibly decrement total queue count (e.g. from 18 to 11)
      setQueueCount((prev) => Math.max(0, prev - 7));
      setIsSweepActive(true);

      // 2. Visibly spike the inflow bar on the Throughput chart (+190 units)
      setThroughput((prev) =>
        prev.map((bar, idx) =>
          idx === prev.length - 1
            ? { ...bar, inflow: bar.inflow + 190, isSurge: true }
            : bar
        )
      );

      // 3. Prepend new active dispatch at top of the Recent Active Dispatches list
      setDispatchesList((prev) => [
        {
          id: 'SHP-1025',
          secondaryId: 'SWEEP-OUTBOUND',
          carrier: 'FastLogix Express (Cleared)',
          duration: 'Just now • Cleared',
          isNew: true,
        },
        ...prev.slice(0, 5),
      ]);

      // 4. Update Dock 3 and Dock 4 locally to dispatched status with green badge
      setDockBays((prev) =>
        prev.map((b) =>
          b.bayNo === 3 || b.bayNo === 4
            ? {
                ...b,
                departingIn: '0m (Cleared Gate)',
                status: 'Dispatched - En Route',
                isDispatched: true,
                alert: false,
              }
            : b
        )
      );

      // 5. Update Tactical Targets on satellite reconnaissance canvas
      setTargets((prev) =>
        prev.map((t) =>
          t.id === 'P_03'
            ? {
                ...t,
                label: 'D_03: EN ROUTE [DISPATCHED - 44 km/h]',
                status: 'DISPATCHED',
                heading: 'SW',
              }
            : t
        )
      );

      showToast(
        `Carrier sweep dispatched! Gate clearance approved. 7 orders routed outbound.`,
        'success'
      );
    } finally {
      setIsActionLoading(false);
    }
  };

  // 2. Manual Dock Priority Scan (Visibly sweeps laser beam and optimizes loading time)
  const handleDockScan = async () => {
    setIsActionLoading(true);
    setIsScanning(true);

    try {
      await fetch('/api/warehouses/dock-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ warehouseCode: activeWarehouse.code, bayNo: 3 }),
      }).catch(() => {});

      // Optical scan laser line sweeps for 2.2 seconds
      setTimeout(() => {
        setIsScanning(false);
        setScanVerified(true);

        // Visibly reduce average loading time (-9 minutes)
        setLoadingTime((prev) => Math.max(12, prev - 9));

        // Mark Bay 3 and 4 with AI Validated tags
        setDockBays((prev) =>
          prev.map((b) =>
            b.bayNo === 3 || b.bayNo === 4
              ? { ...b, aiScanVerified: true }
              : b
          )
        );

        // Update targets on map to AI Validated status
        setTargets((prev) =>
          prev.map((t) =>
            t.id === 'P_02'
              ? { ...t, label: 'P_02: AI VALIDATED (100% MATCH)', temp: '21.0°C' }
              : t
          )
        );

        showToast(
          `Dock priority scan complete! Optical & RFID verified (Overhead Cam 5). Loading time optimized (-9m).`,
          'success'
        );
      }, 2200);
    } catch {
      setIsScanning(false);
    } finally {
      setIsActionLoading(false);
    }
  };

  // 3. Manual Flag Bay Discrepancy (Visibly turns Bay 3 into emergency lock state)
  const handleFlagDiscrepancy = async () => {
    setIsActionLoading(true);
    try {
      await fetch('/api/warehouses/bay-discrepancy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          warehouseCode: activeWarehouse.code,
          bayNo: 3,
          reason: 'Pallet Overhang / Misalignment',
        }),
      }).catch(() => {});

      // Set active discrepancy alert
      setActiveDiscrepancy({
        bayNo: 3,
        reason: 'Pallet Overhang / Misalignment Detected',
        action: 'Safety Hold Active • Linehaul Paused',
        time: 'Just now',
      });

      // Update Bay 3 visibly to Safety Lock alert
      setDockBays((prev) =>
        prev.map((b) =>
          b.bayNo === 3
            ? {
                ...b,
                status: 'Safety Lock - Misaligned',
                isHighlighted: true,
                alert: true,
                departingIn: 'HOLD (Safety Lock)',
              }
            : b
        )
      );

      // Flash target P_02 on map as Anomaly
      setTargets((prev) =>
        prev.map((t) =>
          t.id === 'P_02'
            ? {
                ...t,
                label: '⚠️ ANOMALY: PALLET OVERHANG [BAY 3]',
                temp: '51.8°C (WARN)',
                status: 'CRITICAL',
              }
            : t
        )
      );

      showToast(
        `Discrepancy logged for Bay #3: Misaligned Pallet. Safety hold activated.`,
        'warning'
      );
    } finally {
      setIsActionLoading(false);
    }
  };

  // Resolve Discrepancy (Clears Safety Hold and restores normal loading)
  const handleResolveDiscrepancy = () => {
    setActiveDiscrepancy(null);
    setDockBays((prev) =>
      prev.map((b) =>
        b.bayNo === 3
          ? {
              ...b,
              status: 'Loading - In Progress',
              alert: false,
              departingIn: '14m',
            }
          : b
      )
    );
    setTargets((prev) =>
      prev.map((t) =>
        t.id === 'P_02'
          ? {
              ...t,
              label: 'P_02: STATIONARY [PALLET DOCK 3]',
              temp: '21.5°C',
              status: 'STAGING',
            }
          : t
      )
    );
    showToast(
      `Bay #3 discrepancy resolved. Safety hold released. Dock restored to normal loading.`,
      'success'
    );
  };

  // Reset Hub Demo State
  const handleResetHubDemo = () => {
    setDockBays(activeWarehouse.dockLoadingBays);
    setThroughput(activeWarehouse.hourlyThroughput);
    setQueueCount(parseInt(activeWarehouse.metrics.totalDispatchQueue) || 18);
    setLoadingTime(parseInt(activeWarehouse.metrics.averageLoadingTime) || 38);
    setDispatchesList(activeWarehouse.recentActiveDispatches);
    setActiveDiscrepancy(null);
    setIsScanning(false);
    setScanVerified(false);
    setIsSweepActive(false);
    showToast(
      `Hub demo state reset to baseline values for ${activeWarehouse.name}.`,
      'info'
    );
  };

  // 4. Update Bay from Manual Modal
  const handleSaveBay = (updatedBay) => {
    setDockBays((prev) =>
      prev.map((b) => (b.bayNo === updatedBay.bayNo ? updatedBay : b))
    );
    setActiveEditingBay(null);
    showToast(`Updated Dock Bay #${updatedBay.bayNo} successfully!`, 'success');
  };

  const coords = WAREHOUSE_COORDS[activeWarehouse.code] || [28.5284, 77.0863];

  return (
    <div className="space-y-4 pt-1">
      {/* ========================================================= */}
      {/* TOP HEADER: Title, Subtitle Selector & View Floorplan Button */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Fulfillment Centers & Regional Depots
          </h1>

          <div className="flex flex-wrap items-center gap-2 mt-1">
            <Warehouse className="w-4 h-4 text-blue-600" />

            {/* Warehouse Dropdown Switcher */}
            <select
              value={activeWarehouse.code}
              onChange={(e) => setSelectedCode(e.target.value)}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold px-2.5 py-1 rounded-md border border-slate-200 focus:outline-none cursor-pointer"
            >
              {warehousesList.map((wh) => (
                <option key={wh.code} value={wh.code}>
                  {wh.name} ({wh.code})
                </option>
              ))}
            </select>

            <span className="text-slate-300">•</span>
            <span className="text-xs font-semibold text-slate-500">
              {activeWarehouse.city}
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-xs font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              GPS: {coords[0].toFixed(4)}° N, {coords[1].toFixed(4)}° E
            </span>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => setWarehouseViewMode('twin')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                warehouseViewMode === 'twin'
                  ? 'bg-blue-600 text-white font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
              <span>🏭 3D Warehouse Twin</span>
              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono bg-white/20 text-white">
                Accurate
              </span>
            </button>
            <button
              onClick={() => setWarehouseViewMode('recon')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                warehouseViewMode === 'recon'
                  ? 'bg-white text-blue-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-blue-600" />
              <span>Docks & Satellite Recon</span>
            </button>
            <button
              onClick={() => setWarehouseViewMode('floorplan')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                warehouseViewMode === 'floorplan'
                  ? 'bg-white text-blue-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5 text-purple-600" />
              <span>Floorplan</span>
            </button>
          </div>

          <button
            onClick={() => setIsFloorplanModalOpen(true)}
            className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Floorplan Modal</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3D CYBER-PHYSICAL WAREHOUSE DIGITAL TWIN VIEW             */}
      {/* ========================================================= */}
      {warehouseViewMode === 'twin' && (
        <div className="space-y-4">
          <IsometricCorridorTwin showToast={showToast} />
        </div>
      )}

      {/* ========================================================= */}
      {/* 2D WAREHOUSE FLOORPLAN VIEW                               */}
      {/* ========================================================= */}
      {warehouseViewMode === 'floorplan' && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <WarehouseFloorMap />
        </div>
      )}

      {/* ========================================================= */}
      {/* 3-COLUMN RECON LAYOUT MATCHING USER REFERENCE SCREENSHOT  */}
      {/* ========================================================= */}
      {warehouseViewMode === 'recon' && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ========================================================= */}
        {/* LEFT PANEL: Hub's Metadata (col-span-3) */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              LEFT PANEL
              <span className="block text-slate-700 font-semibold normal-case text-xs">
                Hub's Metadata
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {activeWarehouse.stockHealth}% Health
            </span>
          </div>

          {/* Card 1: Hub Info & Specs */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Name:</div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5 leading-snug">
                  {activeWarehouse.name}
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex-shrink-0">
                {activeWarehouse.stockHealth}% Health
              </span>
            </div>

            {/* Address */}
            <div className="flex items-start gap-1.5 text-xs text-slate-600 pt-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
              <span className="leading-relaxed text-[11px]">{activeWarehouse.address}</span>
            </div>

            {/* Specs Table */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-[11px]">Daily Capacity:</span>
                <span className="font-bold text-slate-800 font-mono text-[11px]">
                  {activeWarehouse.dailyCapacity}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-[11px]">Utilization Rate:</span>
                <span className="font-bold text-blue-600 font-mono text-[11px]">
                  {activeWarehouse.utilizationRate}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-[11px]">Active Loading Docks:</span>
                <span className="font-bold text-slate-800 font-mono text-[11px]">
                  {activeWarehouse.activeLoadingDocksCount} Bays
                </span>
              </div>
            </div>

            {/* Shift Manager */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-slate-500 text-[11px]">Shift Manager:</span>
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-full bg-slate-200 border border-slate-300 overflow-hidden flex items-center justify-center flex-shrink-0">
                  <User className="w-3 h-3 text-slate-600" />
                </div>
                <span className="font-bold text-slate-900 text-[11px]">
                  {activeWarehouse.shiftManager.name}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Active Zones */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5">
            <div className="text-xs font-bold text-slate-800">Active Zones</div>
            <div className="flex flex-wrap gap-1.5">
              {activeWarehouse.zones.map((zone, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200"
                >
                  {zone}
                </span>
              ))}
            </div>
          </div>

          {/* Card 3: Staff-time & Shift Progression Timeline */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-800">Staff-time</div>
              <button
                onClick={() => showToast(`Inspecting Bay staff check-in logs for ${activeWarehouse.name}...`, 'info')}
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
              >
                Inspect Bay →
              </button>
            </div>

            {/* Stepper Timeline */}
            <div className="relative pl-5 space-y-3.5 text-xs">
              <div className="absolute left-2.5 top-2.5 bottom-2.5 w-0.5 bg-blue-200"></div>

              {activeWarehouse.staffCheckIns.map((st) => (
                <div key={st.id} className="relative flex items-center justify-between gap-2">
                  <div className="absolute -left-5 top-0.5 w-5 h-5 rounded-full bg-blue-50 border border-blue-400 flex items-center justify-center">
                    <User className="w-2.5 h-2.5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-800">{st.role}</div>
                    <div className="text-[10px] text-slate-500">Checked at: {st.time}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    {st.status}
                  </span>
                </div>
              ))}

              {/* Shift Progression final node */}
              <div className="relative flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                <div className="absolute -left-5 top-2.5 w-5 h-5 rounded-full bg-white border-2 border-blue-600 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-800">
                    {activeWarehouse.shiftProgression.title}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {activeWarehouse.shiftProgression.supervisor}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* CENTRAL WORKSPACE: Dock Loading Bays & Tactical Google Maps (col-span-6) */}
        {/* ========================================================= */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              CENTRAL WORKSPACE
              <span className="block text-slate-700 font-semibold normal-case text-xs">
                Active Dock Loading Bays (1 to 8)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                Click Any Dock to Edit
              </span>
              <div className="flex items-center gap-1 text-xs text-slate-600 font-semibold cursor-pointer">
                <span>Trucks</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>

          {/* Active Dock Loading Bays Grid (Manual Interactive Docks 1 to 8) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 relative">
            {/* Optical / RFID Scanner Laser Line Animation Overlay */}
            {isScanning && (
              <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden rounded-xl border-2 border-cyan-400">
                <div className="w-full h-1.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_#22d3ee] animate-scanline"></div>
                <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-cyan-950/90 text-cyan-300 border border-cyan-500 rounded-full px-3 py-1 text-[10px] font-mono font-bold shadow-xl flex items-center gap-1.5 animate-pulse">
                  <Barcode className="w-3.5 h-3.5 animate-spin" />
                  <span>AI OPTICAL & RFID SCANNING ACTIVE (CAM 5)...</span>
                </div>
              </div>
            )}

            {/* Bay 3: Active Loading / Dispatched / Safety Hold */}
            <div
              onClick={() => setActiveEditingBay(dockBays[2])}
              className={`rounded-xl p-3.5 space-y-2.5 cursor-pointer transition-all ${
                dockBays[2]?.alert
                  ? 'bg-rose-50 border-2 border-rose-500 shadow-md ring-2 ring-rose-200'
                  : dockBays[2]?.isDispatched
                  ? 'bg-emerald-50 border-2 border-emerald-400 shadow-xs'
                  : 'bg-blue-50/70 border border-blue-200 hover:border-blue-400 hover:bg-blue-50 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      dockBays[2]?.alert
                        ? 'bg-rose-100 text-rose-700'
                        : dockBays[2]?.isDispatched
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {dockBays[2]?.alert ? (
                      <AlertTriangle className="w-4 h-4 animate-bounce" />
                    ) : dockBays[2]?.isDispatched ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Truck className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span>{dockBays[2]?.label || 'Dock 3'}</span>
                      {dockBays[2]?.aiScanVerified && (
                        <span className="text-[9px] bg-cyan-100 text-cyan-800 font-bold px-1.5 py-0.2 rounded border border-cyan-300">
                          AI Validated
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-[10px] font-semibold ${
                        dockBays[2]?.alert
                          ? 'text-rose-700 font-bold'
                          : dockBays[2]?.isDispatched
                          ? 'text-emerald-700 font-bold'
                          : 'text-slate-500'
                      }`}
                    >
                      {dockBays[2]?.status || 'Loading - In Progress'}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    dockBays[2]?.alert
                      ? 'bg-rose-200 text-rose-900 font-black'
                      : dockBays[2]?.isDispatched
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'text-blue-600 bg-blue-100/70'
                  }`}
                >
                  {dockBays[2]?.alert ? 'SAFETY HOLD' : dockBays[2]?.isDispatched ? 'DISPATCHED' : 'Edit Bay'}
                </span>
              </div>

              {/* Shipment info pill & Carrier Logo */}
              <div
                className={`flex items-center justify-between bg-white rounded-lg p-2 shadow-2xs border ${
                  dockBays[2]?.alert ? 'border-rose-300' : 'border-blue-200'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Box className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono text-xs font-bold text-slate-900">
                    {dockBays[2]?.shipment || 'SHP-1025'}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 rounded bg-rose-600 text-white font-black text-[9px] flex items-center justify-center">
                    F
                  </div>
                  <div className="text-[10px] text-slate-700">
                    <span className="font-mono font-bold block leading-none">
                      {dockBays[2]?.shipment || 'SHP-1025'}
                    </span>
                    <span className="text-[9px] text-slate-500">
                      {dockBays[2]?.carrier || 'FastLogix Express'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                {dockBays[2]?.alert ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleResolveDiscrepancy();
                    }}
                    className="text-[10px] font-bold text-rose-700 hover:text-rose-900 bg-rose-100 hover:bg-rose-200 px-2 py-0.5 rounded transition-colors cursor-pointer"
                  >
                    Resolve Hold →
                  </button>
                ) : (
                  <span className="text-[10px] text-slate-400 font-mono">
                    Gate #03 North
                  </span>
                )}
                <span
                  className={`text-[11px] font-bold ${
                    dockBays[2]?.alert
                      ? 'text-rose-700'
                      : dockBays[2]?.isDispatched
                      ? 'text-emerald-700'
                      : 'text-rose-600'
                  }`}
                >
                  {dockBays[2]?.isDispatched
                    ? '✓ Cleared Outbound'
                    : dockBays[2]?.alert
                    ? 'Hold: Safety Alert'
                    : `Departing in ${dockBays[2]?.departingIn || '14m'}`}
                </span>
              </div>
            </div>

            {/* Bay 4: Active Loading / Dispatched */}
            <div
              onClick={() => setActiveEditingBay(dockBays[3])}
              className={`rounded-xl p-3.5 space-y-2.5 cursor-pointer transition-all ${
                dockBays[3]?.isDispatched
                  ? 'bg-emerald-50 border-2 border-emerald-400 shadow-xs'
                  : 'bg-blue-50/70 border border-blue-200 hover:border-blue-400 hover:bg-blue-50 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      dockBays[3]?.isDispatched
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {dockBays[3]?.isDispatched ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Truck className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span>{dockBays[3]?.label || 'Dock 4'}</span>
                      {dockBays[3]?.aiScanVerified && (
                        <span className="text-[9px] bg-cyan-100 text-cyan-800 font-bold px-1.5 py-0.2 rounded border border-cyan-300">
                          AI Validated
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-[10px] font-semibold ${
                        dockBays[3]?.isDispatched
                          ? 'text-emerald-700 font-bold'
                          : 'text-slate-500'
                      }`}
                    >
                      {dockBays[3]?.status || 'Loading - In Progress'}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    dockBays[3]?.isDispatched
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'text-blue-600 bg-blue-100/70'
                  }`}
                >
                  {dockBays[3]?.isDispatched ? 'DISPATCHED' : 'Edit Bay'}
                </span>
              </div>

              <div className="flex items-center justify-between bg-white rounded-lg p-2 shadow-2xs border border-blue-200">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-rose-600 text-white font-black text-[9px] flex items-center justify-center">
                    F
                  </div>
                  <div>
                    <div className="font-mono font-bold text-xs text-slate-900">
                      {dockBays[3]?.shipment || 'SHP-1025'}
                    </div>
                    <div className="text-[9px] text-slate-500">
                      {dockBays[3]?.carrier || 'FastLogix Express'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <span className="text-[10px] text-slate-400 font-mono">
                  Gate #04 North
                </span>
                <span
                  className={`text-[11px] font-bold ${
                    dockBays[3]?.isDispatched ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {dockBays[3]?.isDispatched
                    ? '✓ Cleared Outbound'
                    : `Departing in ${dockBays[3]?.departingIn || '14m'}`}
                </span>
              </div>
            </div>
          </div>

          {/* Lower Bays 5 to 8 (All Manually Clickable) */}
          <div className="grid grid-cols-2 gap-3.5 text-xs">
            {/* Dock 5 */}
            <div
              onClick={() => setActiveEditingBay(dockBays[4])}
              className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-3 flex items-center justify-between shadow-2xs cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                  <Warehouse className="w-3.5 h-3.5 text-blue-600" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-[11px]">Dock 5</div>
                  <div className="text-[10px] text-slate-500">{dockBays[4]?.status || 'Unloading'}</div>
                </div>
              </div>
              <span className="text-[9px] font-mono text-slate-400">{dockBays[4]?.shipment || 'SHP-1026'}</span>
            </div>

            {/* Dock 6 */}
            <div
              onClick={() => setActiveEditingBay(dockBays[5])}
              className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-3 flex items-center justify-between shadow-2xs cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                  <Warehouse className="w-3.5 h-3.5 text-blue-600" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-[11px]">Dock 6</div>
                  <div className="text-[10px] text-slate-500">{dockBays[5]?.status || 'Unloading'}</div>
                </div>
              </div>
              <span className="text-[9px] font-mono text-slate-400">{dockBays[5]?.shipment || 'SHP-1027'}</span>
            </div>

            {/* Dock 7 */}
            <div
              onClick={() => setActiveEditingBay(dockBays[6])}
              className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-3 flex items-center justify-between shadow-2xs cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                  <Warehouse className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-[11px]">Dock 7</div>
                  <div className="text-[10px] text-slate-400">{dockBays[6]?.status || 'Available'}</div>
                </div>
              </div>
              <span className="text-[9px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">Ready</span>
            </div>

            {/* Dock 8 */}
            <div
              onClick={() => setActiveEditingBay(dockBays[7])}
              className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-3 flex items-center justify-between shadow-2xs cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                  <Warehouse className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-[11px]">Dock 8</div>
                  <div className="text-[10px] text-slate-400">{dockBays[7]?.status || 'Available'}</div>
                </div>
              </div>
              <span className="text-[9px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">Ready</span>
            </div>
          </div>

          {/* ========================================================= */}
          {/* TACTICAL GOOGLE MAPS RECON & DIGITAL TWIN CANVAS          */}
          {/* (Replaces static images with live interactive mapping)    */}
          {/* ========================================================= */}
          <div className="bg-slate-950 rounded-xl border border-slate-700/80 overflow-hidden shadow-xl text-white space-y-0 relative">
            {/* Top Tactical Google Maps Search Bar & Pill Controls */}
            <div className="bg-slate-900/90 backdrop-blur-md px-3.5 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              {/* Google Maps Search & Coordinate Pin */}
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
                  <Globe className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5 font-mono">
                    <span>{activeWarehouse.name}</span>
                    <span className="text-[10px] text-blue-400 bg-blue-950 px-1.5 py-0.2 rounded border border-blue-800">
                      GOOGLE MAPS 3D MESH
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {coords[0].toFixed(4)}° N, {coords[1].toFixed(4)}° E • ELEVATION: 216m • AZIMUTH: 184°
                  </div>
                </div>
              </div>

              {/* Mode Pills: Satellite 3D | Thermal IR | Wireframe Mesh */}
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
              <div ref={mapContainerRef} className="w-full h-full z-0 opacity-80 filter contrast-125"></div>

              {/* 2. 3D Wireframe Building Mesh Overlay (SVG) */}
              {isWireframeActive && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 600 360">
                  <defs>
                    <linearGradient id="wireframeGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#00F0FF" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0.8" />
                    </linearGradient>
                  </defs>

                  {/* 3D Isometric Building Roof Polygonal Mesh */}
                  <polygon
                    points="140,80 440,70 540,160 220,180"
                    fill="rgba(6, 182, 212, 0.08)"
                    stroke="url(#wireframeGrad)"
                    strokeWidth="2"
                    strokeDasharray="4 2"
                  />
                  <line x1="140" y1="80" x2="140" y2="240" stroke="#00F0FF" strokeWidth="2" />
                  <line x1="440" y1="70" x2="440" y2="230" stroke="#00F0FF" strokeWidth="2" />
                  <line x1="540" y1="160" x2="540" y2="300" stroke="#00F0FF" strokeWidth="2" />
                  <line x1="220" y1="180" x2="220" y2="320" stroke="#00F0FF" strokeWidth="2" />
                  <line x1="140" y1="240" x2="220" y2="320" stroke="#00F0FF" strokeWidth="2" />
                  <line x1="220" y1="320" x2="540" y2="300" stroke="#00F0FF" strokeWidth="2" />

                  {/* Loading Dock Doors 1 to 8 Wireframe Outlines */}
                  <rect x="230" y="270" width="30" height="42" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" strokeWidth="1.5" />
                  <text x="245" y="265" textAnchor="middle" fill="#10B981" fontSize="8" fontFamily="monospace">D-01</text>

                  <rect x="270" y="268" width="30" height="42" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" strokeWidth="1.5" />
                  <text x="285" y="263" textAnchor="middle" fill="#10B981" fontSize="8" fontFamily="monospace">D-02</text>

                  <rect x="310" y="265" width="32" height="44" fill="rgba(37, 99, 235, 0.3)" stroke="#38BDF8" strokeWidth="2" />
                  <text x="326" y="260" textAnchor="middle" fill="#38BDF8" fontSize="8" fontWeight="bold" fontFamily="monospace">D-03</text>

                  <rect x="350" y="263" width="32" height="44" fill="rgba(37, 99, 235, 0.3)" stroke="#38BDF8" strokeWidth="2" />
                  <text x="366" y="258" textAnchor="middle" fill="#38BDF8" fontSize="8" fontWeight="bold" fontFamily="monospace">D-04</text>

                  <rect x="390" y="260" width="30" height="42" fill="rgba(245, 158, 11, 0.2)" stroke="#F59E0B" strokeWidth="1.5" />
                  <text x="405" y="255" textAnchor="middle" fill="#F59E0B" fontSize="8" fontFamily="monospace">D-05</text>

                  <rect x="430" y="258" width="30" height="42" fill="rgba(245, 158, 11, 0.2)" stroke="#F59E0B" strokeWidth="1.5" />
                  <text x="445" y="253" textAnchor="middle" fill="#F59E0B" fontSize="8" fontFamily="monospace">D-06</text>

                  <rect x="470" y="255" width="30" height="42" fill="rgba(148, 163, 184, 0.2)" stroke="#94A3B8" strokeWidth="1.5" />
                  <text x="485" y="250" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="monospace">D-07</text>

                  <rect x="505" y="252" width="30" height="42" fill="rgba(148, 163, 184, 0.2)" stroke="#94A3B8" strokeWidth="1.5" />
                  <text x="520" y="247" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="monospace">D-08</text>

                  {/* Ground Perimeter Grid Lines */}
                  <line x1="80" y1="340" x2="580" y2="340" stroke="#00F0FF" strokeWidth="1" strokeDasharray="6 4" opacity="0.6" />
                  <line x1="120" y1="310" x2="570" y2="310" stroke="#00F0FF" strokeWidth="1" strokeDasharray="6 4" opacity="0.4" />
                </svg>
              )}

              {/* 3. Thermal IR Heatmap Blobs Overlay */}
              {isThermalActive && (
                <div className="absolute inset-0 pointer-events-none z-10">
                  {targets.map((t) => (
                    <div
                      key={t.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-out"
                      style={{ left: `${t.x}%`, top: `${t.y}%` }}
                    >
                      {/* Thermal IR Heatmap Radial Gradient */}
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

              {/* 4. Interactive Target Markers & Pins (Just like the monitor image) */}
              <div className="absolute inset-0 z-20 pointer-events-auto">
                {targets.map((t) => (
                  <div
                    key={t.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-out cursor-pointer group"
                    style={{ left: `${t.x}%`, top: `${t.y}%` }}
                    onClick={() => showToast(`Tactical Lock on ${t.label} (Temp: ${t.temp})`, 'info')}
                  >
                    {/* Crosshair indicator */}
                    <div className="relative flex flex-col items-center">
                      <div className="w-5 h-5 rounded-full border-2 border-amber-400 bg-amber-500/30 flex items-center justify-center shadow-lg group-hover:scale-125 transition-transform">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                      </div>

                      {/* Tactical HUD Target Label Badge */}
                      <div className="mt-1 bg-slate-950/90 text-amber-300 border border-amber-500/60 rounded px-2 py-0.5 font-mono text-[9px] font-bold whitespace-nowrap shadow-md flex items-center gap-1">
                        <span>{t.label}</span>
                        <span className="text-white text-[8px] opacity-75">• {t.temp}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 5. Floating Tactical HUD Box (Top-Left, matching reference photo) */}
              <div className="absolute top-3 left-3 z-30 bg-slate-950/90 backdrop-blur-md border border-amber-500/50 rounded-lg p-2.5 font-mono text-[9px] text-white shadow-xl space-y-1 pointer-events-none">
                <div className="text-amber-400 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>GPS STATUS: LOCK ACTIVE</span>
                </div>
                <div className="text-slate-300">ACT_STATE: ACQUIRING... [REALTIME]</div>
                <div className="text-slate-300">
                  GPS LOCATION: <b className="text-white">{coords[0].toFixed(4)}° N, {coords[1].toFixed(4)}° E</b>
                </div>
                <div className="text-slate-300">
                  DOCK CONCURRENT: <b className="text-emerald-400">4 TRUCKS ACTIVE</b>
                </div>
                <div className="text-amber-400/90 text-[8px]">
                  THERMAL_IR: SENSORS OPTIMAL [8.0-14.0 µm]
                </div>
              </div>

              {/* 6. Inset Right Telemetry Drawer (Cyberpunk / Tactical GIS HUD) */}
              <div className="absolute top-3 right-3 bottom-12 w-36 z-30 bg-slate-950/90 backdrop-blur-md border border-slate-700/80 rounded-lg p-2 font-mono text-[9px] text-slate-300 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="text-cyan-400 font-bold flex items-center justify-between border-b border-slate-800 pb-1">
                    <span>SAT_RECON</span>
                    <span className="text-emerald-400">94%</span>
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

              {/* 7. Bottom Tactical HUD Bar (Matching reference photo) */}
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
                      if (mapInstanceRef.current) {
                        mapInstanceRef.current.setView(coords, 18, { animate: true });
                      }
                      showToast('Re-centered Google Satellite 3D map on active warehouse apron.', 'info');
                    }}
                    className="px-2 py-0.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-[8px] font-bold cursor-pointer transition-colors"
                  >
                    Center Recon
                  </button>
                  <button
                    onClick={() => setIsFloorplanModalOpen(true)}
                    className="px-2 py-0.5 bg-purple-700 hover:bg-purple-600 text-white rounded text-[8px] font-bold cursor-pointer transition-colors"
                  >
                    2D Blueprint
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Card: Zone A (Pharma) Telemetry Banner */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">
                  {activeWarehouse.pharmaZone.name}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  {activeWarehouse.pharmaZone.status}
                </span>
              </div>

              <div className="flex items-center gap-4 mt-1.5 text-xs">
                <div className="text-slate-600">
                  Temperature: <b className="text-slate-900 font-mono">{activeWarehouse.pharmaZone.temperature}</b>
                </div>
                <div className="text-slate-500 flex items-center gap-1">
                  <span>Temperature: {activeWarehouse.pharmaZone.ambientTemp}</span>
                  <Info className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </div>
            </div>

            {/* Dynamic Continuous Waveform SVG */}
            <div className="w-48 h-10 flex-shrink-0">
              <svg viewBox="0 0 200 40" className="w-full h-full">
                <path
                  d="M 0 25 Q 25 10, 50 25 T 100 25 T 150 15 T 175 30 T 200 22"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT PANEL: Hourly Throughput Status, Metrics & Actions (col-span-3) */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              RIGHT PANEL
              <span className="block text-slate-700 font-semibold normal-case text-xs">
                Hourly Throughput Status
              </span>
            </div>

            {/* Chart Legend */}
            <div className="flex items-center gap-2 text-[10px]">
              <span className="flex items-center gap-1 text-slate-600 font-medium">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span> Target
              </span>
              <span className="flex items-center gap-1 text-slate-600 font-medium">
                <span className={`w-2 h-2 rounded-full ${isSweepActive ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>{' '}
                {isSweepActive ? 'Outflow Surge' : 'In-outflow'}
              </span>
            </div>
          </div>

          {/* Card 1: Hourly Throughput Bar Chart (Visibly Reactive to Carrier Sweep) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2">
            <div className="relative h-44 flex items-end pt-4 pb-1">
              {/* Y-axis markers on left */}
              <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between text-[9px] font-mono text-slate-400 select-none">
                <span>1500</span>
                <span>800</span>
                <span>300</span>
                <span>200</span>
                <span>0</span>
              </div>

              {/* Dual Bar Chart Columns */}
              <div className="ml-8 w-full h-full flex items-end justify-between gap-1.5 border-b border-slate-200 pb-1">
                {throughput.map((bar, i) => {
                  const maxVal = 1000;
                  const targetHeight = Math.min(100, Math.max(10, (bar.target / maxVal) * 100));
                  const inflowHeight = Math.min(100, Math.max(10, (bar.inflow / maxVal) * 100));

                  return (
                    <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                      <div className="w-full flex items-end justify-center gap-0.5 h-full">
                        {/* Target Bar (Blue) */}
                        <div
                          className="w-1.5 md:w-2 bg-blue-600 rounded-t-xs transition-all duration-300 group-hover:bg-blue-500"
                          style={{ height: `${targetHeight}%` }}
                          title={`Target: ${bar.target}`}
                        ></div>
                        {/* Inflow Bar (Rose / Emerald on Surge) */}
                        <div
                          className={`w-1.5 md:w-2 rounded-t-xs transition-all duration-500 group-hover:opacity-80 ${
                            bar.isSurge
                              ? 'bg-emerald-500 ring-2 ring-emerald-300 animate-pulse'
                              : 'bg-rose-500'
                          }`}
                          style={{ height: `${inflowHeight}%` }}
                          title={`Inflow: ${bar.inflow}${bar.isSurge ? ' (+190 Carrier Sweep Surge)' : ''}`}
                        ></div>
                      </div>
                      <span className="text-[9px] font-mono text-slate-500 mt-1">
                        {bar.hour.replace('b', '')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {isSweepActive && (
              <div className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-1 rounded border border-emerald-200 flex items-center justify-between animate-in fade-in">
                <span>⚡ Carrier Sweep Inflow Surge</span>
                <span className="font-mono">+190 units at 18:00</span>
              </div>
            )}
          </div>

          {/* Card 2: Metrics (Visibly Reactive to Sweep & Dock Priority Scan) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-800">Metrics</div>
              {(isSweepActive || scanVerified || activeDiscrepancy) && (
                <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                  Live Reactive
                </span>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-slate-600">
                <FileText className="w-4 h-4 text-slate-400" />
                <span>Total Dispatch Queue</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900 font-mono transition-all">
                  {queueCount} Orders pending
                </span>
                {isSweepActive && (
                  <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-300 animate-in fade-in">
                    -7 Swept
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-slate-600">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Average Loading Time</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900 font-mono transition-all">
                  {loadingTime} minutes
                </span>
                {scanVerified && (
                  <span className="text-[9px] font-bold text-cyan-700 bg-cyan-50 px-1.5 py-0.2 rounded border border-cyan-300 animate-in fade-in">
                    -9m AI Scan
                  </span>
                )}
              </div>
            </div>

            {/* Active Discrepancy indicator in Metrics */}
            {activeDiscrepancy && (
              <div className="flex items-center justify-between pt-1.5 border-t border-rose-200 text-rose-700 font-bold bg-rose-50 -mx-4 -mb-4 p-2.5 rounded-b-xl">
                <div className="flex items-center gap-1.5 text-[11px]">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 animate-bounce" />
                  <span>1 Bay Safety Hold Active</span>
                </div>
                <button
                  onClick={handleResolveDiscrepancy}
                  className="text-[10px] text-rose-900 font-bold bg-rose-200 hover:bg-rose-300 px-2 py-0.5 rounded cursor-pointer"
                >
                  Resolve →
                </button>
              </div>
            )}
          </div>

          {/* Card 3: Recent Active Dispatches (Visibly Reactive to Carrier Sweep) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-800">Recent Active dispatches</div>
              {isSweepActive && (
                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                  Updated Just Now
                </span>
              )}
            </div>

            <div className="space-y-2 text-xs font-mono">
              {dispatchesList.map((disp, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between text-[11px] py-1 border-b border-slate-50 last:border-none transition-all ${
                    disp.isNew ? 'bg-emerald-50/90 -mx-2 px-2 rounded font-bold' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-slate-900 font-bold">{disp.id}</span>
                    <span className={disp.isNew ? 'text-emerald-800 font-bold' : 'text-slate-500'}>
                      {disp.secondaryId}
                    </span>
                    {disp.isNew && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] ${
                      disp.isNew ? 'text-emerald-700 font-bold' : 'text-slate-500'
                    }`}
                  >
                    {disp.duration}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 4: Control Actions (3 Large Action Buttons + Alert Banner) */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Control Actions
              </div>
              <button
                onClick={handleResetHubDemo}
                className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                title="Reset data to initial state"
              >
                Reset Hub State ↺
              </button>
            </div>

            {/* Prominent Safety Hold Banner when Discrepancy is Active */}
            {activeDiscrepancy && (
              <div className="bg-rose-50 border-2 border-rose-500 rounded-xl p-3 shadow-md text-rose-900 space-y-1.5 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700">
                    <AlertTriangle className="w-4 h-4 text-rose-600 animate-bounce" />
                    <span>⚠️ SAFETY LOCK ACTIVE: BAY #3</span>
                  </div>
                  <span className="text-[9px] font-mono font-bold bg-rose-200 text-rose-900 px-1.5 py-0.5 rounded">
                    HOLD ACTIVE
                  </span>
                </div>
                <div className="text-[11px] text-rose-800">
                  {activeDiscrepancy.reason}. Linehaul truck hold enforced. Shift manager notified.
                </div>
                <button
                  onClick={handleResolveDiscrepancy}
                  className="w-full mt-1 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Resolve & Release Safety Hold</span>
                </button>
              </div>
            )}

            {/* Button 1: Dispatch Carrier Sweep */}
            <button
              onClick={handleCarrierSweep}
              disabled={isActionLoading}
              className={`w-full py-2.5 px-4 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                isSweepActive
                  ? 'bg-emerald-600 hover:bg-emerald-700 ring-2 ring-emerald-300'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isActionLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : isSweepActive ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <ArrowUpRight className="w-4 h-4" />
              )}
              <span>
                {isSweepActive ? '✓ Carrier Sweep Active (7 Cleared)' : 'Dispatch Carrier Sweep'}
              </span>
            </button>

            {/* Button 2: Trigger Dock Priority Scan */}
            <button
              onClick={handleDockScan}
              disabled={isActionLoading || isScanning}
              className={`w-full py-2.5 px-4 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                isScanning
                  ? 'bg-cyan-700 animate-pulse'
                  : scanVerified
                  ? 'bg-cyan-800 hover:bg-cyan-900 ring-2 ring-cyan-300'
                  : 'bg-blue-700 hover:bg-blue-800'
              }`}
            >
              {isScanning ? (
                <Barcode className="w-4 h-4 animate-spin" />
              ) : scanVerified ? (
                <CheckCircle2 className="w-4 h-4 text-cyan-300" />
              ) : (
                <Barcode className="w-4 h-4" />
              )}
              <span>
                {isScanning
                  ? 'Scanning Optical & RFID...'
                  : scanVerified
                  ? '✓ Dock Scan Confirmed (-9m Saved)'
                  : 'Trigger Dock Priority Scan'}
              </span>
            </button>

            {/* Button 3: Flag Bay Discrepancy / Resolve */}
            {activeDiscrepancy ? (
              <button
                onClick={handleResolveDiscrepancy}
                disabled={isActionLoading}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Resolve Bay 3 Safety Hold</span>
              </button>
            ) : (
              <button
                onClick={handleFlagDiscrepancy}
                disabled={isActionLoading}
                className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Flag className="w-4 h-4" />
                <span>Flag Bay Discrepancy</span>
              </button>
            )}
          </div>
        </div>
      </div>
      )}

      {/* ========================================================= */}
      {/* MANUAL DOCK BAY OPERATIONS MODAL                          */}
      {/* (Allows user to manually edit any dock, assign truck/etc) */}
      {/* ========================================================= */}
      {activeEditingBay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Manual Bay Control: {activeEditingBay.label}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {activeWarehouse.name} ({activeWarehouse.code})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveEditingBay(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Bay Status Selector */}
            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-700">Dock Loading Status</label>
              <select
                value={activeEditingBay.status}
                onChange={(e) => setActiveEditingBay({ ...activeEditingBay, status: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg font-semibold text-slate-800"
              >
                <option value="Loading - In Progress">Loading - In Progress</option>
                <option value="Unloading">Unloading</option>
                <option value="Available">Available (Ready for Inbound)</option>
                <option value="Dispatched - En Route">Dispatched - En Route</option>
                <option value="Safety Lock - Misaligned">Safety Lock - Misaligned</option>
              </select>
            </div>

            {/* Assigned Shipment */}
            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-700">Assigned Shipment / Tracking ID</label>
              <input
                type="text"
                value={activeEditingBay.shipment || ''}
                onChange={(e) => setActiveEditingBay({ ...activeEditingBay, shipment: e.target.value })}
                placeholder="SHP-1025"
                className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg font-mono font-bold text-slate-800"
              />
            </div>

            {/* Assigned Carrier */}
            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-700">Linehaul Carrier</label>
              <input
                type="text"
                value={activeEditingBay.carrier || ''}
                onChange={(e) => setActiveEditingBay({ ...activeEditingBay, carrier: e.target.value })}
                placeholder="FastLogix Express"
                className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg font-semibold text-slate-800"
              />
            </div>

            {/* Departure Timer */}
            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-700">Departure Window</label>
              <input
                type="text"
                value={activeEditingBay.departingIn || ''}
                onChange={(e) => setActiveEditingBay({ ...activeEditingBay, departingIn: e.target.value })}
                placeholder="14m"
                className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg font-bold text-rose-600"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  const cleared = {
                    ...activeEditingBay,
                    status: 'Available',
                    shipment: null,
                    carrier: null,
                    departingIn: null,
                    isHighlighted: false,
                  };
                  handleSaveBay(cleared);
                }}
                className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
              >
                Clear Bay
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveEditingBay(null)}
                  className="px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveBay(activeEditingBay)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2D WAREHOUSE FLOORPLAN INTERACTIVE MODAL */}
      {/* ========================================================= */}
      {isFloorplanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center">
                  <Warehouse className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    2D Warehouse Floorplan Architecture
                  </h3>
                  <p className="text-xs text-slate-500">
                    {activeWarehouse.name} ({activeWarehouse.code}) • Picking Aisles, Docks & Forklift Routing
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsFloorplanModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Interactive 2D Blueprint */}
            <WarehouseFloorMap />

            <div className="flex items-center justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsFloorplanModalOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                Close Floorplan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inline Keyframe for Optical Scanner Beam */}
      <style>{`
        @keyframes scanlineAnim {
          0% { transform: translateY(0%); opacity: 0.8; }
          50% { transform: translateY(180px); opacity: 1; }
          100% { transform: translateY(0%); opacity: 0.8; }
        }
        .animate-scanline {
          animation: scanlineAnim 2.2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
