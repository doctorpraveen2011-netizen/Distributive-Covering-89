import React, { useState, useEffect, useRef } from 'react';
import {
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Sliders,
  ChevronDown,
  Edit3,
  HelpCircle,
  FolderArchive,
  ArrowRight,
  ShieldCheck,
  Truck,
  MapPin,
  Activity,
  Radio,
  Lock,
  Key,
  RefreshCw,
  X,
  Check,
  ExternalLink,
  Map as MapIcon,
  Layers,
  Play,
  Pause,
  FastForward,
  Navigation,
  BrainCircuit,
  Eye,
  Radar,
  Crosshair,
  Zap,
  Shield,
  FileText,
  Save,
  RotateCcw,
  Database,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import L from 'leaflet';
import { useSystemState } from '../../context/SystemStateContext';
import { SYNTHETIC_DIGITAL_TWINS } from '../../services/syntheticDigitalTwins';
import {
  getComprehensiveTelemetryXAI,
  calculateHaversineDistance,
} from '../../services/explainableAIModel';
import { ExplainableAIInspector } from '../common/ExplainableAIInspector';

export function IsometricCorridorTwin({ showToast: propShowToast }) {
  const {
    customerProfile,
    shipmentDetails,
    disruptions,
    approveDisruptionRecovery,
    logCrossDashboardActivity,
    showToast: systemShowToast,
  } = useSystemState();

  const showToast = propShowToast || systemShowToast;

  // Active truck dataset (defaults to TRK-4587 from synthetic digital twins)
  const syntheticTruck = SYNTHETIC_DIGITAL_TWINS[0] || {
    id: 'TRK-4587',
    driver: 'Rajesh Kumar',
    vehicle: 'Volvo FH16 540 Globetrotter',
    plate: 'MH-12-AB-4587',
    carrier: 'FastLogix Express',
    routeProgress: 45,
    currentCoords: [18.7885, 73.3426],
    routePath: [
      [18.96, 72.82],
      [19.03, 73.02],
      [18.7885, 73.3426],
      [18.75, 73.41],
      [18.52, 73.85],
      [18.15, 74.58],
      [17.68, 75.32],
    ],
    telematics: { speedKmH: 42, cargoTemperatureC: 21.4, engineRpm: 1850 },
  };

  // State Management matching User Reference Image
  const [userName, setUserName] = useState(customerProfile?.name || 'Priya Sharma');
  const [twoFactorMethod, setTwoFactorMethod] = useState('OTP Via Mobile');
  const [archetype, setArchetype] = useState('Monsoon Hazard Bypass');
  const [isDisrupted, setIsDisrupted] = useState(true);
  const [isSelfHealing, setIsSelfHealing] = useState(false);
  const [truckProgress, setTruckProgress] = useState(45);
  const [speed, setSpeed] = useState(42);
  const [temp, setTemp] = useState(21.4);
  const [rpm, setRpm] = useState(1850);
  const [wavePhase, setWavePhase] = useState(0);
  const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // View Mode: 'isometric' (3D SVG) | 'googlemap' (Live Google Map) | 'split' (Both)
  const [viewMode, setViewMode] = useState('isometric');

  // Google Map Layer Style: 'hybrid' | 'roadmap' | 'satellite' | 'terrain'
  const [mapTileStyle, setMapTileStyle] = useState('hybrid');
  const [isHoloMode, setIsHoloMode] = useState(true);
  const [isTruckFollowed, setIsTruckFollowed] = useState(true);

  // Live Animated Truck Coordinates along Synthetic GPS Route
  const routeWaypoints = syntheticTruck.routePath || [
    [18.96, 72.82],
    [19.03, 73.02],
    [18.7885, 73.3426],
    [18.75, 73.41],
    [18.52, 73.85],
    [18.5626, 73.9168],
  ];

  const [waypointIndex, setWaypointIndex] = useState(2); // starts near Khopoli / NH-48
  const [truckCoords, setTruckCoords] = useState(routeWaypoints[2]);
  const [isSimulatingGps, setIsSimulatingGps] = useState(true);
  const [simSpeedMultiplier, setSimSpeedMultiplier] = useState(1);

  // Equalizer animation state
  const [eqHeights, setEqHeights] = useState([35, 60, 45, 80, 55, 70, 40, 90, 65, 50, 75, 60, 85, 45, 70, 55, 65, 80, 50, 75, 60]);

  // Leaflet Map Refs
  const googleMapContainerRef = useRef(null);
  const googleMapInstanceRef = useRef(null);
  const googleTileLayerRef = useRef(null);
  const truckMarkerRef = useRef(null);
  const routePolylineRef = useRef(null);
  const lidarRingsGroupRef = useRef(null);

  // Sync user name if customerProfile changes
  useEffect(() => {
    if (customerProfile?.name) {
      setUserName(customerProfile.name);
    }
  }, [customerProfile]);

  // Periodic waveform and equalizer animation
  useEffect(() => {
    const interval = setInterval(() => {
      setWavePhase((prev) => (prev + 0.3) % (Math.PI * 2));
      setEqHeights((prev) =>
        prev.map(() => Math.floor(25 + Math.random() * 65))
      );
    }, 150);
    return () => clearInterval(interval);
  }, []);

  // Live Truck Movement Simulation along Synthetic GPS Route
  useEffect(() => {
    if (!isSimulatingGps) return;

    const intervalTime = Math.max(800, 2400 / simSpeedMultiplier);
    const interval = setInterval(() => {
      setWaypointIndex((prevIdx) => {
        const nextIdx = (prevIdx + 1) % routeWaypoints.length;
        const newCoords = routeWaypoints[nextIdx];
        setTruckCoords(newCoords);

        // Update progress & telematics
        const progressPct = Math.round(((nextIdx + 1) / routeWaypoints.length) * 100);
        setTruckProgress(progressPct);

        // Jitter speed and RPM based on disruption state
        if (isDisrupted && nextIdx === 2) {
          setSpeed(42);
          setRpm(2200);
          setTemp(21.4);
        } else {
          setSpeed(Math.round(58 + Math.random() * 14));
          setRpm(Math.round(1750 + Math.random() * 150));
          setTemp(parseFloat((18.0 + Math.random() * 0.8).toFixed(1)));
        }

        return nextIdx;
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isSimulatingGps, simSpeedMultiplier, isDisrupted, routeWaypoints]);

  // Google Tile Layer URLs
  const GOOGLE_TILE_URLS = {
    hybrid: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    roadmap: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    satellite: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
    terrain: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
  };

  // Initialize Leaflet Google Map when viewMode is googlemap or split
  useEffect(() => {
    if (viewMode !== 'googlemap' && viewMode !== 'split') {
      if (googleMapInstanceRef.current) {
        googleMapInstanceRef.current.remove();
        googleMapInstanceRef.current = null;
      }
      return;
    }

    if (!googleMapContainerRef.current) return;

    if (!googleMapInstanceRef.current) {
      const map = L.map(googleMapContainerRef.current, {
        center: truckCoords,
        zoom: 10,
        zoomControl: true,
        attributionControl: false,
      });

      const tileLayer = L.tileLayer(GOOGLE_TILE_URLS[mapTileStyle], {
        maxZoom: 20,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);

      googleTileLayerRef.current = tileLayer;
      lidarRingsGroupRef.current = L.layerGroup().addTo(map);

      if (isHoloMode) {
        setTimeout(() => {
          const container = tileLayer.getContainer();
          if (container) container.classList.add('holo-map-filter');
        }, 50);
      }

      // Route Polyline
      routePolylineRef.current = L.polyline(routeWaypoints, {
        color: isHoloMode ? '#22D3EE' : '#00f0ff',
        weight: 5,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round',
        dashArray: '10, 8',
      }).addTo(map);

      // Origin Marker
      const originIcon = L.divIcon({
        className: 'origin-marker',
        html: `
          <div style="background:#2563EB; width:30px; height:30px; border-radius:50%; border:3px solid white; box-shadow:0 4px 10px rgba(0,0,0,0.4); display:flex; align-items:center; justify-content:center; color:white; font-size:12px; font-weight:bold;">
            🏭
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });
      L.marker(routeWaypoints[0], { icon: originIcon })
        .addTo(map)
        .bindPopup('<b>WH-PUNE-01 Megabay</b><br/>Cold Dispatch Concourse');

      // Destination Marker
      const destCoords = customerProfile?.coordinates || [18.5626, 73.9168];
      const destIcon = L.divIcon({
        className: 'dest-marker',
        html: `
          <div style="background:#10B981; width:32px; height:32px; border-radius:50%; border:3px solid white; box-shadow:0 4px 10px rgba(0,0,0,0.4); display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:bold;">
            📍
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
      L.marker(destCoords, { icon: destIcon })
        .addTo(map)
        .bindPopup(`<b>Viman Nagar Delivery Destination</b><br/>Client: ${userName} (P1 Urgent)`);

      // Moving Truck Marker
      const truckIconHtml = isHoloMode
        ? `
          <div style="position:relative; width:56px; height:56px; display:flex; align-items:center; justify-content:center; cursor:pointer;">
            <div class="animate-reticle-spin" style="position:absolute; width:52px; height:52px; border-radius:50%; border:2px dashed #06B6D4; opacity:0.85;"></div>
            <div class="animate-reticle-spin-reverse" style="position:absolute; width:38px; height:38px; border-radius:50%; border:2px dotted #38BDF8; opacity:0.75;"></div>
            <div class="animate-holo-ping" style="position:absolute; width:30px; height:30px; border-radius:50%; background:rgba(6,182,212,0.45);"></div>
            <div style="background:#0F172A; width:30px; height:30px; border-radius:50%; border:2px solid #22D3EE; display:flex; align-items:center; justify-content:center; box-shadow:0 0 14px rgba(34,211,238,0.9); z-index:10; color:#22D3EE;">
              <svg style="width:16px;height:16px;fill:#22D3EE;" viewBox="0 0 24 24">
                <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4z"/>
              </svg>
            </div>
            <div style="position:absolute; bottom:-16px; background:rgba(15,23,42,0.92); border:1px solid #06B6D4; border-radius:5px; padding:1px 5px; color:#22D3EE; font-size:9px; font-family:monospace; font-weight:bold; white-space:nowrap; z-index:12;">
              ${speed} km/h • ${temp}°C
            </div>
          </div>
        `
        : `
          <div style="position:relative; width:36px; height:36px; display:flex; align-items:center; justify-content:center;">
            <div style="position:absolute; width:100%; height:100%; border-radius:50%; background:rgba(0,240,255,0.3); animation:ping 1.5s infinite;"></div>
            <div style="background:#0284c7; width:28px; height:28px; border-radius:50%; border:2.5px solid #ffffff; display:flex; align-items:center; justify-content:center; box-shadow:0 0 12px #00f0ff; color:white; font-size:13px;">
              🚚
            </div>
          </div>
        `;

      const truckIcon = L.divIcon({
        className: 'truck-marker',
        html: truckIconHtml,
        iconSize: isHoloMode ? [56, 56] : [36, 36],
        iconAnchor: isHoloMode ? [28, 28] : [18, 18],
      });

      truckMarkerRef.current = L.marker(truckCoords, { icon: truckIcon })
        .addTo(map)
        .bindPopup(
          `<b>Truck #${syntheticTruck.id} (${syntheticTruck.driver})</b><br/>Speed: ${speed} km/h • Temp: ${temp}°C`
        );

      if (isHoloMode && lidarRingsGroupRef.current) {
        L.circle(truckCoords, {
          radius: 12000,
          color: '#06B6D4',
          fillColor: '#06B6D4',
          fillOpacity: 0.08,
          weight: 1.5,
          dashArray: '4, 6',
        }).addTo(lidarRingsGroupRef.current);
      }

      googleMapInstanceRef.current = map;
    }
  }, [viewMode, mapTileStyle]);

  // Update Truck Marker Coordinates & Lidar Rings on Live GPS Tick
  useEffect(() => {
    if (truckMarkerRef.current) {
      truckMarkerRef.current.setLatLng(truckCoords);
    }

    if (isTruckFollowed && googleMapInstanceRef.current) {
      googleMapInstanceRef.current.panTo(truckCoords, { animate: true, duration: 0.8 });
    }

    if (lidarRingsGroupRef.current) {
      lidarRingsGroupRef.current.clearLayers();
      if (isHoloMode) {
        L.circle(truckCoords, {
          radius: 12000,
          color: '#06B6D4',
          fillColor: '#06B6D4',
          fillOpacity: 0.08,
          weight: 1.5,
          dashArray: '4, 6',
        }).addTo(lidarRingsGroupRef.current);

        L.circle(truckCoords, {
          radius: 25000,
          color: '#3B82F6',
          fillColor: 'transparent',
          weight: 1,
          dashArray: '6, 8',
        }).addTo(lidarRingsGroupRef.current);
      }
    }
  }, [truckCoords, speed, temp, truckProgress, isHoloMode, isTruckFollowed]);

  // Current waypoint name
  const currentWaypointName =
    waypointIndex === 0
      ? 'Mumbai Central Megahub'
      : waypointIndex === 1
      ? 'Navi Mumbai Expressway Entry'
      : waypointIndex === 2
      ? 'Khopoli Ghat (Monsoon Bottleneck)'
      : waypointIndex === 3
      ? 'Lonavala Incline Pass'
      : waypointIndex === 4
      ? 'Pune Transit Hub'
      : 'Viman Nagar Delivery Corridor';

  // Compute Live Real-Time Situational Explainable AI (XAI) Model Results
  const xaiData = getComprehensiveTelemetryXAI({
    vehicle: {
      ...syntheticTruck,
      currentCoords: truckCoords,
      locationNode: currentWaypointName,
    },
    disruptions: isDisrupted ? [{ id: 'DIS-001', title: 'NH-48 Monsoon Waterlogging' }] : [],
    customerProfile,
    telematics: {
      speedKmH: speed,
      engineRpm: rpm,
      cargoTemperatureC: temp,
      vibrationG: isDisrupted ? (temp > 30 ? 0.32 : 0.24) : 0.07,
      inclinePct: currentWaypointName.includes('Ghat') ? 4.8 : currentWaypointName.includes('Incline') ? 3.2 : 0.5,
      ambientTempC: temp > 30 ? 42.0 : 32.5,
    },
  });

  // Generate Harmonic Waveform Polyline Points
  const generateWavePoints = () => {
    const points = [];
    const amplitude = isDisrupted ? 9 : 4;
    const frequency = isDisrupted ? 0.45 : 0.22;
    for (let x = 0; x <= 180; x += 4) {
      const y = 14 + Math.sin(x * frequency + wavePhase) * amplitude;
      points.push(`${x},${y.toFixed(1)}`);
    }
    return points.join(' ');
  };

  // Autonomous AI Self-Healing Trigger
  const handleExecuteSelfHealing = () => {
    setIsSelfHealing(true);

    if (disruptions?.[0]?.id && approveDisruptionRecovery) {
      approveDisruptionRecovery(disruptions[0].id);
    }

    if (logCrossDashboardActivity) {
      logCrossDashboardActivity(
        'Digital Twin Corridor Engine',
        `Autonomously activated elevated flyover bypass around NH-48 waterlogging for truck TRK-4587 to Viman Nagar.`
      );
    }

    setTimeout(() => {
      setIsDisrupted(false);
      setArchetype('Optimal Baseline (60Hz)');
      setTruckProgress(78);
      setSpeed(64);
      setTemp(18.2);
      setIsSelfHealing(false);

      try {
        confetti({
          particleCount: 80,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#0284c7', '#10b981', '#3b82f6', '#f59e0b'],
        });
      } catch {}

      if (showToast) {
        showToast('Autonomous AI Self-Healing complete: Elevated flyover bypass activated and corridor cleared!');
      }
    }, 1200);
  };

  // Archetype Switcher
  const handleArchetypeChange = (mode) => {
    setArchetype(mode);
    if (mode === 'Optimal Baseline (60Hz)') {
      setIsDisrupted(false);
      setSpeed(65);
      setTemp(18.0);
    } else if (mode === 'Surge Load (95%)') {
      setSpeed(75);
      setTemp(19.5);
    } else if (mode === 'Monsoon Hazard Bypass') {
      setIsDisrupted(true);
      setSpeed(42);
      setTemp(21.4);
    }
    if (showToast) {
      showToast(`Archetype aligned to: ${mode}`);
    }
  };

  // Simulate Specific Hazard
  const handleSimulate = (hazard) => {
    setIsDisrupted(true);
    setArchetype('Monsoon Hazard Bypass');
    if (hazard === 'thermal') {
      setTemp(42.5);
      if (showToast) showToast('Hazard simulated: Thermal Spike (+45°C) across reefer cooling line');
    } else if (hazard === 'pressure') {
      if (showToast) showToast('Hazard simulated: Silo Pressure Surge at Central Hub WH-PUNE-01');
    } else if (hazard === 'fiber') {
      if (showToast) showToast('Hazard simulated: 100G Fiber Jitter on SCADA Telemetry Uplink');
    }
  };

  // Backup JSON Data
  const handleBackupData = () => {
    const backup = {
      facility: 'WH-PUNE-01',
      truck: syntheticTruck.id,
      driver: syntheticTruck.driver,
      progress: `${truckProgress}%`,
      speed: `${speed} km/h`,
      cargoTemperature: `${temp}°C`,
      destination: 'Viman Nagar Delivery Destination (Pune)',
      customer: userName,
      customerId: 'CUST-4018',
      harmonicSpectrum: isDisrupted ? 'ALERT (0.240G)' : 'NOMINAL (0.080G)',
      twoFactorMethod,
      timestamp: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `digital-twin-backup-${syntheticTruck.id}.json`;
    a.click();
    URL.revokeObjectURL(url);

    if (showToast) {
      showToast('Account & Digital Twin telemetry backup downloaded safely.');
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4 font-sans select-none animate-in fade-in duration-200">
      {/* ========================================================= */}
      {/* 1. TOP HEADER & SUBTITLE WITH VIEW SWITCHER               */}
      {/* ========================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2 flex-wrap">
            <span>Customer Settings & Account Modification</span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
              <Radio className="w-3.5 h-3.5 animate-pulse text-blue-600" />
              Digital Twin Active
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Modify your account settings, notification preferences, default addresses, and secure authentication to verify your cyber-physical digital twin.
          </p>
        </div>

        {/* View Mode Toggle: 3D Isometric | Google Map | Unified Split */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => setViewMode('isometric')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'isometric'
                  ? 'bg-white text-blue-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5 text-blue-600" />
              <span>3D Isometric Twin</span>
            </button>
            <button
              onClick={() => setViewMode('googlemap')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'googlemap'
                  ? 'bg-white text-blue-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5 text-emerald-600" />
              <span>Google Map (Live)</span>
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'split'
                  ? 'bg-white text-blue-700 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-purple-600" />
              <span>Dual Split</span>
            </button>
          </div>

          <button
            onClick={() => setUserName(userName === 'Priya Sharma' ? 'Praveen' : 'Priya Sharma')}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold font-mono bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors cursor-pointer flex items-center gap-1"
            title="Toggle client persona display name"
          >
            <span>Persona:</span>
            <strong className="text-blue-700">{userName}</strong>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. PLATFORM DISRUPTION ALERT BANNER                       */}
      {/* ========================================================= */}
      {isDisrupted && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-rose-100 border border-rose-300 flex items-center justify-center flex-shrink-0 text-rose-600">
              <AlertTriangle className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="text-xs font-bold font-mono flex items-center gap-1.5">
                <span>PLATFORM DISRUPTION: undefined (Pune Corridor)</span>
              </div>
              <div className="text-[11px] text-rose-600">
                Central Megahub load perturbed, 1-click Self-Healing ready.
              </div>
            </div>
          </div>

          <button
            onClick={handleExecuteSelfHealing}
            disabled={isSelfHealing}
            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isSelfHealing ? 'Stabilizing...' : 'Self-Heal Now'}</span>
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. MAIN WORKSPACE: 3D ISOMETRIC SCENE + SIDE PANEL CARDS   */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ======================================================= */}
        {/* LEFT 9 COLS: 3D ISOMETRIC STAGE / GOOGLE MAP LIVE       */}
        {/* ======================================================= */}
        <div className={viewMode === 'split' ? 'lg:col-span-8' : 'lg:col-span-9'}>
          <div className="space-y-4">
            {/* VIEW A: 3D ISOMETRIC CORRIDOR STAGE */}
            {(viewMode === 'isometric' || viewMode === 'split') && (
              <div className="relative w-full min-h-[540px] lg:h-[620px] rounded-2xl bg-[#ffffff] border border-slate-200 overflow-hidden shadow-inner flex items-center justify-center">
                {/* Subtle Perspective Grid in Background */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-40"
                  style={{
                    backgroundImage: `
                      radial-gradient(circle at 50% 50%, rgba(6, 182, 212, 0.05) 0%, transparent 70%),
                      linear-gradient(to right, rgba(148, 163, 184, 0.15) 1px, transparent 1px),
                      linear-gradient(to bottom, rgba(148, 163, 184, 0.15) 1px, transparent 1px)
                    `,
                    backgroundSize: '100% 100%, 36px 36px, 36px 36px',
                  }}
                ></div>

                {/* FLOATING CARD 1: USER & CONTACT INFO / HARMONIC SPECTRUM */}
                <div className="absolute top-4 left-4 z-20 w-64 sm:w-72 p-3.5 rounded-2xl bg-white/95 border border-slate-200 shadow-xl backdrop-blur-md space-y-2.5 font-sans">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-xs">User & Contact Info</span>
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-amber-600" />
                      Premium Customer
                    </span>
                  </div>

                  <div>
                    <div className="font-extrabold text-slate-900 text-sm tracking-tight">{userName}</div>
                    <div className="text-[11px] font-mono text-slate-500">Customer #CUST-4018</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 font-mono">
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1 font-bold">
                        <span className="text-slate-700">HARMONIC SPECTRUM :</span>
                        <span
                          className={
                            isDisrupted
                              ? 'text-rose-600 font-extrabold animate-pulse'
                              : 'text-emerald-600 font-extrabold'
                          }
                        >
                          {isDisrupted ? 'ALERT' : 'NOMINAL'}
                        </span>
                      </div>
                      <Edit3 className="w-3 h-3 text-slate-400 cursor-pointer hover:text-slate-600" />
                    </div>

                    <svg className="w-full h-7 overflow-visible">
                      <polyline
                        fill="none"
                        stroke={isDisrupted ? '#e11d48' : '#0284c7'}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={generateWavePoints()}
                      />
                    </svg>

                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>Vibration: {isDisrupted ? '0.240G' : '0.080G'}</span>
                      <span>THD: &lt; 0.02%</span>
                    </div>
                  </div>
                </div>

                {/* SVG ISOMETRIC 3D SCENE - FAITHFULLY MATCHING REFERENCE IMAGE 1 */}
                <svg
                  viewBox="0 0 1100 640"
                  className="w-full h-full max-w-[1100px] max-h-[640px] overflow-visible"
                >
                  <defs>
                    <linearGradient id="highwayGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#334155" />
                      <stop offset="100%" stopColor="#1e293b" />
                    </linearGradient>

                    <linearGradient id="flyoverGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#475569" />
                      <stop offset="100%" stopColor="#64748b" />
                    </linearGradient>

                    <radialGradient id="telemetryDomeGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="rgba(56, 189, 248, 0.45)" />
                      <stop offset="65%" stopColor="rgba(6, 182, 212, 0.22)" />
                      <stop offset="100%" stopColor="rgba(2, 132, 199, 0.0)" />
                    </radialGradient>

                    <linearGradient id="headlightBeamGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(254, 240, 138, 0.7)" />
                      <stop offset="100%" stopColor="rgba(254, 240, 138, 0.0)" />
                    </linearGradient>

                    <filter id="twinDropShadow" x="-10%" y="-10%" width="130%" height="130%">
                      <feDropShadow dx="0" dy="4" stdDeviation="6" floodOpacity="0.25" />
                    </filter>
                  </defs>

                  {/* 1. MAIN HIGHWAY BED (NH-48) */}
                  <polygon points="120,570 340,680 920,290 700,180" fill="url(#highwayGrad)" />
                  <line x1="120" y1="570" x2="700" y2="180" stroke="#f8fafc" strokeWidth="4" />
                  <line x1="340" y1="680" x2="920" y2="290" stroke="#f8fafc" strokeWidth="4" />
                  {/* Dashed Center Dividing Line */}
                  <line
                    x1="230"
                    y1="625"
                    x2="810"
                    y2="235"
                    stroke="#ffffff"
                    strokeWidth="3.5"
                    strokeDasharray="18 14"
                    opacity="0.9"
                  />

                  {/* Highway Shield Sign: NH-48 */}
                  <g transform="translate(510, 480)">
                    <rect x="0" y="0" width="46" height="20" rx="4" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
                    <text x="23" y="14" fill="#ffffff" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                      NH-48
                    </text>
                  </g>

                  {/* 2. ELEVATED FLYOVER BYPASS RAMP */}
                  <g id="flyoverBypass">
                    <path
                      d="M 540 430 Q 690 270 820 250 L 840 262 Q 710 282 560 442 Z"
                      fill="url(#flyoverGrad)"
                      stroke="#0284c7"
                      strokeWidth="2"
                    />
                    <path
                      d="M 550 436 Q 700 276 830 256"
                      fill="none"
                      stroke="#00f0ff"
                      strokeWidth="3.5"
                      strokeDasharray="8 6"
                      className="animate-pulse"
                    />
                    {/* Concrete Bridge Piers */}
                    <line x1="680" y1="340" x2="680" y2="395" stroke="#475569" strokeWidth="8" strokeLinecap="round" />
                    <line x1="770" y1="280" x2="770" y2="330" stroke="#475569" strokeWidth="8" strokeLinecap="round" />
                  </g>

                  {/* 3. WAREHOUSE COMPLEX (WH-PUNE-01) WITH DOCKS, PALLETS, WORKERS */}
                  <g id="warehouseOrigin">
                    {/* Concrete Apron */}
                    <polygon points="80,510 270,610 400,535 210,435" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
                    <line x1="140" y1="540" x2="330" y2="470" stroke="#e2e8f0" strokeWidth="1.5" />

                    {/* Stenciled Checkout Station & Road Markings on Apron */}
                    <g transform="translate(290, 560)">
                      <polygon points="-40,0 30,-35 45,-27 -25,8" fill="#fef08a" opacity="0.85" />
                      <text x="-5" y="-12" fill="#854d0e" fontSize="9" fontWeight="900" fontFamily="monospace" transform="rotate(-30)" letterSpacing="1">
                        CHECKOUT STATION
                      </text>
                      <path d="M 50 -15 L 75 -28 L 70 -20 L 85 -28 L 75 -35 L 70 -27 Z" fill="#ffffff" opacity="0.9" />
                    </g>

                    {/* Signpost: WH-PUNE-01 */}
                    <g id="warehouseSignpost" transform="translate(295, 500)">
                      <line x1="0" y1="0" x2="0" y2="35" stroke="#64748b" strokeWidth="3" />
                      <line x1="26" y1="-13" x2="26" y2="22" stroke="#64748b" strokeWidth="3" />
                      <polygon points="-8,-8 34,-29 34,-3 -8,18" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                      <text x="13" y="4" fill="#1e40af" fontSize="9" fontWeight="900" fontFamily="monospace" textAnchor="middle" transform="rotate(-26.5, 13, 4)">
                        WH-PUNE-01
                      </text>
                    </g>

                    {/* Warehouse Building Main Structure */}
                    <g id="warehouseStructure">
                      {/* Side Wall (SW Face) */}
                      <polygon points="120,460 210,505 210,385 120,340" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
                      {/* Front Facade (SE Face) */}
                      <polygon points="210,505 350,435 350,315 210,385" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
                      {/* Front Triangular Gable */}
                      <polygon points="210,385 350,315 280,270" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
                      {/* Back Triangular Gable */}
                      <polygon points="120,340 190,295 120,340" fill="#cbd5e1" />

                      {/* Gabled Blue Roof (Matching Reference Screenshot) */}
                      <polygon points="210,385 280,270 360,310 290,425" fill="#2563eb" stroke="#1d4ed8" strokeWidth="2" />
                      {/* Corrugation Seam Lines on Blue Roof */}
                      <line x1="230" y1="355" x2="300" y2="395" stroke="#3b82f6" strokeWidth="2" />
                      <line x1="250" y1="325" x2="320" y2="365" stroke="#3b82f6" strokeWidth="2" />
                      <line x1="270" y1="295" x2="340" y2="335" stroke="#3b82f6" strokeWidth="2" />
                      {/* Left Roof Slope */}
                      <polygon points="190,295 280,270 210,385 120,340" fill="#1d4ed8" stroke="#1e40af" strokeWidth="2" />
                      <line x1="150" y1="325" x2="220" y2="355" stroke="#2563eb" strokeWidth="2" />
                      <line x1="170" y1="310" x2="240" y2="340" stroke="#2563eb" strokeWidth="2" />
                      {/* Ridge Cap */}
                      <line x1="190" y1="295" x2="280" y2="270" stroke="#1e3a8a" strokeWidth="4" />

                      {/* Loading Dock Opening */}
                      <polygon points="230,480 300,445 300,395 230,430" fill="#090d16" stroke="#475569" strokeWidth="1.5" />
                      {/* Roll-up Shutter Slats */}
                      <polygon points="230,430 300,395 300,410 230,445" fill="#334155" />
                      <line x1="230" y1="435" x2="300" y2="400" stroke="#475569" strokeWidth="1" />
                      <line x1="230" y1="440" x2="300" y2="405" stroke="#475569" strokeWidth="1" />
                      {/* Interior Rack Silhouette */}
                      <line x1="255" y1="455" x2="255" y2="425" stroke="#fbbf24" strokeWidth="2" opacity="0.6" />
                      <line x1="275" y1="445" x2="275" y2="415" stroke="#fbbf24" strokeWidth="2" opacity="0.6" />
                      {/* Yellow/Black Safety Chevron Bumper */}
                      <polygon points="228,482 302,445 302,449 228,486" fill="#facc15" stroke="#000000" strokeWidth="0.5" />
                    </g>

                    {/* Stacks of Wooden Pallets and Cardboard Boxes */}
                    <g id="cargoPalletsAndBoxes" transform="translate(150, 485)">
                      {/* Pallet 1 (Wooden Base) */}
                      <polygon points="0,15 35,-3 70,15 35,33" fill="#b45309" stroke="#78350f" strokeWidth="1" />
                      <line x1="12" y1="21" x2="47" y2="3" stroke="#d97706" strokeWidth="2" />
                      <line x1="24" y1="27" x2="59" y2="9" stroke="#d97706" strokeWidth="2" />

                      {/* Box 1 */}
                      <polygon points="5,12 25,2 25,-18 5,-8" fill="#d97706" stroke="#92400e" strokeWidth="1" />
                      <polygon points="25,2 50,14 50,-6 25,-18" fill="#f59e0b" stroke="#92400e" strokeWidth="1" />
                      <polygon points="5,-8 25,-18 50,-6 30,4" fill="#fbbf24" stroke="#92400e" strokeWidth="1" />
                      <line x1="15" y1="7" x2="15" y2="-13" stroke="#b45309" strokeWidth="2" />
                      <rect x="30" y="-3" width="8" height="5" fill="#ffffff" rx="0.5" transform="rotate(26, 30, -3)" />

                      {/* Box 2 Stacked Top */}
                      <polygon points="12,-10 32,-20 32,-38 12,-28" fill="#d97706" stroke="#92400e" strokeWidth="1" />
                      <polygon points="32,-20 52,-10 52,-28 32,-38" fill="#f59e0b" stroke="#92400e" strokeWidth="1" />
                      <polygon points="12,-28 32,-38 52,-28 32,-18" fill="#fbbf24" stroke="#92400e" strokeWidth="1" />
                      <rect x="36" y="-25" width="7" height="4" fill="#ffffff" rx="0.5" transform="rotate(26, 36, -25)" />

                      {/* Second Pallet Stack next to it */}
                      <g transform="translate(45, 18)">
                        <polygon points="0,12 28,-2 56,12 28,26" fill="#b45309" stroke="#78350f" strokeWidth="1" />
                        <polygon points="8,8 24,0 24,-14 8,-6" fill="#0284c7" stroke="#0369a1" strokeWidth="1" />
                        <polygon points="24,0 44,10 44,-4 24,-14" fill="#38bdf8" stroke="#0369a1" strokeWidth="1" />
                        <polygon points="8,-6 24,-14 44,-4 28,4" fill="#7dd3fc" stroke="#0369a1" strokeWidth="1" />
                      </g>
                    </g>

                    {/* Worker Figurines (Safety Team in Hard Hats & Overalls) */}
                    <g id="workerFigurines">
                      {/* Worker 1: Standing by Loading Dock with Clipboard */}
                      <g transform="translate(325, 480)">
                        <ellipse cx="0" cy="8" rx="8" ry="4" fill="rgba(0,0,0,0.25)" />
                        <line x1="-2" y1="0" x2="-3" y2="7" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round" />
                        <line x1="2" y1="0" x2="3" y2="7" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round" />
                        <rect x="-4" y="-10" width="8" height="11" rx="2" fill="#22c55e" stroke="#16a34a" strokeWidth="1" />
                        <line x1="-4" y1="-5" x2="4" y2="-5" stroke="#facc15" strokeWidth="1.5" />
                        <line x1="-4" y1="-8" x2="1" y2="-4" stroke="#1d4ed8" strokeWidth="2" strokeLinecap="round" />
                        <rect x="1" y="-6" width="4" height="6" fill="#f59e0b" stroke="#78350f" strokeWidth="0.8" rx="0.5" />
                        <circle cx="0" cy="-14" r="3.5" fill="#fbcfe8" />
                        <path d="M -4.5 -15 Q 0 -20 4.5 -15 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                      </g>

                      {/* Worker 2: Standing near Pallet Stack */}
                      <g transform="translate(230, 525)">
                        <ellipse cx="0" cy="8" rx="7" ry="3.5" fill="rgba(0,0,0,0.25)" />
                        <line x1="-2" y1="0" x2="-2" y2="7" stroke="#1e3a8a" strokeWidth="2.5" strokeLinecap="round" />
                        <line x1="2" y1="0" x2="2" y2="7" stroke="#1e3a8a" strokeWidth="2.5" strokeLinecap="round" />
                        <rect x="-4" y="-10" width="8" height="11" rx="2" fill="#ea580c" stroke="#c2410c" strokeWidth="1" />
                        <circle cx="0" cy="-14" r="3.5" fill="#fed7aa" />
                        <path d="M -4.5 -15 Q 0 -20 4.5 -15 Z" fill="#facc15" stroke="#eab308" strokeWidth="1" />
                      </g>

                      {/* Worker 3: Directing Outbound Transit near Signpost */}
                      <g transform="translate(345, 535)">
                        <ellipse cx="0" cy="8" rx="7" ry="3.5" fill="rgba(0,0,0,0.25)" />
                        <line x1="-2" y1="0" x2="-3" y2="7" stroke="#1e3a8a" strokeWidth="2.5" strokeLinecap="round" />
                        <line x1="2" y1="0" x2="3" y2="7" stroke="#1e3a8a" strokeWidth="2.5" strokeLinecap="round" />
                        <rect x="-4" y="-10" width="8" height="11" rx="2" fill="#2563eb" stroke="#1d4ed8" strokeWidth="1" />
                        <line x1="3" y1="-8" x2="8" y2="-15" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />
                        <line x1="8" y1="-15" x2="11" y2="-19" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
                        <circle cx="0" cy="-14" r="3.5" fill="#fbcfe8" />
                        <path d="M -4.5 -15 Q 0 -20 4.5 -15 Z" fill="#facc15" stroke="#eab308" strokeWidth="1" />
                      </g>
                    </g>

                    {/* Isometric Foliage / Trees */}
                    <g id="isometricTrees">
                      <g transform="translate(85, 470)">
                        <line x1="0" y1="0" x2="0" y2="12" stroke="#78350f" strokeWidth="3" />
                        <ellipse cx="0" cy="-2" rx="14" ry="16" fill="#15803d" />
                        <ellipse cx="2" cy="-4" rx="10" ry="12" fill="#22c55e" opacity="0.8" />
                      </g>
                      <g transform="translate(105, 530)">
                        <line x1="0" y1="0" x2="0" y2="10" stroke="#78350f" strokeWidth="2.5" />
                        <polygon points="0,-24 -12,-4 12,-4" fill="#16a34a" />
                        <polygon points="0,-18 -10,-2 10,-2" fill="#22c55e" />
                      </g>
                      <g transform="translate(420, 520)">
                        <line x1="0" y1="0" x2="0" y2="8" stroke="#78350f" strokeWidth="2" />
                        <ellipse cx="0" cy="-2" rx="11" ry="13" fill="#15803d" />
                        <ellipse cx="2" cy="-3" rx="8" ry="10" fill="#22c55e" opacity="0.85" />
                      </g>
                    </g>
                  </g>

                  {/* 4. PLATFORM DISRUPTION PUDDLE & RED BEACON */}
                  {isDisrupted && (
                    <g id="disruptionSite">
                      {/* Warning Stripes on Asphalt */}
                      <g transform="translate(610, 420)">
                        <polygon points="0,0 20,-10 24,-8 4,2" fill="#facc15" opacity="0.8" />
                        <polygon points="12,-6 32,-16 36,-14 16,-4" fill="#0f172a" opacity="0.8" />
                        <polygon points="24,-12 44,-22 48,-20 28,-10" fill="#facc15" opacity="0.8" />
                      </g>

                      {/* Multi-Layer Water Puddle with Ripples */}
                      <ellipse cx="675" cy="375" rx="55" ry="24" fill="#0284c7" opacity="0.8" className="animate-pulse" />
                      <ellipse cx="682" cy="378" rx="42" ry="18" fill="#38bdf8" opacity="0.85" />
                      <ellipse cx="688" cy="380" rx="26" ry="11" fill="#7dd3fc" opacity="0.9" />
                      <ellipse cx="685" cy="378" rx="35" ry="15" fill="none" stroke="#e0f2fe" strokeWidth="1" strokeDasharray="6 4" opacity="0.75" />

                      {/* Red Beacon Pin */}
                      <g transform="translate(675, 315)">
                        <circle cx="0" cy="0" r="16" fill="#ef4444" stroke="#ffffff" strokeWidth="2" className="animate-ping" opacity="0.35" />
                        <path
                          d="M 0 -24 C -12 -24 -18 -18 -18 -7 C -18 7 0 22 0 22 C 0 22 18 7 18 -7 C 18 -18 12 -24 0 -24 Z"
                          fill="#dc2626"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                        <circle cx="0" cy="-9" r="6" fill="#ffffff" />
                        <line x1="0" y1="-12" x2="0" y2="-9" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
                        <circle cx="0" cy="-6" r="1" fill="#dc2626" />

                        <rect x="20" y="-20" width="160" height="24" rx="6" fill="#dc2626" stroke="#ffffff" strokeWidth="1.5" />
                        <text x="100" y="-4" fill="#ffffff" fontSize="9.5" fontWeight="900" fontFamily="sans-serif" textAnchor="middle" letterSpacing="0.5">
                          PLATFORM DISRUPTION (Pune Corridor)
                        </text>
                      </g>
                    </g>
                  )}

                  {/* 5. TRUCK IN TRANSIT WITH HOLOGRAPHIC SHIELD & TELEMETRY */}
                  <g id="truckInTransit" transform={`translate(${isDisrupted ? 465 : 660}, ${isDisrupted ? 355 : 255})`}>
                    {/* Glowing Cyan Shield Dome */}
                    <ellipse cx="45" cy="25" rx="72" ry="44" fill="url(#telemetryDomeGrad)" stroke="#22d3ee" strokeWidth="1.8" strokeDasharray="8 4" className="animate-pulse" />
                    <ellipse cx="45" cy="25" rx="55" ry="32" fill="none" stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 6" opacity="0.75" />
                    <line x1="-20" y1="25" x2="110" y2="25" stroke="#22d3ee" strokeWidth="0.75" opacity="0.4" />

                    {/* Truck Shadow */}
                    <polygon points="-10,38 75,-5 105,10 20,53" fill="rgba(15,23,42,0.35)" />

                    {/* Truck Cab */}
                    <g transform="translate(0, 10)">
                      <polygon points="0,25 25,12 25,32 0,45" fill="#1d4ed8" stroke="#1e40af" strokeWidth="1" />
                      <polygon points="25,12 42,20 42,40 25,32" fill="#2563eb" stroke="#1e40af" strokeWidth="1" />
                      <polygon points="25,14 40,21 40,28 25,22" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.5" />
                      <line x1="28" y1="16" x2="36" y2="26" stroke="#38bdf8" strokeWidth="1" opacity="0.75" />
                      <polygon points="27,29 40,35 40,39 27,33" fill="#334155" stroke="#94a3b8" strokeWidth="0.5" />
                      <circle cx="28" cy="31" r="1.5" fill="#fef08a" />
                      <circle cx="39" cy="37" r="1.5" fill="#fef08a" />
                      <polygon points="41,36 75,44 65,58 35,40" fill="url(#headlightBeamGrad)" opacity="0.4" />
                    </g>

                    {/* Reefer Trailer */}
                    <g transform="translate(18, -4)">
                      <polygon points="5,22 68,-10 68,16 5,48" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                      <polygon points="5,33 68,1 68,6 5,38" fill="#0284c7" />
                      <polygon points="68,-10 92,2 92,28 68,16" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1.5" />
                      <polygon points="5,22 68,-10 92,2 29,34" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                      <polygon points="2,18 10,14 10,24 2,28" fill="#0284c7" stroke="#0369a1" strokeWidth="0.75" />
                    </g>

                    {/* Wheels */}
                    <ellipse cx="14" cy="50" rx="6" ry="4" fill="#0f172a" />
                    <ellipse cx="14" cy="50" rx="3" ry="2" fill="#94a3b8" />
                    <ellipse cx="64" cy="25" rx="6" ry="4" fill="#0f172a" />
                    <ellipse cx="78" cy="18" rx="6" ry="4" fill="#0f172a" />

                    {/* Telemetry Tag Badge */}
                    <g transform="translate(-8, -48)">
                      <rect x="0" y="0" width="108" height="34" rx="8" fill="#ffffff" stroke="#0284c7" strokeWidth="1.5" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.15))" />
                      <polygon points="45,34 52,41 57,34" fill="#ffffff" />
                      <text x="8" y="14" fill="#0f172a" fontSize="9" fontWeight="bold" fontFamily="monospace">
                        SPEED: {speed} km/h
                      </text>
                      <text x="8" y="27" fill={temp > 30 ? '#dc2626' : '#0284c7'} fontSize="9" fontWeight="bold" fontFamily="monospace">
                        TEMP: {temp}°C
                      </text>
                    </g>
                  </g>

                  {/* 6. VIMAN NAGAR DELIVERY DESTINATION (3D TOWERS) */}
                  <g id="destinationComplex">
                    <polygon points="690,260 830,190 890,220 750,290" fill="#dcfce7" stroke="#bbf7d0" strokeWidth="1.5" />
                    <polygon points="730,270 780,245 800,255 750,280" fill="#64748b" stroke="#94a3b8" strokeWidth="1" />

                    {/* Tower 1 */}
                    <g transform="translate(710, 110)">
                      <polygon points="0,130 40,110 40,0 0,20" fill="#475569" stroke="#334155" strokeWidth="1.5" />
                      <polygon points="40,110 90,135 90,25 40,0" fill="#64748b" stroke="#334155" strokeWidth="1.5" />
                      <polygon points="0,20 40,0 90,25 50,45" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
                      <rect x="35" y="10" width="16" height="10" fill="#334155" rx="1" />
                      <line x1="43" y1="10" x2="43" y2="-12" stroke="#cbd5e1" strokeWidth="1.5" />
                      <circle cx="43" cy="-12" r="2" fill="#ef4444" />

                      {[1, 2, 3, 4, 5, 6].map((row) => (
                        <g key={row} transform={`translate(0, ${row * 15})`}>
                          <polygon points="48,8 58,13 58,18 48,13" fill="#38bdf8" opacity="0.85" />
                          <polygon points="62,15 72,20 72,25 62,20" fill="#fef08a" opacity="0.9" />
                          <polygon points="76,22 86,27 86,32 76,27" fill="#38bdf8" opacity="0.85" />
                        </g>
                      ))}
                    </g>

                    {/* Tower 2 */}
                    <g transform="translate(775, 140)">
                      <polygon points="0,110 35,92 35,10 0,28" fill="#64748b" stroke="#475569" strokeWidth="1.5" />
                      <polygon points="35,92 75,112 75,30 35,10" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
                      <polygon points="0,28 35,10 75,30 40,48" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
                      {[1, 2, 3, 4].map((r) => (
                        <g key={r} transform={`translate(0, ${r * 18})`}>
                          <polygon points="42,16 52,21 52,26 42,21" fill="#38bdf8" opacity="0.8" />
                          <polygon points="58,24 68,29 68,34 58,29" fill="#38bdf8" opacity="0.8" />
                        </g>
                      ))}
                    </g>

                    {/* Trees */}
                    <g transform="translate(705, 260)">
                      <ellipse cx="0" cy="0" rx="8" ry="10" fill="#16a34a" />
                    </g>
                    <g transform="translate(815, 230)">
                      <ellipse cx="0" cy="0" rx="9" ry="11" fill="#15803d" />
                    </g>

                    {/* Destination Marker Pin */}
                    <g transform="translate(755, 190)">
                      <circle cx="0" cy="0" r="15" fill="#0284c7" stroke="#ffffff" strokeWidth="2" className="animate-ping" opacity="0.3" />
                      <path
                        d="M 0 -24 C -12 -24 -18 -18 -18 -7 C -18 7 0 22 0 22 C 0 22 18 7 18 -7 C 18 -18 12 -24 0 -24 Z"
                        fill="#0284c7"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <circle cx="0" cy="-9" r="5" fill="#ffffff" />
                      <rect x="20" y="-20" width="165" height="24" rx="6" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
                      <text x="102.5" y="-4" fill="#ffffff" fontSize="9.5" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">
                        Viman Nagar Delivery Destination
                      </text>
                    </g>
                  </g>
                </svg>

                {/* Road Badges: Transit Corridor & Coordinates */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 font-mono text-xs flex-wrap justify-center pointer-events-none">
                  <span className="px-3 py-1 rounded-xl bg-blue-50 text-blue-800 font-bold shadow-md border border-blue-200">
                    Transit Corridor
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-slate-900/90 text-white font-bold shadow-md border border-slate-700">
                    Transit progress: {truckProgress}%
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-white/95 text-slate-800 font-bold shadow-md border border-slate-200">
                    {truckCoords[0].toFixed(3)}° N, {truckCoords[1].toFixed(3)}° E
                  </span>
                </div>
              </div>
            )}

            {/* VIEW B: GOOGLE MAP WITH MOVING SYNTHETIC GPS TELEMATICS */}
            {(viewMode === 'googlemap' || viewMode === 'split') && (
              <div className="relative w-full min-h-[520px] lg:h-[580px] rounded-2xl bg-slate-950 border border-slate-200 overflow-hidden shadow-inner flex flex-col">
                <div className="p-3 bg-slate-900/95 text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 z-10 backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <MapIcon className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-xs font-mono text-white">
                      GOOGLE MAP LIVE GPS TELEMETRY
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      mt1.google.com Tiles
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-mono">
                    <span className="text-slate-400 text-[10px]">LAYER:</span>
                    {['hybrid', 'roadmap', 'satellite', 'terrain'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setMapTileStyle(st)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                          mapTileStyle === st
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-mono">
                    <button
                      onClick={() => setIsHoloMode(!isHoloMode)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                        isHoloMode
                          ? 'bg-cyan-950 text-cyan-300 ring-1 ring-cyan-400'
                          : 'bg-slate-800 text-slate-300 hover:text-white'
                      }`}
                      title="Toggle Holographic Cyber Lidar Google Mapping"
                    >
                      <Radar className={`w-3 h-3 ${isHoloMode ? 'text-cyan-400 animate-spin' : 'text-slate-400'}`} />
                      <span>{isHoloMode ? 'Holo Lidar ON' : 'Holo Lidar'}</span>
                    </button>

                    <button
                      onClick={() => setIsTruckFollowed(!isTruckFollowed)}
                      className={`px-2 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                        isTruckFollowed
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:text-white'
                      }`}
                      title="Follow Truck Coordinates with Camera"
                    >
                      <Crosshair className="w-3 h-3" />
                      <span>{isTruckFollowed ? 'Lock: Truck' : 'Lock: Off'}</span>
                    </button>

                    <button
                      onClick={() => setIsSimulatingGps(!isSimulatingGps)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                        isSimulatingGps
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      {isSimulatingGps ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      <span>{isSimulatingGps ? 'Live' : 'Paused'}</span>
                    </button>

                    <button
                      onClick={() =>
                        setSimSpeedMultiplier((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1))
                      }
                      className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold font-mono cursor-pointer"
                      title="Toggle simulation playback speed"
                    >
                      {simSpeedMultiplier}x
                    </button>
                  </div>
                </div>

                <div className="relative flex-1 w-full h-full min-h-[440px] overflow-hidden">
                  <div ref={googleMapContainerRef} className="w-full h-full z-0"></div>

                  {isHoloMode && (
                    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
                      <div
                        className="w-full h-full opacity-20"
                        style={{
                          backgroundImage:
                            'radial-gradient(circle at 50% 50%, rgba(6,182,212,0.15) 0%, transparent 80%), linear-gradient(rgba(6,182,212,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.2) 1px, transparent 1px)',
                          backgroundSize: '100% 100%, 48px 48px, 48px 48px',
                        }}
                      />
                      <div
                        className="absolute w-[500px] h-[500px] rounded-full animate-radar-sweep opacity-30"
                        style={{
                          top: 'calc(50% - 250px)',
                          left: 'calc(50% - 250px)',
                          background:
                            'conic-gradient(from 0deg, rgba(34,211,238,0.4) 0deg, rgba(34,211,238,0.05) 45deg, transparent 90deg, transparent 360deg)',
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="absolute bottom-4 left-4 z-10 p-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white backdrop-blur-md shadow-xl text-xs font-mono space-y-1.5 max-w-xs pointer-events-auto">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                    <span className="font-bold text-cyan-400 flex items-center gap-1.5">
                      <Navigation className="w-3.5 h-3.5 text-cyan-400" />
                      #{syntheticTruck.id} Telemetry
                    </span>
                    <span className="text-[10px] text-slate-400">{syntheticTruck.driver}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[9px]">Speed</span>
                      <strong className="text-white text-sm">{speed} km/h</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px]">Cargo Temp</span>
                      <strong className={temp > 30 ? 'text-rose-400 text-sm' : 'text-emerald-400 text-sm'}>
                        {temp}°C
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px]">Engine RPM</span>
                      <strong className="text-blue-300">{rpm} RPM</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px]">Distance Left</span>
                      <strong className="text-purple-300">{xaiData.distanceRemainingKm} km</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ======================================================= */}
        {/* RIGHT 3 COLS: IDENTITY VERIFICATION, ACCESS & ACTIONS    */}
        {/* ======================================================= */}
        <div className={viewMode === 'split' ? 'lg:col-span-4' : 'lg:col-span-3'}>
          <div className="space-y-4 font-sans text-xs">
            {/* CARD 1: Identity Verification & Security (Exact Image 1 Match) */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="font-bold text-slate-900 text-sm tracking-tight flex items-center justify-between">
                <span>Identity Verification & Security</span>
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </div>

              <div className="text-[11px] text-slate-500 leading-snug">
                Verify Certificate SHA-256 validation options
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                  2-Factor Authentication Method
                </label>
                <div className="relative">
                  <select
                    value={twoFactorMethod}
                    onChange={(e) => {
                      setTwoFactorMethod(e.target.value);
                      if (showToast) showToast(`2FA method changed to: ${e.target.value}`, 'success');
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-300 text-slate-800 rounded-xl px-3 py-2 pr-8 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  >
                    <option value="OTP Via Mobile">OTP Via Mobile</option>
                    <option value="Hardware FIDO2 Security Key">Hardware FIDO2 Security Key</option>
                    <option value="Biometric Fingerprint">Biometric Fingerprint</option>
                    <option value="SCADA Smart Card">SCADA Smart Card</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Spectral Equalizer Multi-Bar Graphic (Exact Image 1 Match) */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>SPECTRAL CIPHER STREAM</span>
                  <span className="text-emerald-600 font-bold">256-BIT SHA</span>
                </div>
                <div className="flex items-end justify-between gap-1 h-9 px-1">
                  {eqHeights.map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-sm transition-all duration-150"
                      style={{
                        height: `${h}%`,
                        backgroundColor:
                          i % 3 === 0 ? '#10B981' : i % 3 === 1 ? '#06B6D4' : '#3B82F6',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* CARD 2: Advanced Access & Control (Exact Image 1 Match) */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="font-bold text-slate-900 text-sm tracking-tight">
                Advanced Access & Control
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => setIsHelpOpen(true)}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-700 transition-colors text-left cursor-pointer border border-transparent hover:border-slate-200"
                >
                  <HelpCircle className="w-4 h-4 text-slate-500" />
                  <span className="font-semibold text-xs">Help Desk</span>
                </button>

                <button
                  onClick={handleBackupData}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-700 transition-colors text-left cursor-pointer border border-transparent hover:border-slate-200"
                >
                  <FolderArchive className="w-4 h-4 text-slate-500" />
                  <span className="font-semibold text-xs">Account data backup</span>
                </button>
              </div>
            </div>

            {/* CARD 3: Action Buttons (Exact Image 1 Match) */}
            <div className="space-y-2 pt-1">
              {/* Save Changes (Solid Blue) */}
              <button
                onClick={() => {
                  if (showToast) showToast('Customer account modifications saved successfully!', 'success');
                }}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>

              {/* Restore Defaults (White Button with Border) */}
              <button
                onClick={() => {
                  setArchetype('Optimal Baseline (60Hz)');
                  setIsDisrupted(false);
                  setSpeed(65);
                  setTemp(18.0);
                  if (showToast) showToast('Baseline twin parameters restored.', 'info');
                }}
                className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold text-xs shadow-2xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Restore Defaults</span>
              </button>

              {/* Distributed SCADA Ledger (Deep Red / Burgundy Button) */}
              <button
                onClick={() => setIsLedgerModalOpen(true)}
                className="w-full py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Distributed SCADA Ledger</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. BOTTOM ARCHETYPE & SIMULATOR CONTROL BAR (IMAGE 1)     */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-slate-700 flex items-center gap-1">
            <Sliders className="w-3.5 h-3.5 text-blue-600" />
            ARCHETYPE:
          </span>
          {['Optimal Baseline (60Hz)', 'Surge Load (95%)', 'Monsoon Hazard Bypass'].map(
            (mode) => (
              <button
                key={mode}
                onClick={() => handleArchetypeChange(mode)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  archetype === mode
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {mode}
              </button>
            )
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-slate-700">SIMULATE:</span>
          <button
            onClick={() => handleSimulate('thermal')}
            className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold transition-colors cursor-pointer"
          >
            🔥 Thermal Spike (+45°C)
          </button>
          <button
            onClick={() => handleSimulate('pressure')}
            className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-bold transition-colors cursor-pointer"
          >
            💨 Silo Pressure Surge
          </button>
          <button
            onClick={() => handleSimulate('fiber')}
            className="px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold transition-colors cursor-pointer"
          >
            ⚡ 100G Fiber Jitter
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5. AUTHORITATIVE EXPLAINABLE AI (XAI) MODEL INSPECTOR     */}
      {/* ========================================================= */}
      <ExplainableAIInspector
        xaiData={xaiData}
        onExecuteRecovery={handleExecuteSelfHealing}
        isHealing={isSelfHealing}
      />

      {/* ========================================================= */}
      {/* 6. DISTRIBUTED SCADA LEDGER MODAL                         */}
      {/* ========================================================= */}
      {isLedgerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl p-5 max-w-lg w-full text-white space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-base text-cyan-200 font-mono">
                  Distributed SCADA Telemetry Ledger
                </h3>
              </div>
              <button
                onClick={() => setIsLedgerModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1.5">
                <div className="text-slate-400 text-[10px]">FACILITY BLOCK:</div>
                <div className="text-emerald-400 font-bold">WH-PUNE-01 • Chakan Industrial Megahub</div>
                <div className="text-slate-400 text-[10px] pt-1">CORRIDOR ASSET:</div>
                <div className="text-cyan-300 font-bold">Volvo FH16 (#TRK-4587) • FastLogix Express</div>
                <div className="text-slate-400 text-[10px] pt-1">HASH MERKLE ROOT:</div>
                <div className="text-slate-300 break-all text-[11px]">
                  0x8f3c2a91e4b85d701625fcdba34e027816aefd90234b
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 bg-slate-800/50 rounded-lg">
                  <span className="text-slate-400 block text-[9px]">Speed Stamp</span>
                  <span className="font-bold text-white">{speed} km/h</span>
                </div>
                <div className="p-2 bg-slate-800/50 rounded-lg">
                  <span className="text-slate-400 block text-[9px]">Cargo Temp</span>
                  <span className="font-bold text-white">{temp}°C</span>
                </div>
                <div className="p-2 bg-slate-800/50 rounded-lg">
                  <span className="text-slate-400 block text-[9px]">Harmonic Vibration</span>
                  <span className="font-bold text-white">{isDisrupted ? '0.240G (Alert)' : '0.080G (Nominal)'}</span>
                </div>
                <div className="p-2 bg-slate-800/50 rounded-lg">
                  <span className="text-slate-400 block text-[9px]">2FA Auth Protocol</span>
                  <span className="font-bold text-white">{twoFactorMethod}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setIsLedgerModalOpen(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Close Ledger Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 7. HELP DESK MODAL                                        */}
      {/* ========================================================= */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl p-5 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base text-slate-900">
                  Customer Digital Twin Help Desk
                </h3>
              </div>
              <button
                onClick={() => setIsHelpOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-600 space-y-2">
              <p>
                <strong>Cyber-Physical Mirror:</strong> This view models the live dispatch from <strong>WH-PUNE-01</strong> to <strong>Viman Nagar</strong> in real-time.
              </p>
              <p>
                <strong>Autonomous Self-Healing:</strong> In case of monsoon waterlogging or congestion along NH-48, click <strong>Self-Heal Now</strong> to re-route via the elevated flyover bypass.
              </p>
              <p>
                <strong>Explainable AI:</strong> The ensemble model at the bottom computes XGBoost delay estimates, TCN time-series volatility, Isolation Forest anomaly scores, and exact SHAP feature attributions dynamically based on situational telematics.
              </p>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsHelpOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
