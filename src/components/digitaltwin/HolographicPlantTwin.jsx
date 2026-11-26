import React, { useState, useEffect, useRef } from 'react';
import {
  Radio,
  Cpu,
  Zap,
  Activity,
  Gauge,
  Thermometer,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  RefreshCw,
  Terminal,
  Eye,
  Layers,
  Sliders,
  ChevronDown,
  Sparkles,
  Server,
  Flame,
  Droplets,
  Wind,
  Power,
  BatteryCharging,
  Network,
  User,
  Check,
  Play,
  Pause,
  RotateCcw,
  Box,
  ArrowRight,
  Maximize2,
  X,
  Send,
  Lock,
  Sun,
  Moon,
  Truck,
  Package,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useSystemState } from '../../context/SystemStateContext';
import { SYNTHETIC_PLANT_DIGITAL_TWIN } from '../../services/syntheticDigitalTwins';

export function HolographicPlantTwin({ showToast: propShowToast }) {
  // Direct Platform State Binding
  const {
    disruptions,
    shipmentDetails,
    metrics,
    inventoryAlerts,
    recentOrders,
    customerProfile,
    approveDisruptionRecovery,
    triggerSimulatedDisruption,
    logCrossDashboardActivity,
    showToast: systemShowToast,
  } = useSystemState();

  const showToast = propShowToast || systemShowToast;

  // Active platform disruption (if any exists in platform state)
  const activePlatformDisruption =
    disruptions?.find((d) => d.status !== 'Resolved') || disruptions?.[0] || null;

  const [plantData, setPlantData] = useState(SYNTHETIC_PLANT_DIGITAL_TWIN);

  // Theme Mode: Default to 'white' as explicitly requested by user
  const [themeMode, setThemeMode] = useState('white'); // 'white' | 'dark'

  // Active Selected Subsystem or Engineer for inspection drawer
  // 'cooling' | 'stacks' | 'complex' | 'silos' | 'consoles' | 'edge' | 'eng-01' | 'eng-02' | 'eng-03' | 'eng-04' | null
  const [selectedSubsystem, setSelectedSubsystem] = useState(null);

  // Operational Archetype: 'OPTIMAL' | 'SURGE' | 'MONSOON' | 'AUDIT'
  const [operationalMode, setOperationalMode] = useState(
    activePlatformDisruption ? 'MONSOON' : 'OPTIMAL'
  );

  // Real-time Modulators
  const [powerKw, setPowerKw] = useState(plantData.totalPowerKw);
  const [coolantFlow, setCoolantFlow] = useState(
    plantData.subsystems.coolingTower.coolantFlowLMin
  );
  const [coreTemp, setCoreTemp] = useState(plantData.subsystems.coolingTower.coreTempC);
  const [coolingEfficiency, setCoolingEfficiency] = useState(plantData.coolingEfficiencyPct);

  // Visual Overlays
  const [showWireframe, setShowWireframe] = useState(false);
  const [showHudOverlays, setShowHudOverlays] = useState(true);
  const [isHologramBeamActive, setIsHologramBeamActive] = useState(true);
  const [isLiveStreaming, setIsLiveStreaming] = useState(true);

  // Active Incident Simulation State (synchronized with platform disruptions)
  const [simulatedIncident, setSimulatedIncident] = useState(null);
  const [isSelfHealing, setIsSelfHealing] = useState(false);

  // Code Stream State
  const [codeLines, setCodeLines] = useState(plantData.codeStreamSnippets);
  const [wavePhase, setWavePhase] = useState(0);

  // Combined active incident (from platform or simulated)
  const activeIncident = simulatedIncident || (activePlatformDisruption ? 'PLATFORM_DISRUPTION' : null);
  const isAlarm = activeIncident !== null;

  // Sync with backend on mount
  useEffect(() => {
    const fetchPlantState = async () => {
      try {
        const res = await fetch('/api/digital-twin/plant');
        if (res.ok) {
          const data = await res.json();
          if (data.state) {
            setPowerKw(data.state.powerKw || 4820);
            setCoreTemp(data.state.coreTempC || 342.8);
            setCoolantFlow(data.state.coolantFlowLMin || 4820);
            setCoolingEfficiency(data.state.coolingEfficiencyPct || 98.4);
            if (data.state.alarmActive && !activePlatformDisruption) {
              setSimulatedIncident('THERMAL_SPIKE');
            }
          }
        }
      } catch (err) {
        console.warn('Plant telemetry sync fallback:', err);
      }
    };
    fetchPlantState();
  }, []);

  // Periodic Telemetry Pulse & Waveform Animation
  useEffect(() => {
    if (!isLiveStreaming) return;

    const interval = setInterval(() => {
      setWavePhase((prev) => (prev + 0.2) % (Math.PI * 2));

      // Dynamically generate SCADA assembly line incorporating real platform order and shipment data
      const orderId = recentOrders?.[0]?.id?.replace('#', '') || 'ORD-7842';
      const custName = customerProfile?.name || 'Praveen';
      const truckId = shipmentDetails?.id || 'TRK-4587';
      const cargoTemp = shipmentDetails?.temperature || '-18.2°C';

      const scadaPool = [
        `0x8F41: MOV EAX, [${orderId}] ; Cust: ${custName} SLA P1`,
        `0x8F44: CMP CRYO_SILO1, [${cargoTemp}] ; ${truckId} Link`,
        `0x8F48: TEST_EDGE_BUS 0x${Math.random().toString(16).substring(2, 6).toUpperCase()} ; 100Gbps`,
        `0x8F4C: MERKLE_SEAL [CORRIDOR_PUNE_WH01] ; OK`,
        `0x8F50: PUMP_ACTUATE RPM=${coolantFlow} ; Nominal`,
        `0x8F54: SYNC_PLATFORM_GPS [${shipmentDetails?.location?.[0] || '18.52'}, ${shipmentDetails?.location?.[1] || '73.85'}]`,
        `0x8F58: DISPATCH_SORT_BAY [GATE-04] ; Sorter: 99.98%`,
        `0x8F5C: CALL SCADA_HEARTBEAT ; 60Hz Telemetry`,
      ];

      setCodeLines((prev) => {
        const nextLine = scadaPool[Math.floor(Math.random() * scadaPool.length)];
        return [nextLine, ...prev.slice(0, 11)];
      });
    }, 850);

    return () => clearInterval(interval);
  }, [isLiveStreaming, coolantFlow, recentOrders, customerProfile, shipmentDetails]);

  // Mode Change Handler
  const handleModeChange = async (modeId) => {
    setOperationalMode(modeId);
    let newPower = 4820;
    let newCoolant = 4820;
    let newTemp = 342.8;

    if (modeId === 'SURGE') {
      newPower = 5850;
      newCoolant = 6200;
      newTemp = 385.2;
    } else if (modeId === 'MONSOON') {
      newPower = 3900;
      newCoolant = 5400;
      newTemp = 318.5;
    } else if (modeId === 'AUDIT') {
      newPower = 4200;
      newCoolant = 4600;
      newTemp = 330.0;
    }

    setPowerKw(newPower);
    setCoolantFlow(newCoolant);
    setCoreTemp(newTemp);

    try {
      await fetch('/api/digital-twin/plant/actuate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'TOGGLE_MODE', mode: modeId }),
      });
      if (showToast) {
        showToast(`Operational mode switched to ${modeId}: Telemetry aligned`);
      }
    } catch {}
  };

  // Simulate Specific Incident
  const handleSimulateIncident = async (incidentType) => {
    setSimulatedIncident(incidentType);
    if (incidentType === 'THERMAL_SPIKE') {
      setCoreTemp(412.5);
      setPowerKw(5980);
      setCoolingEfficiency(84.2);
    } else if (incidentType === 'PRESSURE_SURGE') {
      setCoolantFlow(6400);
      setCoolingEfficiency(88.0);
    } else if (incidentType === 'FIBER_JITTER') {
      setPowerKw(4100);
    }

    try {
      await fetch('/api/digital-twin/plant/simulate-incident', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ incidentType }),
      });
      if (showToast) {
        showToast(`Hazard alert simulated: ${incidentType.replace('_', ' ')}`);
      }
    } catch {}
  };

  // Autonomous AI Self-Healing Routine
  const handleExecuteSelfHealing = async () => {
    setIsSelfHealing(true);

    try {
      // 1. Resolve Platform Disruption if active
      if (activePlatformDisruption?.id && approveDisruptionRecovery) {
        approveDisruptionRecovery(activePlatformDisruption.id);
      }

      // 2. Log cross-dashboard audit
      if (logCrossDashboardActivity) {
        logCrossDashboardActivity(
          'Digital Twin AI Engine',
          `Autonomously stabilized Central MegaHub WH-PUNE-01 and restored cryogenic cool-chain corridors.`
        );
      }

      // 3. Actuate backend plant reset
      await fetch('/api/digital-twin/plant/actuate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'RESET_INCIDENT' }),
      });
    } catch (e) {
      console.warn('Backend reset call:', e);
    }

    setTimeout(() => {
      setSimulatedIncident(null);
      setCoreTemp(335.0);
      setPowerKw(4820);
      setCoolantFlow(4820);
      setCoolingEfficiency(98.8);
      setOperationalMode('OPTIMAL');
      setIsSelfHealing(false);

      // Trigger Confetti Celebration
      try {
        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.65 },
          colors: ['#00f0ff', '#10b981', '#3b82f6', '#ffffff'],
        });
      } catch {}

      if (showToast) {
        showToast('Autonomous AI Self-Healing complete: Central MegaHub stabilized & platform corridors synchronized!');
      }
    }, 1200);
  };

  // Generate dynamic wave polyline points
  const generateWavePoints = () => {
    const points = [];
    const amplitude = isAlarm ? 14 : 7;
    const frequency = isAlarm ? 0.35 : 0.18;
    for (let x = 0; x <= 160; x += 4) {
      const y = 20 + Math.sin(x * frequency + wavePhase) * amplitude;
      points.push(`${x},${y.toFixed(1)}`);
    }
    return points.join(' ');
  };

  const isWhite = themeMode === 'white';

  return (
    <div
      className={`relative rounded-2xl overflow-hidden font-sans select-none animate-in fade-in duration-300 transition-colors ${
        isWhite
          ? 'bg-white text-slate-900 border border-slate-200 shadow-xl'
          : 'bg-[#070919] text-white border border-slate-800 shadow-2xl'
      }`}
    >
      {/* ========================================================= */}
      {/* 1. TOP HOLOGRAPHIC BANNER (WITH THEME TOGGLE & PLATFORM SYNC) */}
      {/* ========================================================= */}
      <div
        className={`relative px-6 pt-5 pb-3.5 border-b flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors ${
          isWhite
            ? 'bg-slate-50/90 border-slate-200'
            : 'bg-gradient-to-b from-[#0e112a] to-[#070919] border-cyan-500/20'
        }`}
      >
        {/* Ambient Top Glow Light */}
        <div
          className={`absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-12 pointer-events-none blur-xl ${
            isWhite ? 'bg-gradient-to-b from-blue-500/10 to-transparent' : 'bg-gradient-to-b from-cyan-500/20 to-transparent'
          }`}
        ></div>

        {/* Brand / Title & Platform Status */}
        <div className="flex items-center gap-3 z-10 text-center sm:text-left">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors shadow-xs ${
              isWhite
                ? 'bg-blue-50 border border-blue-200 text-blue-600'
                : 'bg-cyan-500/20 border border-cyan-400/40 text-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.3)]'
            }`}
          >
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
              <span
                className={`text-xs font-mono font-bold tracking-widest uppercase ${
                  isWhite ? 'text-blue-700' : 'text-cyan-400'
                }`}
              >
                CYBER-PHYSICAL SCADA TWIN • FAC-8800 (WH-PUNE-01)
              </span>

              {/* Platform Synchronized Live Badge */}
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                PLATFORM LIVE SYNC • 60 Hz
              </span>

              {/* Active Truck Telemetry Pill */}
              {shipmentDetails && (
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-200">
                  <Truck className="w-3 h-3 text-blue-600" />
                  {shipmentDetails.id} ({shipmentDetails.driver || 'Rajesh Kumar'})
                </span>
              )}
            </div>

            <p className={`text-[11px] mt-0.5 ${isWhite ? 'text-slate-500' : 'text-slate-400'}`}>
              Central Fulfillment Megahub • Mirroring Cryo-Silos, Sorter Complex & Logistics Telematics
            </p>
          </div>
        </div>

        {/* Top Controls: Theme Switcher (White/Dark), Wireframe, HUDs */}
        <div className="flex items-center gap-2 z-10 flex-wrap justify-center">
          {/* THEME TOGGLE BUTTON (WHITE BACKGROUND DEFAULT) */}
          <button
            onClick={() => setThemeMode(isWhite ? 'dark' : 'white')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all border flex items-center gap-1.5 cursor-pointer shadow-xs ${
              isWhite
                ? 'bg-white border-blue-300 text-blue-700 hover:bg-blue-50'
                : 'bg-slate-800 border-slate-700 text-amber-300 hover:text-white'
            }`}
            title="Toggle between White Background and Dark Cyber themes"
          >
            {isWhite ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{isWhite ? 'White Background' : 'Dark Cyber'}</span>
          </button>

          <button
            onClick={() => setShowHudOverlays(!showHudOverlays)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all border flex items-center gap-1.5 cursor-pointer ${
              showHudOverlays
                ? isWhite
                  ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold'
                  : 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                : isWhite
                ? 'bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-800'
                : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Hologram HUDs</span>
          </button>

          <button
            onClick={() => setShowWireframe(!showWireframe)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all border flex items-center gap-1.5 cursor-pointer ${
              showWireframe
                ? isWhite
                  ? 'bg-purple-50 border-purple-300 text-purple-700'
                  : 'bg-purple-500/20 border-purple-400 text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                : isWhite
                ? 'bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-800'
                : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>Wireframe Matrix</span>
          </button>

          <button
            onClick={() => setIsLiveStreaming(!isLiveStreaming)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all border flex items-center gap-1.5 cursor-pointer ${
              isWhite
                ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {isLiveStreaming ? (
              <Pause className="w-3.5 h-3.5 text-amber-500" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-500" />
            )}
            <span>{isLiveStreaming ? 'Live' : 'Paused'}</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. MAIN ISOMETRIC 3D DIGITAL TWIN VIEWPORT (WHITE / DARK) */}
      {/* ========================================================= */}
      <div
        className={`relative w-full h-[540px] sm:h-[620px] overflow-hidden flex items-center justify-center transition-colors ${
          isWhite ? 'bg-[#ffffff]' : 'bg-[#070919]'
        }`}
      >
        {/* Background Perspective Grid */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: isWhite
              ? `
                radial-gradient(circle at 50% 45%, rgba(6, 182, 212, 0.08) 0%, transparent 70%),
                linear-gradient(to right, rgba(148, 163, 184, 0.18) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(148, 163, 184, 0.18) 1px, transparent 1px)
              `
              : `
                radial-gradient(circle at 50% 45%, rgba(0, 240, 255, 0.15) 0%, transparent 70%),
                linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)
              `,
            backgroundSize: '100% 100%, 40px 40px, 40px 40px',
          }}
        ></div>

        {/* TITLE FROM REFERENCE IMAGE: "DIGITAL TWIN" */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 text-center pointer-events-none z-20">
          <h2
            className={`text-2xl sm:text-4xl font-black tracking-[0.25em] uppercase select-none ${
              isWhite
                ? 'bg-gradient-to-r from-blue-700 via-indigo-600 to-cyan-600 text-transparent bg-clip-text drop-shadow-xs'
                : 'bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-300 text-transparent bg-clip-text drop-shadow-[0_0_20px_rgba(236,72,153,0.5)]'
            }`}
          >
            DIGITAL TWIN
          </h2>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span
              className={`w-8 h-[1px] ${
                isWhite
                  ? 'bg-gradient-to-r from-transparent to-blue-500'
                  : 'bg-gradient-to-r from-transparent to-cyan-400'
              }`}
            ></span>
            <span
              className={`text-[10px] font-mono tracking-widest uppercase ${
                isWhite ? 'text-slate-500 font-bold' : 'text-cyan-300/80'
              }`}
            >
              AUTONOMOUS ISOMETRIC TWIN ENGINE
            </span>
            <span
              className={`w-8 h-[1px] ${
                isWhite
                  ? 'bg-gradient-to-l from-transparent to-blue-500'
                  : 'bg-gradient-to-l from-transparent to-cyan-400'
              }`}
            ></span>
          </div>
        </div>

        {/* REAL PLATFORM INCIDENT / DISRUPTION BANNER */}
        {isAlarm && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 shadow-xl flex items-center gap-3 animate-bounce">
            <AlertOctagon className="w-5 h-5 text-rose-600 animate-pulse flex-shrink-0" />
            <div className="text-left">
              <div className="text-xs font-bold font-mono">
                {activePlatformDisruption
                  ? `PLATFORM DISRUPTION: ${activePlatformDisruption.title} (${activePlatformDisruption.corridor || 'Pune Corridor'})`
                  : `SIMULATED ANOMALY: ${activeIncident.replace('_', ' ')} ACTIVE`}
              </div>
              <div className="text-[10px] text-rose-700">
                Central Megahub load perturbed. 1-click Autonomous AI Self-Healing ready.
              </div>
            </div>
            <button
              onClick={handleExecuteSelfHealing}
              disabled={isSelfHealing}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isSelfHealing ? 'Stabilizing...' : 'Self-Heal Now'}</span>
            </button>
          </div>
        )}

        {/* ===================================================== */}
        {/* FLOATING HOLOGRAPHIC HUD PANELS (MATCHING IMAGE)     */}
        {/* ===================================================== */}
        {showHudOverlays && (
          <>
            {/* HUD 1: UPPER-LEFT SCADA CODE STREAM HUD */}
            <div
              className={`absolute top-16 left-4 sm:left-8 z-20 w-48 sm:w-56 p-2.5 rounded-xl font-mono text-[9px] pointer-events-auto transition-transform hover:scale-105 ${
                isWhite
                  ? 'bg-white/95 border border-slate-200 shadow-xl text-slate-800'
                  : 'bg-slate-900/70 border border-cyan-500/30 backdrop-blur-md shadow-[0_0_20px_rgba(0,240,255,0.15)] text-slate-300'
              }`}
            >
              <div
                className={`flex items-center justify-between pb-1 mb-1.5 border-b ${
                  isWhite ? 'border-slate-100 text-blue-700' : 'border-cyan-500/20 text-cyan-400'
                }`}
              >
                <span className="flex items-center gap-1 font-bold">
                  <Terminal className="w-3 h-3" />
                  SCADA_STREAM.ASM
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isWhite ? 'bg-blue-600' : 'bg-cyan-400 animate-ping'
                  }`}
                ></span>
              </div>
              <div
                className={`space-y-0.5 overflow-hidden h-24 ${
                  isWhite ? 'text-slate-700' : 'text-slate-300'
                }`}
              >
                {codeLines.slice(0, 6).map((line, idx) => (
                  <div key={idx} className="truncate hover:text-blue-600 transition-colors">
                    <span className={isWhite ? 'text-blue-500 font-bold mr-1' : 'text-cyan-500/70 mr-1'}>
                      &gt;
                    </span>
                    {line}
                  </div>
                ))}
              </div>
              <div
                className={`mt-1 pt-1 border-t text-[8px] flex justify-between ${
                  isWhite ? 'border-slate-100 text-slate-500' : 'border-cyan-500/20 text-cyan-400/70'
                }`}
              >
                <span>PLC CYCLE: 4.2ms</span>
                <span>MERKLE: 0x39b1a</span>
              </div>
            </div>

            {/* HUD 2: LOWER-LEFT FREQUENCY / OSCILLATION WAVEFORM HUD */}
            <div
              className={`absolute top-52 sm:top-56 left-4 sm:left-8 z-20 w-48 sm:w-56 p-2.5 rounded-xl font-mono text-[9px] pointer-events-auto transition-transform hover:scale-105 ${
                isWhite
                  ? 'bg-white/95 border border-slate-200 shadow-xl text-slate-800'
                  : 'bg-slate-900/70 border border-cyan-500/30 backdrop-blur-md shadow-[0_0_20px_rgba(0,240,255,0.15)] text-slate-300'
              }`}
            >
              <div
                className={`flex items-center justify-between pb-1 mb-1 border-b ${
                  isWhite ? 'border-slate-100 text-blue-700' : 'border-cyan-500/20 text-cyan-400'
                }`}
              >
                <span className="flex items-center gap-1 font-bold">
                  <Activity className="w-3 h-3" />
                  HARMONIC SPECTRUM
                </span>
                <span
                  className={`text-[8px] font-bold ${
                    isAlarm ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  {isAlarm ? '58.42 Hz (ALERT)' : '60.02 Hz'}
                </span>
              </div>
              <svg className="w-full h-12 overflow-visible">
                <polyline
                  fill="none"
                  stroke={isAlarm ? '#f43f5e' : isWhite ? '#0284c7' : '#00f0ff'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={generateWavePoints()}
                  className="transition-colors duration-300"
                />
              </svg>
              <div
                className={`flex justify-between text-[8px] mt-1 ${
                  isWhite ? 'text-slate-500' : 'text-slate-400'
                }`}
              >
                <span>Vibration: {isAlarm ? '0.24G (Spike)' : '0.08G'}</span>
                <span>THD: &lt; 0.02%</span>
              </div>
            </div>

            {/* HUD 3: UPPER-RIGHT MULTI-BAR METRIC INDICATOR HUD */}
            <div
              className={`absolute top-16 right-4 sm:right-8 z-20 w-40 sm:w-48 p-2.5 rounded-xl font-mono text-[9px] pointer-events-auto transition-transform hover:scale-105 ${
                isWhite
                  ? 'bg-white/95 border border-slate-200 shadow-xl text-slate-800'
                  : 'bg-slate-900/70 border border-cyan-500/30 backdrop-blur-md shadow-[0_0_20px_rgba(0,240,255,0.15)] text-slate-300'
              }`}
            >
              <div
                className={`flex items-center justify-between pb-1 mb-1.5 border-b ${
                  isWhite ? 'border-slate-100 text-blue-700' : 'border-cyan-500/20 text-cyan-400'
                }`}
              >
                <span className="flex items-center gap-1 font-bold">
                  <Gauge className="w-3 h-3" />
                  PLANT TELEMETRY
                </span>
                <span className={isWhite ? 'text-blue-600 font-bold' : 'text-cyan-300'}>LIVE</span>
              </div>

              {/* 4 Vertical Bar Indicators */}
              <div className="flex items-end justify-between h-20 px-2 pt-2">
                {[
                  { label: 'LOAD', val: Math.round((powerKw / 6000) * 100), color: '#0284c7' },
                  { label: 'COOL', val: Math.round(coolingEfficiency), color: '#10b981' },
                  { label: 'PUMP', val: Math.round((coolantFlow / 6500) * 100), color: '#8b5cf6' },
                  { label: 'PRES', val: isAlarm ? 94 : 76, color: isAlarm ? '#f43f5e' : '#06b6d4' },
                ].map((bar, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <span className="text-[7px] text-slate-500 font-bold">{bar.val}%</span>
                    <div
                      className={`w-4 rounded-sm h-14 relative overflow-hidden border flex flex-col justify-end ${
                        isWhite ? 'bg-slate-100 border-slate-300' : 'bg-slate-800 border-slate-700'
                      }`}
                    >
                      <div
                        className="w-full rounded-xs transition-all duration-300"
                        style={{
                          height: `${bar.val}%`,
                          backgroundColor: bar.color,
                        }}
                      ></div>
                    </div>
                    <span
                      className={`text-[8px] font-bold ${
                        isWhite ? 'text-slate-700' : 'text-slate-300'
                      }`}
                    >
                      {bar.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* HUD 4: COOLING TOWER ADJACENT MICRO-BAR HUD */}
            <div
              className={`absolute top-44 right-16 sm:right-28 z-20 hidden md:flex items-end gap-1 p-2 rounded-lg font-mono text-[8px] pointer-events-none ${
                isWhite
                  ? 'bg-white/90 border border-slate-200 shadow-md'
                  : 'bg-slate-900/60 border border-cyan-500/20 backdrop-blur-xs'
              }`}
            >
              {[45, 68, 85, 60, 92].map((h, i) => (
                <div
                  key={i}
                  className="w-1.5 rounded-xs transition-all"
                  style={{
                    height: `${h * 0.28}px`,
                    backgroundColor: i === 4 ? '#10b981' : isWhite ? '#0284c7' : '#00f0ff',
                  }}
                ></div>
              ))}
              <span className="text-[7px] text-slate-500 ml-1">THR-01</span>
            </div>
          </>
        )}

        {/* ===================================================== */}
        {/* SVG ISOMETRIC CYBER-PHYSICAL PLANT MODEL             */}
        {/* ===================================================== */}
        <svg
          viewBox="0 0 1000 680"
          className="w-full h-full max-w-[940px] max-h-[640px] overflow-visible"
        >
          <defs>
            {/* Gradients for White Theme */}
            <linearGradient id="plinthTopWhiteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#f8fafc" />
            </linearGradient>

            <linearGradient id="towerWhiteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#f0f9ff" />
              <stop offset="70%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>

            <linearGradient id="beamWhiteGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="rgba(6, 182, 212, 0.75)" />
              <stop offset="35%" stopColor="rgba(56, 189, 248, 0.45)" />
              <stop offset="75%" stopColor="rgba(99, 102, 241, 0.2)" />
              <stop offset="100%" stopColor="rgba(168, 85, 247, 0.05)" />
            </linearGradient>

            <linearGradient id="stackWhiteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#f1f5f9" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>

            <linearGradient id="siloWhiteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#e2e8f0" />
            </linearGradient>

            {/* Gradients for Dark Theme */}
            <linearGradient id="plinthTopDarkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0e173a" />
              <stop offset="100%" stopColor="#060b1c" />
            </linearGradient>

            <linearGradient id="towerDarkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00f0ff" />
              <stop offset="40%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#03254c" />
            </linearGradient>

            <linearGradient id="beamDarkGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="rgba(0, 240, 255, 0.85)" />
              <stop offset="40%" stopColor="rgba(56, 189, 248, 0.4)" />
              <stop offset="80%" stopColor="rgba(168, 85, 247, 0.15)" />
              <stop offset="100%" stopColor="rgba(236, 72, 153, 0.0)" />
            </linearGradient>

            {/* Cyan Glow Filter */}
            <filter id="cyanGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Ambient Shadow Filter */}
            <filter id="ambientShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="24" stdDeviation="16" floodColor={isWhite ? 'rgba(15, 23, 42, 0.12)' : 'rgba(0, 0, 0, 0.6)'} />
            </filter>
          </defs>

          {/* ===================================================== */}
          {/* A. ISOMETRIC PLINTH DECK & FOUNDATION (MATCHING REF) */}
          {/* ===================================================== */}

          {/* Realistic Ambient Ground Shadow below Plinth */}
          <polygon
            points="240,510 500,670 760,510 500,350"
            fill={isWhite ? 'rgba(15, 23, 42, 0.08)' : 'rgba(0,0,0,0.5)'}
            filter="blur(14px)"
          />

          {/* Left Vertical Wall of Raised Deck */}
          <polygon
            points="250,470 500,610 500,660 250,520"
            fill={isWhite ? '#cbd5e1' : '#040b1e'}
            stroke={isWhite ? '#94a3b8' : '#00f0ff'}
            strokeWidth="1.5"
          />

          {/* Right Vertical Wall of Raised Deck */}
          <polygon
            points="500,610 750,470 750,520 500,660"
            fill={isWhite ? '#e2e8f0' : '#081230'}
            stroke={isWhite ? '#94a3b8' : '#00f0ff'}
            strokeWidth="1.5"
          />

          {/* Front Rim Lower Apron */}
          <polygon
            points="500,610 500,660 480,650 480,600"
            fill={isWhite ? '#94a3b8' : '#00f0ff'}
            opacity="0.25"
          />

          {/* Front Ventilation Grids on Left Plinth Wall */}
          <g>
            <polygon
              points="320,500 440,568 440,598 320,530"
              fill={isWhite ? '#0f172a' : '#020617'}
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="1.5"
            />
            {/* LED Matrix Dots inside Left Vent (Crisp Cyan on dark carbon) */}
            {[0, 1, 2, 3].map((row) => (
              <g key={row}>
                {[0, 1, 2, 3, 4, 5, 6].map((col) => (
                  <circle
                    key={col}
                    cx={335 + col * 14 + row * 4}
                    cy={515 + row * 6 + col * 7.5}
                    r="1.8"
                    fill={isAlarm ? '#f43f5e' : '#00f0ff'}
                  />
                ))}
              </g>
            ))}
          </g>

          {/* Front Ventilation Grids on Right Plinth Wall */}
          <g>
            <polygon
              points="520,598 640,530 640,500 520,568"
              fill={isWhite ? '#0f172a' : '#020617'}
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="1.5"
            />
            {/* LED Matrix Dots inside Right Vent */}
            {[0, 1, 2, 3].map((row) => (
              <g key={row}>
                {[0, 1, 2, 3, 4, 5, 6].map((col) => (
                  <circle
                    key={col}
                    cx={535 + col * 14 - row * 4}
                    cy={588 - col * 8 + row * 6}
                    r="1.8"
                    fill={isAlarm ? '#f43f5e' : '#00f0ff'}
                  />
                ))}
              </g>
            ))}
          </g>

          {/* TOP ISOMETRIC DECK (PRISTINE WHITE IN LIGHT MODE) */}
          <polygon
            points="250,470 500,330 750,470 500,610"
            fill={isWhite ? 'url(#plinthTopWhiteGrad)' : 'url(#plinthTopDarkGrad)'}
            stroke={isWhite ? '#0284c7' : '#00f0ff'}
            strokeWidth="2.5"
            filter="url(#ambientShadow)"
          />

          {/* Isometric Deck Grid Lines (Sharp electric cyan on white deck) */}
          <g
            stroke={isWhite ? '#0284c7' : '#00f0ff'}
            strokeWidth={showWireframe ? '1.8' : '1.2'}
            opacity={isWhite ? '0.45' : '0.6'}
          >
            {/* Axis 1 (Top-Left to Bottom-Right) */}
            <line x1="312.5" y1="435" x2="562.5" y2="575" />
            <line x1="375" y1="400" x2="625" y2="540" />
            <line x1="437.5" y1="365" x2="687.5" y2="505" />

            {/* Axis 2 (Top-Right to Bottom-Left) */}
            <line x1="687.5" y1="435" x2="437.5" y2="575" />
            <line x1="625" y1="400" x2="375" y2="540" />
            <line x1="562.5" y1="365" x2="312.5" y2="505" />
          </g>

          {/* ===================================================== */}
          {/* B. 3 INDUSTRIAL POWER / EXHAUST CHIMNEYS (LEFT)       */}
          {/* ===================================================== */}
          <g
            id="chimneysGroup"
            className="cursor-pointer group"
            onClick={() => setSelectedSubsystem('stacks')}
          >
            {[
              { x: 370, y: 410, r: 12, h: 105, label: 'Stack-1' },
              { x: 390, y: 390, r: 11, h: 125, label: 'Stack-2' },
              { x: 410, y: 370, r: 10, h: 145, label: 'Stack-3' },
            ].map((stack, idx) => (
              <g key={idx}>
                {/* Stack Shadow on Deck */}
                <ellipse
                  cx={stack.x}
                  cy={stack.y}
                  rx={stack.r + 2}
                  ry="4"
                  fill={isWhite ? 'rgba(15, 23, 42, 0.15)' : 'rgba(0,0,0,0.4)'}
                />

                {/* Stack Vertical Cylinder Body */}
                <path
                  d={`
                    M ${stack.x - stack.r} ${stack.y}
                    L ${stack.x - stack.r} ${stack.y - stack.h}
                    A ${stack.r} 5 0 0 1 ${stack.x + stack.r} ${stack.y - stack.h}
                    L ${stack.x + stack.r} ${stack.y}
                    A ${stack.r} 5 0 0 1 ${stack.x - stack.r} ${stack.y}
                  `}
                  fill={isWhite ? 'url(#stackWhiteGrad)' : '#072448'}
                  stroke={isWhite ? '#0284c7' : '#00f0ff'}
                  strokeWidth="1.5"
                />

                {/* Blue Warning Bands */}
                {[0.25, 0.45, 0.65, 0.85].map((pos, bIdx) => (
                  <path
                    key={bIdx}
                    d={`
                      M ${stack.x - stack.r} ${stack.y - stack.h * pos}
                      A ${stack.r} 5 0 0 0 ${stack.x + stack.r} ${stack.y - stack.h * pos}
                    `}
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="4"
                  />
                ))}

                {/* Chimney Rim Ellipse (Top) */}
                <ellipse
                  cx={stack.x}
                  cy={stack.y - stack.h}
                  rx={stack.r}
                  ry="5"
                  fill={isAlarm ? '#f43f5e' : '#00f0ff'}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />

                {/* Animated Rising Emission Rings */}
                {isLiveStreaming && (
                  <ellipse
                    cx={stack.x}
                    cy={stack.y - stack.h - 15 - idx * 5}
                    rx={stack.r + 4}
                    ry="4"
                    fill="none"
                    stroke={isWhite ? '#0284c7' : '#00f0ff'}
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                    opacity="0.6"
                    className="animate-ping"
                  />
                )}
              </g>
            ))}

            {/* Stack Base Substructure */}
            <polygon
              points="290,400 380,355 400,365 310,410"
              fill={isWhite ? '#e2e8f0' : '#0369a1'}
              stroke={isWhite ? '#0284c7' : '#38bdf8'}
              strokeWidth="1.5"
            />
          </g>

          {/* ===================================================== */}
          {/* C. HYPERBOLIC COOLING TOWER & REACTOR (CENTER-BACK)   */}
          {/* ===================================================== */}
          <g
            id="coolingTowerGroup"
            className="cursor-pointer group"
            onClick={() => setSelectedSubsystem('cooling')}
          >
            {/* VOLUMETRIC HOLOGRAPHIC LIGHT BEAM (VERTICAL PILLAR) */}
            {isHologramBeamActive && (
              <polygon
                points="470,230 530,230 570,40 430,40"
                fill={isWhite ? 'url(#beamWhiteGrad)' : 'url(#beamDarkGrad)'}
                opacity={isAlarm ? 0.9 : 0.8}
                filter="url(#cyanGlow)"
              />
            )}

            {/* Ascending Energy Pulses inside Beam */}
            {isHologramBeamActive && (
              <g stroke="#ffffff" strokeWidth="2" opacity="0.85">
                <ellipse
                  cx="500"
                  cy="180"
                  rx="36"
                  ry="8"
                  fill="none"
                  stroke={isWhite ? '#0284c7' : '#00f0ff'}
                  strokeDasharray="6 3"
                />
                <ellipse
                  cx="500"
                  cy="120"
                  rx="46"
                  ry="10"
                  fill="none"
                  stroke={isWhite ? '#2563eb' : '#38bdf8'}
                  strokeDasharray="6 3"
                />
                <ellipse
                  cx="500"
                  cy="70"
                  rx="58"
                  ry="12"
                  fill="none"
                  stroke={isWhite ? '#7c3aed' : '#c084fc'}
                  strokeDasharray="6 3"
                />
              </g>
            )}

            {/* Hyperbolic Cooling Tower Outer Body */}
            <path
              d="
                M 460 370
                C 475 300, 475 270, 470 230
                L 530 230
                C 525 270, 525 300, 540 370
                Z
              "
              fill={isAlarm ? '#be123c' : isWhite ? 'url(#towerWhiteGrad)' : 'url(#towerDarkGrad)'}
              stroke={isAlarm ? '#f43f5e' : isWhite ? '#0284c7' : '#38bdf8'}
              strokeWidth="2.5"
              className="transition-colors duration-500"
            />

            {/* Top Luminous Mouth Ellipse */}
            <ellipse
              cx="500"
              cy="230"
              rx="30"
              ry="9"
              fill={isAlarm ? '#fda4af' : '#00f0ff'}
              stroke="#ffffff"
              strokeWidth="2"
            />

            {/* Bottom Support Collar */}
            <ellipse
              cx="500"
              cy="370"
              rx="40"
              ry="12"
              fill={isWhite ? '#e2e8f0' : '#0369a1'}
              stroke={isWhite ? '#0284c7' : '#38bdf8'}
              strokeWidth="2"
            />
          </g>

          {/* ===================================================== */}
          {/* D. MULTI-TIER PROCESSING & SORTING COMPLEX (RIGHT)    */}
          {/* ===================================================== */}
          <g
            id="processingComplexGroup"
            className="cursor-pointer group"
            onClick={() => setSelectedSubsystem('complex')}
          >
            {/* Complex Rooftop Face */}
            <polygon
              points="530,390 640,330 730,380 620,440"
              fill={isWhite ? '#f8fafc' : '#071633'}
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="2"
            />

            {/* Complex Left Vertical Wall */}
            <polygon
              points="530,390 620,440 620,490 530,440"
              fill={isWhite ? '#e2e8f0' : '#051026'}
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="2"
            />

            {/* Complex Right Vertical Wall with Window Matrix */}
            <polygon
              points="620,440 730,380 730,430 620,490"
              fill={isWhite ? '#f1f5f9' : '#0a1c42'}
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="2"
            />

            {/* Illuminated Sorting Bay Windows on Right Wall */}
            {[0, 1, 2].map((row) => (
              <g key={row}>
                {[0, 1, 2, 3, 4, 5, 6].map((col) => (
                  <circle
                    key={col}
                    cx={635 + col * 13}
                    cy={448 - col * 6.5 + row * 11}
                    r="2.2"
                    fill={isAlarm ? '#f43f5e' : '#00f0ff'}
                  />
                ))}
              </g>
            ))}

            {/* Rooftop Telecommunications Antenna */}
            <line
              x1="620"
              y1="380"
              x2="620"
              y2="330"
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="2.5"
            />
            <circle
              cx="620"
              cy="330"
              r="4"
              fill={isAlarm ? '#f43f5e' : '#00f0ff'}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          </g>

          {/* ===================================================== */}
          {/* E. TRIPLE CYLINDRICAL STORAGE SILOS (FRONT-CENTER)    */}
          {/* ===================================================== */}
          <g
            id="storageSilosGroup"
            className="cursor-pointer group"
            onClick={() => setSelectedSubsystem('silos')}
          >
            {[
              {
                x: 440,
                y: 470,
                r: 12,
                h: 28,
                color: '#06b6d4',
                label: `Silo-1: Liquid N2 (${shipmentDetails?.temperature || '-18°C'})`,
              },
              {
                x: 465,
                y: 456,
                r: 12,
                h: 30,
                color: '#10b981',
                label: 'Silo-2: Thermal Glycol',
              },
              {
                x: 490,
                y: 442,
                r: 12,
                h: 26,
                color: '#8b5cf6',
                label: 'Silo-3: Bio-Fuel Reserve',
              },
            ].map((silo, idx) => (
              <g key={idx}>
                {/* Silo Cylinder */}
                <path
                  d={`
                    M ${silo.x - silo.r} ${silo.y}
                    L ${silo.x - silo.r} ${silo.y - silo.h}
                    A ${silo.r} 5 0 0 1 ${silo.x + silo.r} ${silo.y - silo.h}
                    L ${silo.x + silo.r} ${silo.y}
                    A ${silo.r} 5 0 0 1 ${silo.x - silo.r} ${silo.y}
                  `}
                  fill={isWhite ? 'url(#siloWhiteGrad)' : '#071830'}
                  stroke={isWhite ? '#0284c7' : '#38bdf8'}
                  strokeWidth="1.5"
                />

                {/* Translucent Colored Fluid Level */}
                <ellipse
                  cx={silo.x}
                  cy={silo.y - silo.h + 6}
                  rx={silo.r - 2}
                  ry="3.5"
                  fill={silo.color}
                  opacity="0.8"
                />

                {/* Dome Top Cap */}
                <ellipse
                  cx={silo.x}
                  cy={silo.y - silo.h}
                  rx={silo.r}
                  ry="5"
                  fill={isWhite ? '#ffffff' : '#0e3a66'}
                  stroke={isWhite ? '#0284c7' : '#38bdf8'}
                  strokeWidth="1.5"
                />
              </g>
            ))}

            {/* Transfer Pipe linking Silos to Main Plant */}
            <path
              d="M 440 450 L 400 430 L 400 380"
              fill="none"
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="2.5"
              strokeDasharray="4 2"
            />
          </g>

          {/* ===================================================== */}
          {/* F. PLINTH TOUCH CONSOLES (FRONT RIGHT OF PLATFORM)    */}
          {/* ===================================================== */}
          <g
            id="plinthConsolesGroup"
            className="cursor-pointer group"
            onClick={() => setSelectedSubsystem('consoles')}
          >
            {/* Left Angled Touch Display */}
            <polygon
              points="650,530 680,515 680,545 650,560"
              fill="#0f172a"
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="2"
            />
            <line x1="655" y1="535" x2="675" y2="525" stroke="#00f0ff" strokeWidth="1.5" />
            <line x1="655" y1="542" x2="675" y2="532" stroke="#00f0ff" strokeWidth="1.5" />

            {/* Right Angled Touch Display */}
            <polygon
              points="690,510 720,495 720,525 690,540"
              fill="#0f172a"
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="2"
            />
            <line x1="695" y1="515" x2="715" y2="505" stroke="#38bdf8" strokeWidth="1.5" />
            <line x1="695" y1="522" x2="715" y2="512" stroke="#38bdf8" strokeWidth="1.5" />
          </g>

          {/* ===================================================== */}
          {/* G. EDGE TRANSMISSION CONDUITS & JUNCTION TERMINAL     */}
          {/* ===================================================== */}
          <g
            id="edgeTerminalGroup"
            className="cursor-pointer group"
            onClick={() => setSelectedSubsystem('edge')}
          >
            {/* 3 Edge Conduit Lines */}
            <line
              x1="660"
              y1="565"
              x2="740"
              y2="605"
              stroke={isWhite ? '#0284c7' : '#ffffff'}
              strokeWidth="2.5"
              strokeDasharray="5 3"
            />
            <line
              x1="670"
              y1="570"
              x2="750"
              y2="610"
              stroke={isWhite ? '#0284c7' : '#ffffff'}
              strokeWidth="2.5"
              strokeDasharray="5 3"
            />
            <line
              x1="680"
              y1="575"
              x2="760"
              y2="615"
              stroke={isWhite ? '#0284c7' : '#ffffff'}
              strokeWidth="2.5"
              strokeDasharray="5 3"
            />

            {/* Edge Computing Junction Cube */}
            <polygon
              points="750,595 780,580 810,595 780,610"
              fill={isWhite ? '#ffffff' : '#f8fafc'}
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="2"
            />
            <polygon
              points="750,595 780,610 780,635 750,620"
              fill={isWhite ? '#cbd5e1' : '#cbd5e1'}
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="2"
            />
            <polygon
              points="780,610 810,595 810,620 780,635"
              fill={isWhite ? '#e2e8f0' : '#e2e8f0'}
              stroke={isWhite ? '#0284c7' : '#00f0ff'}
              strokeWidth="2"
            />
            <circle
              cx="780"
              cy="595"
              r="3"
              fill={isAlarm ? '#f43f5e' : '#00f0ff'}
            />
          </g>

          {/* ===================================================== */}
          {/* H. 4 INTERACTIVE FIELD SPECIALIST ENGINEERS           */}
          {/* ===================================================== */}

          {/* 1. LEFT ENGINEER: Dr. Aarav Mehta (Diagnostic Tablet) */}
          <g
            id="engineerAarav"
            className="cursor-pointer group"
            onClick={() => setSelectedSubsystem('eng-01')}
          >
            <ellipse
              cx="180"
              cy="470"
              rx="18"
              ry="6"
              fill={isWhite ? 'rgba(15, 23, 42, 0.15)' : 'rgba(0,0,0,0.5)'}
              filter="blur(3px)"
            />
            <circle cx="180" cy="380" r="9" fill="#fbcfe8" />
            <path d="M 172 376 Q 180 368 188 376 Z" fill="#334155" />
            <polygon
              points="172,390 188,390 193,435 167,435"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="1.5"
            />
            <line x1="175" y1="435" x2="173" y2="465" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <line x1="185" y1="435" x2="187" y2="465" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <polygon points="190,405 205,398 210,418 195,425" fill="#0f172a" stroke="#00f0ff" strokeWidth="1.5" />

            <g className="opacity-0 group-hover:opacity-100 transition-opacity">
              <rect x="120" y="340" width="120" height="20" rx="6" fill="#0f172a" stroke="#0284c7" strokeWidth="1" />
              <text x="180" y="354" fill="#38bdf8" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                DR. AARAV (ARCHITECT)
              </text>
            </g>
          </g>

          {/* 2. RIGHT ENGINEER: Ananya Sen (SCADA Clipboard) */}
          <g
            id="engineerAnanya"
            className="cursor-pointer group"
            onClick={() => setSelectedSubsystem('eng-02')}
          >
            <ellipse
              cx="810"
              cy="445"
              rx="18"
              ry="6"
              fill={isWhite ? 'rgba(15, 23, 42, 0.15)' : 'rgba(0,0,0,0.5)'}
              filter="blur(3px)"
            />
            <circle cx="810" cy="355" r="9" fill="#fde047" />
            <path d="M 802 350 Q 810 342 818 350 Z" fill="#334155" />
            <polygon
              points="802,365 818,365 823,410 797,410"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="1.5"
            />
            <line x1="805" y1="410" x2="803" y2="440" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <line x1="815" y1="410" x2="817" y2="440" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <polygon points="785,380 798,375 802,395 789,400" fill="#ffffff" stroke="#0284c7" strokeWidth="1.5" />

            <g className="opacity-0 group-hover:opacity-100 transition-opacity">
              <rect x="750" y="315" width="120" height="20" rx="6" fill="#0f172a" stroke="#0284c7" strokeWidth="1" />
              <text x="810" y="329" fill="#38bdf8" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                ANANYA SEN (QA LEAD)
              </text>
            </g>
          </g>

          {/* 3. FRONT-RIGHT ENGINEER: Vikram Singhania (Touch Console Operator) */}
          <g
            id="engineerVikram"
            className="cursor-pointer group"
            onClick={() => setSelectedSubsystem('eng-03')}
          >
            <ellipse
              cx="740"
              cy="560"
              rx="18"
              ry="6"
              fill={isWhite ? 'rgba(15, 23, 42, 0.15)' : 'rgba(0,0,0,0.5)'}
              filter="blur(3px)"
            />
            <circle cx="740" cy="470" r="9" fill="#fed7aa" />
            <path d="M 732 465 Q 740 458 748 465 Z" fill="#334155" />
            <polygon
              points="732,480 748,480 753,525 727,525"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="1.5"
            />
            <line x1="735" y1="525" x2="733" y2="555" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <line x1="745" y1="525" x2="747" y2="555" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <line x1="730" y1="495" x2="705" y2="515" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />

            <g className="opacity-0 group-hover:opacity-100 transition-opacity">
              <rect x="680" y="430" width="120" height="20" rx="6" fill="#0f172a" stroke="#0284c7" strokeWidth="1" />
              <text x="740" y="444" fill="#38bdf8" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                VIKRAM (OPERATOR)
              </text>
            </g>
          </g>

          {/* 4. FRONT-LEFT ENGINEER: Praveen Kumar (Edge Terminal Specialist) */}
          <g
            id="engineerPraveen"
            className="cursor-pointer group"
            onClick={() => setSelectedSubsystem('eng-04')}
          >
            <ellipse
              cx="320"
              cy="640"
              rx="18"
              ry="6"
              fill={isWhite ? 'rgba(15, 23, 42, 0.15)' : 'rgba(0,0,0,0.5)'}
              filter="blur(3px)"
            />
            <circle cx="320" cy="550" r="9" fill="#fcd34d" />
            <path d="M 312 545 Q 320 538 328 545 Z" fill="#0f172a" />
            <polygon
              points="312,560 328,560 333,605 307,605"
              fill="#ffffff"
              stroke="#0284c7"
              strokeWidth="2"
            />
            <line x1="315" y1="605" x2="313" y2="635" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <line x1="325" y1="605" x2="327" y2="635" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <rect x="330" y="580" width="8" height="12" rx="2" fill="#0f172a" stroke="#00f0ff" strokeWidth="1" />

            <g className="opacity-0 group-hover:opacity-100 transition-opacity">
              <rect x="250" y="510" width="140" height="20" rx="6" fill="#0f172a" stroke="#0284c7" strokeWidth="1" />
              <text x="320" y="524" fill="#38bdf8" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                PRAVEEN (FIELD LEAD)
              </text>
            </g>
          </g>
        </svg>

        {/* BOTTOM METRIC PILL DISPLAYED OVER VIEWPORT */}
        <div
          className={`absolute bottom-3 left-4 sm:left-6 z-20 px-3 py-1.5 rounded-xl border text-[11px] font-mono flex items-center gap-3 shadow-md ${
            isWhite
              ? 'bg-white/95 border-slate-200 text-slate-700'
              : 'bg-slate-900/80 border-cyan-500/20 text-slate-300'
          }`}
        >
          <span>
            Core Reactor: <strong className={isWhite ? 'text-blue-700' : 'text-cyan-400'}>{coreTemp}°C</strong>
          </span>
          <span className="text-slate-300">|</span>
          <span>
            Coolant Pump: <strong className={isWhite ? 'text-emerald-700' : 'text-emerald-400'}>{coolantFlow} L/min</strong>
          </span>
          <span className="text-slate-300">|</span>
          <span>
            Thermal Efficiency: <strong className={isWhite ? 'text-purple-700' : 'text-purple-400'}>{coolingEfficiency}%</strong>
          </span>
        </div>

        {/* CLICK-TO-INSPECT HINT */}
        <div
          className={`absolute bottom-3 right-4 sm:right-6 z-20 text-[10px] font-mono ${
            isWhite ? 'text-slate-500 font-semibold' : 'text-cyan-300/60'
          }`}
        >
          Click any facility structure or engineer to inspect live telemetry
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. INTERACTIVE CONTROL PANEL & INCIDENT SIMULATOR         */}
      {/* ========================================================= */}
      <div
        className={`p-5 border-t space-y-4 transition-colors ${
          isWhite ? 'bg-slate-50 border-slate-200' : 'bg-gradient-to-b from-[#070919] to-[#0c1024] border-slate-800'
        }`}
      >
        {/* Archetype Buttons & Quick Actuators */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 pb-3 border-b ${
            isWhite ? 'border-slate-200' : 'border-slate-800'
          }`}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs font-mono font-bold flex items-center gap-1 ${
                isWhite ? 'text-slate-700' : 'text-slate-400'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-blue-600" />
              ARCHETYPE:
            </span>
            {[
              { id: 'OPTIMAL', label: '🟢 Optimal Baseline (60Hz)' },
              { id: 'SURGE', label: '🟡 Surge Load (95%)' },
              { id: 'MONSOON', label: '🔴 Monsoon Hazard Bypass' },
              { id: 'AUDIT', label: '🟣 Merkle Audit' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => handleModeChange(m.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                  operationalMode === m.id
                    ? isWhite
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                    : isWhite
                    ? 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Incident Simulation Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs font-mono font-bold ${
                isWhite ? 'text-slate-700' : 'text-slate-400'
              }`}
            >
              SIMULATE:
            </span>
            <button
              onClick={() => handleSimulateIncident('THERMAL_SPIKE')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              🔥 Thermal Spike (+45°C)
            </button>
            <button
              onClick={() => handleSimulateIncident('PRESSURE_SURGE')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
            >
              💨 Silo Pressure Surge
            </button>
            <button
              onClick={() => handleSimulateIncident('FIBER_JITTER')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition-colors cursor-pointer"
            >
              ⚡ 100G Fiber Jitter
            </button>
          </div>
        </div>

        {/* Real-time Sliders Row (White Card Layout) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
          {/* Slider 1: Core Power Throttle */}
          <div
            className={`p-3 rounded-xl border space-y-2 ${
              isWhite ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/60 border-slate-800'
            }`}
          >
            <div className="flex justify-between items-center">
              <span className={isWhite ? 'text-slate-600 font-semibold' : 'text-slate-400'}>
                Core Power Throttle
              </span>
              <span className={`font-bold ${isWhite ? 'text-blue-600' : 'text-cyan-400'}`}>
                {powerKw} kW
              </span>
            </div>
            <input
              type="range"
              min="2000"
              max="6000"
              step="50"
              value={powerKw}
              onChange={(e) => {
                const val = Number(e.target.value);
                setPowerKw(val);
                setCoreTemp(parseFloat((300 + (val / 6000) * 55).toFixed(1)));
              }}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>2,000 kW (Eco)</span>
              <span>6,000 kW (Max)</span>
            </div>
          </div>

          {/* Slider 2: Coolant Pump Flow */}
          <div
            className={`p-3 rounded-xl border space-y-2 ${
              isWhite ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/60 border-slate-800'
            }`}
          >
            <div className="flex justify-between items-center">
              <span className={isWhite ? 'text-slate-600 font-semibold' : 'text-slate-400'}>
                Coolant Pump RPM
              </span>
              <span className={`font-bold ${isWhite ? 'text-emerald-600' : 'text-emerald-400'}`}>
                {coolantFlow} L/min
              </span>
            </div>
            <input
              type="range"
              min="2500"
              max="6500"
              step="50"
              value={coolantFlow}
              onChange={(e) => {
                const val = Number(e.target.value);
                setCoolantFlow(val);
                setCoolingEfficiency(parseFloat((95 + (val / 6500) * 4.5).toFixed(1)));
              }}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>2,500 L/min</span>
              <span>6,500 L/min</span>
            </div>
          </div>

          {/* Card 3: Emission Scrub Rate */}
          <div
            className={`p-3 rounded-xl border space-y-1 ${
              isWhite ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/60 border-slate-800'
            }`}
          >
            <span className={isWhite ? 'text-slate-600 font-semibold block' : 'text-slate-400 block'}>
              Stack Clean Air Draft
            </span>
            <div className="text-lg font-bold font-mono flex items-center justify-between">
              <span className={isWhite ? 'text-slate-900' : 'text-white'}>18.4 m/s</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                99.94% Clean
              </span>
            </div>
            <p className="text-[10px] text-slate-500">Particulate Sensor: 1.2 ppm (Safe)</p>
          </div>

          {/* Card 4: Cryptographic Merkle Root */}
          <div
            className={`p-3 rounded-xl border space-y-1 ${
              isWhite ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/60 border-slate-800'
            }`}
          >
            <span className={isWhite ? 'text-slate-600 font-semibold block' : 'text-slate-400 block'}>
              Distributed SCADA Ledger
            </span>
            <div
              className={`text-xs font-bold font-mono truncate ${
                isWhite ? 'text-blue-700' : 'text-cyan-300'
              }`}
            >
              0x8f4a19c...39b1a
            </div>
            <p className="text-[10px] text-slate-500">Immutably Sealed • 100 Gbps Edge Bus</p>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. MODAL INSPECTION DRAWER (CLICK-TO-INSPECT)             */}
      {/* ========================================================= */}
      {selectedSubsystem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-xl rounded-2xl border p-6 space-y-4 shadow-2xl animate-in zoom-in-95 duration-200 ${
              isWhite ? 'bg-white text-slate-900 border-slate-200' : 'bg-slate-950 text-white border-cyan-500/30'
            }`}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between pb-3 border-b ${
                isWhite ? 'border-slate-100' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    isWhite ? 'bg-blue-50 text-blue-600' : 'bg-cyan-500/20 text-cyan-400'
                  }`}
                >
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">
                    {selectedSubsystem === 'cooling' && plantData.subsystems.coolingTower.name}
                    {selectedSubsystem === 'stacks' && plantData.subsystems.emissionStacks.name}
                    {selectedSubsystem === 'complex' && plantData.subsystems.processingComplex.name}
                    {selectedSubsystem === 'silos' && plantData.subsystems.storageSilos.name}
                    {selectedSubsystem === 'consoles' && plantData.subsystems.plinthConsoles.name}
                    {selectedSubsystem === 'edge' && plantData.subsystems.edgeTerminal.name}
                    {selectedSubsystem === 'eng-01' && `${plantData.engineers[0].name} • ${plantData.engineers[0].role}`}
                    {selectedSubsystem === 'eng-02' && `${plantData.engineers[1].name} • ${plantData.engineers[1].role}`}
                    {selectedSubsystem === 'eng-03' && `${plantData.engineers[2].name} • ${plantData.engineers[2].role}`}
                    {selectedSubsystem === 'eng-04' && `${plantData.engineers[3].name} • ${plantData.engineers[3].role}`}
                  </h3>
                  <span
                    className={`text-[11px] font-mono ${
                      isWhite ? 'text-blue-600' : 'text-cyan-400'
                    }`}
                  >
                    AUTHORITATIVE TELEMETRY INSPECTION DOSSIER
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedSubsystem(null)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isWhite ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Subsystem Details Body */}
            {selectedSubsystem === 'cooling' && (
              <div className="space-y-3 font-mono">
                <p className={`text-xs font-sans ${isWhite ? 'text-slate-600' : 'text-slate-300'}`}>
                  {plantData.subsystems.coolingTower.description}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className={`p-3 rounded-xl border ${isWhite ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                    <span className="text-slate-400 block text-[10px]">Core Temperature</span>
                    <span className={`text-lg font-bold ${isWhite ? 'text-blue-700' : 'text-cyan-400'}`}>
                      {coreTemp}°C
                    </span>
                    <span className="text-[10px] text-slate-500 block">Setpoint: 335.0°C</span>
                  </div>
                  <div className={`p-3 rounded-xl border ${isWhite ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                    <span className="text-slate-400 block text-[10px]">Coolant Flow Rate</span>
                    <span className={`text-lg font-bold ${isWhite ? 'text-emerald-700' : 'text-emerald-400'}`}>
                      {coolantFlow} L/min
                    </span>
                    <span className="text-[10px] text-slate-500 block">Circulation Pump: 2950 RPM</span>
                  </div>
                  <div className={`p-3 rounded-xl border ${isWhite ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                    <span className="text-slate-400 block text-[10px]">Steam Enthalpy</span>
                    <span className={`text-lg font-bold ${isWhite ? 'text-purple-700' : 'text-purple-400'}`}>
                      2,780 kJ/kg
                    </span>
                  </div>
                  <div className={`p-3 rounded-xl border ${isWhite ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                    <span className="text-slate-400 block text-[10px]">Lidar Optical Beam</span>
                    <span className={`text-lg font-bold ${isWhite ? 'text-blue-600' : 'text-blue-400'}`}>
                      450nm Uplink Locked
                    </span>
                  </div>
                </div>
              </div>
            )}

            {selectedSubsystem === 'silos' && (
              <div className="space-y-3 font-mono">
                <p className={`text-xs font-sans ${isWhite ? 'text-slate-600' : 'text-slate-300'}`}>
                  {plantData.subsystems.storageSilos.description}
                </p>
                <div className="space-y-2">
                  {plantData.subsystems.storageSilos.silos.map((silo, idx) => (
                    <div
                      key={silo.id}
                      className={`p-3 rounded-xl border flex items-center justify-between ${
                        isWhite ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div>
                        <div className={`font-bold text-xs ${isWhite ? 'text-slate-800' : 'text-white'}`}>
                          {idx === 0
                            ? `Silo Alpha: Liquid N2 Cryo (${shipmentDetails?.cargo || 'Medical Vaccines'} buffer)`
                            : silo.name}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Pressure: {silo.pressureBar} Bar • Temp: {idx === 0 ? shipmentDetails?.temperature || '-18.2°C' : `${silo.tempC}°C`}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-sm" style={{ color: silo.color }}>
                          {silo.levelPct}%
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {silo.currentL.toLocaleString()} / {silo.capacityL.toLocaleString()} L
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedSubsystem === 'edge' && (
              <div className="space-y-3 font-mono">
                <p className={`text-xs font-sans ${isWhite ? 'text-slate-600' : 'text-slate-300'}`}>
                  {plantData.subsystems.edgeTerminal.description}
                </p>
                <div className={`p-3 rounded-xl border space-y-1.5 ${isWhite ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>LIVE FLEET EDGE TELEMETRY UPLINK</span>
                    <span className="text-emerald-600">CONNECTED (100 Gbps)</span>
                  </div>
                  <div className="text-[11px] text-slate-600 space-y-1 font-sans">
                    <div>
                      • Active Transport Beacon:{' '}
                      <strong className="text-blue-700">{shipmentDetails?.id || 'TRK-4587'}</strong> (
                      {shipmentDetails?.vehicle || 'Volvo FH16 Globetrotter'})
                    </div>
                    <div>
                      • Driver: <strong>{shipmentDetails?.driver || 'Rajesh Kumar'}</strong> • Carrier:{' '}
                      <strong>{shipmentDetails?.carrier || 'FastLogix Express'}</strong>
                    </div>
                    <div>
                      • Telemetry Stream: Speed {shipmentDetails?.speed || '68 km/h'} • Temp{' '}
                      {shipmentDetails?.temperature || '-18.2°C'} • Fuel {shipmentDetails?.fuel || '76%'}
                    </div>
                    <div>
                      • Destination Client: <strong>{customerProfile?.name || 'Praveen'}</strong> (
                      {customerProfile?.city || 'Pune'})
                    </div>
                  </div>
                </div>
              </div>
            )}

            {typeof selectedSubsystem === 'string' && selectedSubsystem.startsWith('eng') && (
              <div className="space-y-3">
                {(() => {
                  const eng =
                    plantData.engineers.find(
                      (e) => e.id.toLowerCase() === (selectedSubsystem ? selectedSubsystem.replace('-', '') : '')
                    ) || plantData.engineers[0];

                  const isEngPraveen = eng.id === 'ENG-04';

                  return (
                    <div className="space-y-3 font-mono">
                      <div
                        className={`flex items-center gap-3 p-3 rounded-xl border ${
                          isWhite ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'
                        }`}
                      >
                        <img
                          src={eng.avatar}
                          alt={eng.name}
                          className="w-12 h-12 rounded-full object-cover border-2 border-blue-500 shadow-sm"
                        />
                        <div>
                          <div className={`font-bold text-sm ${isWhite ? 'text-slate-900' : 'text-white'}`}>
                            {eng.name}
                          </div>
                          <div className={`text-[11px] ${isWhite ? 'text-blue-600 font-semibold' : 'text-cyan-400'}`}>
                            {eng.specialty}
                          </div>
                          <div className="text-[10px] text-slate-500">{eng.apparel}</div>
                        </div>
                      </div>
                      <div
                        className={`p-3 rounded-xl border space-y-1 ${
                          isWhite ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'
                        }`}
                      >
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                          Live Task & Telemetry Tablet
                        </span>
                        <div className={`text-xs font-sans ${isWhite ? 'text-slate-700' : 'text-slate-200'}`}>
                          {isEngPraveen
                            ? `Field Telemetry Lead verifying low-latency edge packet integrity for ${customerProfile?.name || 'Praveen'}'s P1 Urgent shipments across the Maharashtra corridor.`
                            : eng.action}
                        </div>
                        <div className="text-[11px] text-emerald-600 font-mono mt-1 font-bold">
                          {isEngPraveen
                            ? `GPS_FIX [${shipmentDetails?.location?.[0] || '18.52'}, ${shipmentDetails?.location?.[1] || '73.85'}] • SLA: ${customerProfile?.preferredSLA || 'P1 Urgent'} • Hash: 0x39b1a`
                            : eng.telemetrySnippet}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Footer */}
            <div
              className={`flex items-center justify-between pt-3 border-t ${
                isWhite ? 'border-slate-100' : 'border-slate-800'
              }`}
            >
              <span className="text-[10px] text-slate-500 font-mono">
                Cryptographically Sealed • ISO-28000 Digital Twin Standard
              </span>
              <button
                onClick={() => setSelectedSubsystem(null)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
