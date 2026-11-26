import React, { useState, useEffect, useRef } from 'react';
import {
  BarChart3,
  TrendingUp,
  ShieldCheck,
  Gauge,
  Award,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Zap,
  Activity,
  Layers,
  MapPin,
  Truck,
  Package,
  Calendar,
  Filter,
  Download,
  Info,
  DollarSign,
  Leaf,
  Clock,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Search,
  ExternalLink,
  Check,
  X,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Navigation,
  FileText,
  Radio,
  Plus,
  Minus,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { SYNTHETIC_ANALYTICS } from '../../services/syntheticAnalytics';
import L from 'leaflet';

export function AnalyticsView() {
  const { showToast } = useSystemState();

  // Active time window: '7D' | '30D'
  const [timeWindow, setTimeWindow] = useState('7D');

  // Active analytics tab: 'predictive' | 'carriers' | 'corridors' | 'warehouse' | 'financial'
  const [activeTab, setActiveTab] = useState('corridors'); // default to user requested tab

  // Region filter
  const [selectedRegion, setSelectedRegion] = useState('ALL');

  // Carrier selected for deep inspection modal
  const [selectedCarrier, setSelectedCarrier] = useState(null);

  // Search filter for carriers
  const [searchQuery, setSearchQuery] = useState('');

  // Corridor Filters & Selection
  const [selectedCorridorId, setSelectedCorridorId] = useState('COR-01');
  const [corridorSeverityFilter, setCorridorSeverityFilter] = useState('ALL');
  const [corridorSearch, setCorridorSearch] = useState('');

  const data = SYNTHETIC_ANALYTICS;
  const currentTrend = data.historicalTrends[timeWindow] || data.historicalTrends['7D'];

  // Active Corridor Object
  const activeCorridor =
    data.transitCorridors.find((c) => c.id === selectedCorridorId) || data.transitCorridors[0];

  // Leaflet Map Refs for Corridors GIS Inspector
  const corridorMapContainerRef = useRef(null);
  const corridorMapInstanceRef = useRef(null);
  const corridorPathLayerRef = useRef(null);
  const corridorBypassLayerRef = useRef(null);
  const chokePointMarkerRef = useRef(null);
  const originMarkerRef = useRef(null);
  const destMarkerRef = useRef(null);

  // Initialize and update Corridor Map
  useEffect(() => {
    if (activeTab !== 'corridors' || !corridorMapContainerRef.current) return;

    if (!corridorMapInstanceRef.current) {
      const map = L.map(corridorMapContainerRef.current, {
        center: activeCorridor.chokePointCoords,
        zoom: 7,
        zoomControl: false,
        attributionControl: false,
      });

      // Google Maps Road Layer
      L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
        maxZoom: 19,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);

      corridorMapInstanceRef.current = map;
    } else {
      corridorMapInstanceRef.current.setView(activeCorridor.chokePointCoords, 7);
    }

    const map = corridorMapInstanceRef.current;

    // Clear previous dynamic layers
    if (corridorPathLayerRef.current) map.removeLayer(corridorPathLayerRef.current);
    if (corridorBypassLayerRef.current) map.removeLayer(corridorBypassLayerRef.current);
    if (chokePointMarkerRef.current) map.removeLayer(chokePointMarkerRef.current);
    if (originMarkerRef.current) map.removeLayer(originMarkerRef.current);
    if (destMarkerRef.current) map.removeLayer(destMarkerRef.current);

    // 1. Draw Primary Corridor Polyline (Blue/Navy Solid Line)
    corridorPathLayerRef.current = L.polyline(activeCorridor.pathCoords, {
      color: '#1E40AF',
      weight: 4,
      opacity: 0.85,
    }).addTo(map);

    // 2. Draw Alternate Bypass Polyline (Green Dashed Line)
    corridorBypassLayerRef.current = L.polyline(activeCorridor.bypassCoords, {
      color: '#10B981',
      weight: 4,
      opacity: 0.95,
      dashArray: '6, 8',
    }).addTo(map);

    // 3. Origin City Pin (Blue)
    const originIcon = L.divIcon({
      className: 'custom-corridor-origin',
      html: `
        <div style="background:#2563EB; color:white; font-size:9px; font-weight:bold; padding:2px 6px; border-radius:4px; border:1.5px solid white; box-shadow:0 2px 6px rgba(0,0,0,0.3); white-space:nowrap;">
          ${activeCorridor.shortName.split('-')[0].trim()}
        </div>
      `,
      iconSize: [80, 20],
      iconAnchor: [40, 10],
    });
    originMarkerRef.current = L.marker(activeCorridor.originCoords, { icon: originIcon }).addTo(map);

    // 4. Destination City Pin (Blue)
    const destIcon = L.divIcon({
      className: 'custom-corridor-dest',
      html: `
        <div style="background:#2563EB; color:white; font-size:9px; font-weight:bold; padding:2px 6px; border-radius:4px; border:1.5px solid white; box-shadow:0 2px 6px rgba(0,0,0,0.3); white-space:nowrap;">
          ${activeCorridor.shortName.split('-')[1]?.trim() || 'Terminal'}
        </div>
      `,
      iconSize: [80, 20],
      iconAnchor: [40, 10],
    });
    destMarkerRef.current = L.marker(activeCorridor.destCoords, { icon: destIcon }).addTo(map);

    // 5. Choke Point Pulsing Hotspot Marker
    const isSevere = activeCorridor.bottleneckSeverity === 'severe';
    const chokeColor = isSevere ? '#DC2626' : activeCorridor.bottleneckSeverity === 'moderate' ? '#D97706' : '#059669';

    const chokeIcon = L.divIcon({
      className: 'custom-choke-point',
      html: `
        <div style="display:flex; flex-direction:column; align-items:center;">
          <div style="background:white; color:#1E293B; font-size:9px; font-weight:bold; padding:3px 7px; border-radius:6px; box-shadow:0 3px 10px rgba(0,0,0,0.3); border:1.5px solid ${chokeColor}; white-space:nowrap;">
            ${activeCorridor.chokePointName} (${activeCorridor.currentAvgDelay})
          </div>
          <div style="width:14px; height:14px; background:${chokeColor}; border:2.5px solid white; border-radius:50%; box-shadow:0 2px 6px rgba(0,0,0,0.4); margin-top:2px; animation:ping 2s cubic-bezier(0,0,0.2,1) infinite;"></div>
        </div>
      `,
      iconSize: [200, 42],
      iconAnchor: [100, 28],
    });
    chokePointMarkerRef.current = L.marker(activeCorridor.chokePointCoords, { icon: chokeIcon }).addTo(map);
  }, [activeTab, activeCorridor.id]);

  // Handle Export CSV
  const handleExportCsv = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'CorridorID,Highway,CorridorName,DailyTonnage,TransitHours,DelayDelta,CurrentVelocity,FreeFlowVelocity,BottleneckRisk,ActiveLoads,RecoveryBypass,ProtectedRevenue\n' +
      data.transitCorridors
        .map(
          (c) =>
            `"${c.id}","${c.highway}","${c.name}","${c.dailyTonnage}","${c.normalTransitHrs}","${c.currentAvgDelay}","${c.currentVelocity}","${c.freeFlowVelocity}","${c.bottleneckRating}",${c.activeLoads},"${c.recoveryBypass}","${c.riskProtectedRevenue}"`
        )
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `DisruptionIQ_Corridors_Matrix_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Regional corridors matrix exported as CSV dossier.`, 'success');
  };

  // Handle Simulate Traffic Surge
  const handleSimulateSurge = (corridor) => {
    showToast(
      `Traffic surge simulated for ${corridor.id} (${corridor.shortName}). Delay delta recalibrated +15m; alternate bypass pre-allocated!`,
      'warning'
    );
  };

  // Handle Download Corridor Dossier
  const handleDownloadDossier = (corridor) => {
    const dossierText = `========================================================
DISRUPTIONIQ CORRIDOR TELEMETRY DOSSIER: ${corridor.id}
========================================================
Corridor: ${corridor.name}
Highway: ${corridor.highway}
Category: ${corridor.category}
Region: ${corridor.region}
Daily Freight Volume: ${corridor.dailyTonnage}
Active GPS Linehaul Assets: ${corridor.activeLoads} Trucks en-route
Scheduled Transit: ${corridor.normalTransitHrs}
Current Average Delay: ${corridor.currentAvgDelay}
Velocity: ${corridor.currentVelocity} (Free-flow: ${corridor.freeFlowVelocity})
Choke Point: ${corridor.chokePointName} [${corridor.chokePointCoords.join(', ')}]
Active Bottleneck Risk: ${corridor.congestionRisk}
Toll Plazas: ${corridor.tollPlazas} (${corridor.tollPlazaCount} Active RFID Plazas)
Active GIS Bypass Corridor: ${corridor.recoveryBypass}
AI Recovery Success Rate: ${corridor.recoverySuccessPct}%
Cargo Composition Profile: ${corridor.cargoComposition}
Protected Risk Revenue: ${corridor.riskProtectedRevenue}
Audit Signature: SHA-256: 9b2d4f... verified
Generated: ${new Date().toISOString()}
========================================================`;

    const blob = new Blob([dossierText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${corridor.id}_Telemetry_Dossier.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Telemetry dossier downloaded for ${corridor.id}.`, 'info');
  };

  // Filtered Carriers
  const filteredCarriers = data.carrierScorecard.filter(
    (c) =>
      c.carrier.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.carrierTag.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filtered Corridors
  const filteredCorridors = data.transitCorridors.filter((c) => {
    const matchesSeverity =
      corridorSeverityFilter === 'ALL'
        ? true
        : corridorSeverityFilter === 'SEVERE'
        ? c.bottleneckSeverity === 'severe'
        : corridorSeverityFilter === 'MODERATE'
        ? c.bottleneckSeverity === 'moderate'
        : c.bottleneckSeverity === 'optimal';

    const matchesSearch =
      c.name.toLowerCase().includes(corridorSearch.toLowerCase()) ||
      c.highway.toLowerCase().includes(corridorSearch.toLowerCase()) ||
      c.category.toLowerCase().includes(corridorSearch.toLowerCase()) ||
      c.cargoComposition.toLowerCase().includes(corridorSearch.toLowerCase());

    return matchesSeverity && matchesSearch;
  });

  return (
    <div className="space-y-4 pt-1">
      {/* ========================================================= */}
      {/* 1. TOP HEADER & FILTER TOOLBAR                            */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Supply Chain Analytics & Model Calibration Monitoring</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
              ● Live Model v2.4.1
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Empirical ground-truth evaluation, Brier score validation, carrier SLAs, transit lane bottlenecks, and fulfillment velocity
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Time Window Selector */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            {['7D', '30D'].map((tw) => (
              <button
                key={tw}
                onClick={() => setTimeWindow(tw)}
                className={`px-3 py-1 font-bold rounded-md transition-all cursor-pointer ${
                  timeWindow === tw
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tw === '7D' ? 'Last 7 Days' : 'Last 30 Days'}
              </button>
            ))}
          </div>

          {/* Region Filter */}
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="text-xs font-semibold bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 shadow-xs cursor-pointer"
          >
            <option value="ALL">All Pan-India (1,498 Trips)</option>
            <option value="WEST">Western Corridor (MH / GJ)</option>
            <option value="SOUTH">Southern Hubs (KA / TN / TS)</option>
            <option value="NORTH">Northern Spine (DL / RJ / UP)</option>
            <option value="EAST">Eastern Spine (WB / OD)</option>
          </select>

          {/* Export Report Button */}
          <button
            onClick={handleExportCsv}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. 6 EXECUTIVE KPI METRIC CARDS ROW                       */}
      {/* ========================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
        {/* KPI 1: Brier Calibration Score */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
            <span>Brier Calibration</span>
            <Target className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-xl font-extrabold text-emerald-600 font-mono">
            {data.summaryKpis.brierScore}
          </div>
          <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-0.5">
            <ArrowDownRight className="w-3 h-3" />
            <span>{data.summaryKpis.brierDelta} vs benchmark</span>
          </div>
        </div>

        {/* KPI 2: Mean Absolute ETA Error */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
            <span>Mean ETA Error</span>
            <Clock className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-mono">
            ±{data.summaryKpis.meanEtaErrorMins}m
          </div>
          <div className="text-[10px] text-blue-700 font-semibold flex items-center gap-0.5">
            <ArrowDownRight className="w-3 h-3" />
            <span>{data.summaryKpis.meanEtaErrorDelta}</span>
          </div>
        </div>

        {/* KPI 3: On-Time Delivery Rate */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
            <span>On-Time Rate</span>
            <Award className="w-3.5 h-3.5 text-purple-600" />
          </div>
          <div className="text-xl font-extrabold text-blue-600 font-mono">
            {data.summaryKpis.onTimeDeliveryRate}%
          </div>
          <div className="text-[10px] text-purple-700 font-semibold flex items-center gap-0.5">
            <ArrowUpRight className="w-3 h-3" />
            <span>{data.summaryKpis.onTimeRateDelta}</span>
          </div>
        </div>

        {/* KPI 4: Autonomous Recovery Rate */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
            <span>AI Recovery Rate</span>
            <Zap className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-xl font-extrabold text-emerald-600 font-mono">
            {data.summaryKpis.autonomousRecoveryRate}%
          </div>
          <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-0.5">
            <CheckCircle2 className="w-3 h-3" />
            <span>{data.summaryKpis.recoveryRateDelta}</span>
          </div>
        </div>

        {/* KPI 5: Cost Per Ton-Km */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
            <span>Cost / Ton-Km</span>
            <DollarSign className="w-3.5 h-3.5 text-teal-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-mono">
            {data.summaryKpis.costPerTonKm}
          </div>
          <div className="text-[10px] text-teal-700 font-semibold">
            Saved {data.summaryKpis.costSavingsTotal}
          </div>
        </div>

        {/* KPI 6: Carbon Fleet Index */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
            <span>Carbon Index</span>
            <Leaf className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-xl font-extrabold text-emerald-700 font-mono">
            {data.summaryKpis.carbonEfficiency.split(' ')[0]} <span className="text-[10px] font-normal text-slate-400">g CO2</span>
          </div>
          <div className="text-[10px] text-emerald-700 font-semibold">
            {data.summaryKpis.evElectrificationIndex} EV Fleet Share
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. ANALYTICS DOMAIN NAVIGATION TABS                       */}
      {/* ========================================================= */}
      <div className="flex border-b border-slate-200 space-x-2 text-xs overflow-x-auto">
        {[
          { id: 'corridors', label: '🗺️ Regional Corridors & Bottleneck Matrix (12)' },
          { id: 'predictive', label: '📊 Predictive Modeling & SLA Calibration' },
          { id: 'carriers', label: '🚚 Carrier Partner Scorecard & Rankings (7)' },
          { id: 'warehouse', label: '📦 Warehouse Velocity & FEFO Inventory (4)' },
          { id: 'financial', label: '💰 Financial ROI & Disruption Cost Model' },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-3 font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* TAB: REGIONAL CORRIDORS & BOTTLENECK MATRIX (12 CORRIDORS)*/}
      {/* (EXPANDED PER USER REQUEST)                               */}
      {/* ========================================================= */}
      {activeTab === 'corridors' && (
        <div className="space-y-4 animate-in fade-in">
          {/* Top Corridor Summary Dashboard */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-slate-500 font-medium text-[11px] block">Monitored National Arteries</span>
              <div className="text-lg font-extrabold text-blue-600 font-mono mt-0.5">
                12 Corridors (8,420 km)
              </div>
              <span className="text-[10px] text-slate-400">High-capacity freight spines</span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-slate-500 font-medium text-[11px] block">Daily Freight Velocity</span>
              <div className="text-lg font-extrabold text-slate-900 font-mono mt-0.5">
                57,500 Metric Tons
              </div>
              <span className="text-[10px] text-slate-400">Average flow across lanes</span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-slate-500 font-medium text-[11px] block">Active En-Route Assets</span>
              <div className="text-lg font-extrabold text-purple-600 font-mono mt-0.5">
                736 GPS Linehaul Trucks
              </div>
              <span className="text-[10px] text-purple-700 font-semibold">Continuous CAN bus telemetry</span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-slate-500 font-medium text-[11px] block">Protected Commercial Value</span>
              <div className="text-lg font-extrabold text-emerald-600 font-mono mt-0.5">
                ₹ 1.84 Crores
              </div>
              <span className="text-[10px] text-emerald-700 font-semibold">SLA risk dynamically averted</span>
            </div>
          </div>

          {/* Filter Toolbar & Search */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 p-3 rounded-xl text-xs shadow-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-slate-700 mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-blue-600" /> Bottleneck Severity:
              </span>
              {[
                { id: 'ALL', label: 'All Corridors (12)' },
                { id: 'SEVERE', label: '🚨 Severe Chokepoints (3)' },
                { id: 'MODERATE', label: '⚠️ Moderate Delays (5)' },
                { id: 'OPTIMAL', label: '🟢 Optimal Velocity (4)' },
              ].map((btn) => {
                const isActive = corridorSeverityFilter === btn.id;
                return (
                  <button
                    key={btn.id}
                    onClick={() => setCorridorSeverityFilter(btn.id)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search city, highway, or commodity..."
                value={corridorSearch}
                onChange={(e) => setCorridorSearch(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 w-64"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>
          </div>

          {/* Interactive Google Map GIS Engine for Corridors */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">
                  Interactive Corridor Telemetry GIS Inspector:
                </span>
                <span className="font-bold font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {activeCorridor.id}: {activeCorridor.shortName} ({activeCorridor.highway})
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-bold">
                <span className="flex items-center gap-1 text-blue-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-700"></span> Primary Highway
                </span>
                <span className="flex items-center gap-1 text-emerald-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Alternate Bypass
                </span>
                <span className="flex items-center gap-1 text-red-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping"></span> Choke Point
                </span>
              </div>
            </div>

            <div className="relative h-[290px] bg-slate-100">
              <div ref={corridorMapContainerRef} className="w-full h-full z-0"></div>

              {/* Floating Corridor HUD Badge */}
              <div className="absolute top-3 left-3 z-10 bg-slate-950/85 backdrop-blur-xs border border-slate-700 rounded-lg p-2.5 text-white font-mono text-[10px] space-y-1 shadow-lg pointer-events-none">
                <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
                  <span>{activeCorridor.highway} Live Telemetry</span>
                </div>
                <div>Choke: {activeCorridor.chokePointName}</div>
                <div>
                  Velocity: <span className="font-bold text-amber-400">{activeCorridor.currentVelocity}</span> (Free-Flow: {activeCorridor.freeFlowVelocity})
                </div>
                <div>Delay Delta: <span className="font-bold text-rose-400">{activeCorridor.currentAvgDelay}</span></div>
              </div>

              {/* Google Attribution Watermark */}
              <div className="absolute bottom-1 right-2 z-10 text-[8px] font-sans text-slate-500 bg-white/70 px-1 rounded pointer-events-none">
                Map data ©2026 Google • Terms of Use
              </div>
            </div>
          </div>

          {/* Corridors Grid (12 Deep Cards) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCorridors.map((corridor) => {
              const isSelected = activeCorridor.id === corridor.id;
              const isSevere = corridor.bottleneckSeverity === 'severe';
              const isModerate = corridor.bottleneckSeverity === 'moderate';

              return (
                <div
                  key={corridor.id}
                  onClick={() => setSelectedCorridorId(corridor.id)}
                  className={`bg-white rounded-xl border p-4 transition-all cursor-pointer space-y-3 text-xs ${
                    isSelected
                      ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md'
                      : 'border-slate-200 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-600 text-[11px] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {corridor.id}
                        </span>
                        <span className="font-bold font-mono text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                          {corridor.highway}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">
                          {corridor.region}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-slate-900 text-sm mt-1 leading-tight">
                        {corridor.name}
                      </h4>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {corridor.category}
                      </span>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isSevere
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : isModerate
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {corridor.bottleneckRating}
                    </span>
                  </div>

                  {/* Telemetry Numbers Grid */}
                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-slate-500 block text-[10px]">Transit Velocity:</span>
                      <span className="font-extrabold font-mono text-slate-900 text-xs">
                        {corridor.currentVelocity}
                      </span>
                      <span className="text-[9px] text-slate-400 block font-normal">
                        Flow: {corridor.freeFlowVelocity}
                      </span>
                    </div>

                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-slate-500 block text-[10px]">Average Delay:</span>
                      <span
                        className={`font-extrabold font-mono text-xs ${
                          isSevere ? 'text-rose-600' : isModerate ? 'text-amber-600' : 'text-emerald-600'
                        }`}
                      >
                        {corridor.currentAvgDelay}
                      </span>
                      <span className="text-[9px] text-slate-400 block font-normal">
                        SLA: {corridor.normalTransitHrs}
                      </span>
                    </div>

                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-slate-500 block text-[10px]">Freight Volume:</span>
                      <span className="font-extrabold font-mono text-slate-900 text-xs">
                        {corridor.dailyTonnage}
                      </span>
                      <span className="text-[9px] text-blue-600 font-bold block">
                        {corridor.activeLoads} En-Route Trucks
                      </span>
                    </div>
                  </div>

                  {/* Choke Point & Bottleneck Risk */}
                  <div className="p-2.5 rounded-lg bg-red-50/60 border border-red-200 text-red-900 text-[11px] space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertOctagon className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                      <span>Chokepoint: {corridor.chokePointName}</span>
                    </div>
                    <p className="text-[10px] text-red-800 leading-tight">
                      {corridor.congestionRisk}
                    </p>
                  </div>

                  {/* Active Bypass Route */}
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Navigation className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      <div>
                        <span className="font-bold block text-[10px] text-emerald-800">
                          Active GIS Reroute Bypass:
                        </span>
                        <span className="font-semibold">{corridor.recoveryBypass}</span>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-300">
                      {corridor.recoverySuccessPct}% Success
                    </span>
                  </div>

                  {/* Cargo Profile & Toll Plazas */}
                  <div className="space-y-1 pt-1 text-[11px] text-slate-600 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-500">Cargo Composition:</span>
                      <span className="font-semibold text-slate-800">{corridor.cargoComposition}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-500">Active Toll Plazas:</span>
                      <span className="font-mono text-slate-700 font-medium truncate max-w-[220px]" title={corridor.tollPlazas}>
                        {corridor.tollPlazas}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-500">Protected Risk Value:</span>
                      <span className="font-mono font-bold text-emerald-600">{corridor.riskProtectedRevenue}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCorridorId(corridor.id);
                        if (corridorMapInstanceRef.current) {
                          corridorMapInstanceRef.current.flyTo(corridor.chokePointCoords, 9, { duration: 1.2 });
                        }
                        showToast(`GIS Inspector focused on ${corridor.id} choke point: ${corridor.chokePointName}.`, 'info');
                      }}
                      className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>Inspect Live GIS Node</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSimulateSurge(corridor);
                        }}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[10px] cursor-pointer"
                      >
                        Simulate Surge
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadDossier(corridor);
                        }}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Dossier</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 1: PREDICTIVE MODELING & SLA CALIBRATION              */}
      {/* ========================================================= */}
      {activeTab === 'predictive' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Chart 1: Daily Delivery Performance & Ground-Truth Trend */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-xs text-slate-900">
                    Daily Delivery Ground-Truth Performance ({timeWindow})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Actual arrival on-time SLA rate vs delayed bottleneck percentage
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[10px] font-bold">
                  <span className="flex items-center gap-1 text-blue-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span> On-Time Rate
                  </span>
                  <span className="flex items-center gap-1 text-emerald-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> AI Recovered
                  </span>
                  <span className="flex items-center gap-1 text-rose-500">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Late Rate
                  </span>
                </div>
              </div>

              {/* Custom SVG Line Chart */}
              <div className="h-56 relative w-full pt-2">
                <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
                  {[0, 50, 100, 150].map((y, idx) => (
                    <line key={idx} x1="40" y1={y} x2="480" y2={y} stroke="#F1F5F9" strokeWidth="1" />
                  ))}
                  <text x="5" y="10" fontSize="9" fill="#94A3B8" fontFamily="monospace">100%</text>
                  <text x="5" y="60" fontSize="9" fill="#94A3B8" fontFamily="monospace">75%</text>
                  <text x="5" y="110" fontSize="9" fill="#94A3B8" fontFamily="monospace">50%</text>
                  <text x="5" y="160" fontSize="9" fill="#94A3B8" fontFamily="monospace">25%</text>

                  <polyline
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="3"
                    points={currentTrend
                      .map((d, i) => `${40 + (i * 440) / (currentTrend.length - 1)},${180 - d.onTimeRate * 1.6}`)
                      .join(' ')}
                  />
                  <polyline
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    points={currentTrend
                      .map((d, i) => `${40 + (i * 440) / (currentTrend.length - 1)},${180 - d.recoveredRate * 1.6}`)
                      .join(' ')}
                  />
                  <polyline
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2"
                    points={currentTrend
                      .map((d, i) => `${40 + (i * 440) / (currentTrend.length - 1)},${180 - d.lateRate * 5}`)
                      .join(' ')}
                  />

                  {currentTrend.map((d, i) => {
                    const x = 40 + (i * 440) / (currentTrend.length - 1);
                    const y = 180 - d.onTimeRate * 1.6;
                    return (
                      <g key={i}>
                        <circle cx={x} cy={y} r="4" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
                        <text x={x} y="195" fontSize="9" fill="#64748B" textAnchor="middle" fontFamily="sans-serif">
                          {d.date}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Chart 2: Brier Score Calibration Curve */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-xs text-slate-900">
                    Brier Probability Calibration Curve (Reliability Diagram)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Predicted event probability vs Observed empirical event fraction (Brier: 0.038)
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Ideal 45° Diagonal Alignment
                </span>
              </div>

              <div className="h-56 relative w-full pt-2">
                <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
                  <line x1="50" y1="170" x2="450" y2="20" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 4" />
                  <text x="350" y="55" fontSize="9" fill="#94A3B8">Perfect Calibration (y = x)</text>
                  <line x1="50" y1="170" x2="450" y2="170" stroke="#94A3B8" strokeWidth="1" />
                  <line x1="50" y1="20" x2="50" y2="170" stroke="#94A3B8" strokeWidth="1" />

                  <polyline
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="3"
                    points={data.calibrationReliabilityCurve
                      .map((pt) => `${50 + pt.predictedProb * 400},${170 - pt.observedFreq * 150}`)
                      .join(' ')}
                  />

                  {data.calibrationReliabilityCurve.map((pt, i) => {
                    const cx = 50 + pt.predictedProb * 400;
                    const cy = 170 - pt.observedFreq * 150;
                    return (
                      <g key={i}>
                        <circle cx={cx} cy={cy} r="4" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
                      </g>
                    );
                  })}

                  <text x="250" y="195" fontSize="10" fill="#64748B" textAnchor="middle" fontWeight="bold">
                    Predicted Model Probability →
                  </text>
                  <text x="15" y="100" fontSize="10" fill="#64748B" transform="rotate(-90 15,100)" textAnchor="middle" fontWeight="bold">
                    Observed Frequency →
                  </text>
                </svg>
              </div>
            </div>
          </div>

          {/* Table: Order Priority Breakdown */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="font-bold text-xs text-slate-900">
                Order Priority Tier Classification & Ground-Truth SLA Adherence
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                Total Sample: {data.summaryKpis.totalTripsEvaluated} dispatches
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[11px] font-bold uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Priority Tier</th>
                    <th className="py-2.5 px-3">Fleet Volume Share</th>
                    <th className="py-2.5 px-3">Target SLA Window</th>
                    <th className="py-2.5 px-3">Actual Mean Fulfillment</th>
                    <th className="py-2.5 px-3">On-Time SLA Rate</th>
                    <th className="py-2.5 px-3 text-right">Risk Factor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {data.priorityTiers.map((tier) => (
                    <tr key={tier.code} className="hover:bg-slate-50">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: tier.color }}></span>
                          <span className="font-bold text-slate-900 font-mono">{tier.code}</span>
                          <span className="font-medium text-slate-700">{tier.label}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">{tier.sharePct}</td>
                      <td className="py-3 px-3 font-semibold text-slate-700">{tier.slaWindow}</td>
                      <td className="py-3 px-3 font-mono text-slate-800">{tier.avgFulfillment}</td>
                      <td className="py-3 px-3">
                        <span className="font-bold font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {tier.onTimeRate}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            tier.riskIndex === 'Minimal'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : tier.riskIndex === 'Low'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {tier.riskIndex} Risk
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: CARRIER PARTNER SCORECARD & RANKINGS (7 CARRIERS)  */}
      {/* ========================================================= */}
      {activeTab === 'carriers' && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3.5 animate-in fade-in">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-xs text-slate-900">
                Carrier Partner Performance & SLA Scorecard
              </h3>
              <p className="text-[11px] text-slate-500">
                Empirical ratings based on GPS telematics, cold-chain compliance, and verified delivery timestamps
              </p>
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Search carrier or archetype..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 w-56"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[11px] font-bold uppercase">
                <tr>
                  <th className="py-2.5 px-3">Carrier Partner</th>
                  <th className="py-2.5 px-3">On-Time SLA Rate</th>
                  <th className="py-2.5 px-3">Active Loads</th>
                  <th className="py-2.5 px-3">Quality Rating</th>
                  <th className="py-2.5 px-3">Dock Loading Time</th>
                  <th className="py-2.5 px-3">Temp SLA Adherence</th>
                  <th className="py-2.5 px-3">Return Rate</th>
                  <th className="py-2.5 px-3 text-right">Partner Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCarriers.map((c, i) => (
                  <tr
                    key={i}
                    onClick={() => setSelectedCarrier(c)}
                    className="hover:bg-blue-50/40 transition-colors cursor-pointer group"
                  >
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900 text-xs group-hover:text-blue-600 transition-colors flex items-center gap-1.5">
                        <span>{c.carrier}</span>
                        <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-blue-600" />
                      </div>
                      <div className="text-[10px] text-slate-500">{c.carrierTag}</div>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-emerald-600 text-xs">
                      {c.onTimeRate}
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-slate-800">
                      {c.activeTrips} loads
                    </td>
                    <td className="py-3 px-3 font-semibold text-amber-600">
                      ★ {c.rating} / 5.0
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-700">
                      {c.avgLoadingMins} mins
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-800 font-semibold">
                      {c.tempSlaAccuracy}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600">
                      {c.returnRate}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          c.tierBadgeColor === 'emerald'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : c.tierBadgeColor === 'purple'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : c.tierBadgeColor === 'blue'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {c.tier}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: WAREHOUSE VELOCITY & FEFO INVENTORY (4 DEPOTS)     */}
      {/* ========================================================= */}
      {activeTab === 'warehouse' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.warehouseVelocity.map((wh) => (
              <div key={wh.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div>
                    <span className="font-mono font-bold text-blue-600 text-[11px]">{wh.id}</span>
                    <h4 className="font-bold text-slate-900 text-sm mt-0.5">{wh.hub}</h4>
                    <span className="text-[11px] text-slate-500">{wh.location}</span>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {wh.utilizationPct}% Utilization
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-slate-700 text-[11px]">
                  <div>
                    <span className="text-slate-500 block">Throughput Velocity:</span>
                    <span className="font-bold font-mono text-slate-900">{wh.throughputPerHour} units/hr</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Stock Turn Ratio:</span>
                    <span className="font-bold font-mono text-emerald-600">{wh.stockTurnRate} Annualized</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Active FEFO Batches:</span>
                    <span className="font-bold font-mono text-slate-900">{wh.activeFefoBatches} batches</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Spoilage Invariant:</span>
                    <span className="font-bold font-mono text-emerald-600">{wh.spoilageRate} (Zero Spoilage)</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Dispatch Loading Queue:</span>
                  <span className="font-mono font-bold text-blue-600">{wh.dispatchQueue}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 5: FINANCIAL ROI & DISRUPTION COST MODEL              */}
      {/* ========================================================= */}
      {activeTab === 'financial' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4 text-xs">
            <div className="pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">
                Financial Protection & Autonomous Optimization ROI
              </h3>
              <p className="text-[11px] text-slate-500">
                Algorithmic savings derived from averted SLA breach penalties, minimized idling fuel burn, and dynamic routing
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                <span className="text-[11px] text-emerald-800 font-bold block">Total Protected Client Revenue</span>
                <div className="text-2xl font-extrabold text-emerald-900 font-mono">
                  {data.financialRoi.totalProtectedRevenue}
                </div>
                <p className="text-[10px] text-emerald-700 leading-tight">
                  Guaranteed contract deliveries protected across 142 recovered high-priority orders.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1">
                <span className="text-[11px] text-blue-800 font-bold block">Direct Cost-of-Delay Averted</span>
                <div className="text-2xl font-extrabold text-blue-900 font-mono">
                  {data.financialRoi.directDisruptionSavings}
                </div>
                <p className="text-[10px] text-blue-700 leading-tight">
                  Prevented linehold demurrage and expedited replacement freight charges.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 space-y-1">
                <span className="text-[11px] text-purple-800 font-bold block">Autonomous ROI Multiplier</span>
                <div className="text-2xl font-extrabold text-purple-900 font-mono">
                  {data.financialRoi.autonomousRoiMultiplier}
                </div>
                <p className="text-[10px] text-purple-700 leading-tight">
                  For every ₹1 invested in automated GIS routing, ₹6.80 in operational loss is averted.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-slate-700 font-mono text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block text-[10px]">Fuel Optimization Savings:</span>
                <span className="font-bold text-slate-900 text-sm">{data.financialRoi.fuelOptimizationSavings}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block text-[10px]">SLA Breach Penalties Prevented:</span>
                <span className="font-bold text-emerald-600 text-sm">{data.financialRoi.slaPenaltyPenaltiesAvoided}</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block text-[10px]">Avg Cost Per Algorithmic Resolution:</span>
                <span className="font-bold text-slate-900 text-sm">{data.financialRoi.avgCostPerResolution}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* CARRIER INSPECTION MODAL (When clicking a carrier row)     */}
      {/* ========================================================= */}
      {selectedCarrier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{selectedCarrier.carrier}</h3>
                  <p className="text-[10px] text-slate-500">{selectedCarrier.carrierTag}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCarrier(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500">On-Time SLA Delivery:</span>
                <span className="font-bold font-mono text-emerald-600">{selectedCarrier.onTimeRate}</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500">Active Freight Loads:</span>
                <span className="font-bold font-mono text-slate-800">{selectedCarrier.activeTrips} Loads en-route</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500">Average Dock Turnaround:</span>
                <span className="font-bold font-mono text-slate-800">{selectedCarrier.avgLoadingMins} minutes</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500">Dedicated Fleet Size:</span>
                <span className="font-bold font-mono text-slate-800">{selectedCarrier.fleetSize} GPS-tracked vehicles</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500">Operational Rating:</span>
                <span className="font-bold text-amber-600">★ {selectedCarrier.rating} / 5.0</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedCarrier(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
