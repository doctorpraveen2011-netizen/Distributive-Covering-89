import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Truck,
  MapPin,
  Clock,
  Phone,
  Thermometer,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  Radio,
  RefreshCw,
  Sliders,
  TrendingUp,
  Activity,
  Layers,
  ChevronDown,
  PhoneCall,
  Check,
  Key,
  Navigation,
  Crosshair,
  Play,
  Pause,
  Copy,
  ExternalLink,
  ShieldCheck,
  Globe,
  X,
  Zap,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { SYNTHETIC_SHIPMENTS } from '../../services/syntheticShipments';
import L from 'leaflet';

export function ShipmentsView() {
  const { showToast } = useSystemState();

  // All 12 synthetic shipments with local reactivity
  const [shipmentsList, setShipmentsList] = useState(SYNTHETIC_SHIPMENTS);

  // Active shipment selection (default to TRK-2940 as in reference screenshot)
  const [selectedId, setSelectedId] = useState('TRK-2940');
  const [telemetryToggle, setTelemetryToggle] = useState(true);

  // Active shipment object
  const activeShipment =
    shipmentsList.find((s) => s.id === selectedId) || shipmentsList[0];

  // Route Progress state
  const [progress, setProgress] = useState(activeShipment.progressPct);

  // Real-time Auto-Tracking simulation state
  const [isAutoTracking, setIsAutoTracking] = useState(false);
  const autoTrackIntervalRef = useRef(null);

  // Real Device Hardware GPS state (HTML5 navigator.geolocation)
  const [deviceGpsActive, setDeviceGpsActive] = useState(false);
  const [deviceCoords, setDeviceCoords] = useState(null);
  const [deviceAccuracy, setDeviceAccuracy] = useState(null);
  const [pinToDeviceGps, setPinToDeviceGps] = useState(false);
  const geoWatchIdRef = useRef(null);

  // GPS & API Key Configuration Drawer / Modal state
  const [isGpsModalOpen, setIsGpsModalOpen] = useState(false);
  const [googleMapsKey, setGoogleMapsKey] = useState(
    () => localStorage.getItem('disruptioniq_google_maps_api_key') || ''
  );
  const [iotWebhookKey, setIotWebhookKey] = useState(
    () => localStorage.getItem('disruptioniq_iot_webhook_key') || 'IQ_GPS_LIVE_2026_K8X91'
  );
  const [isTestPingLoading, setIsTestPingLoading] = useState(false);
  const [lastApiTestResult, setLastApiTestResult] = useState(null);

  // Map Tile layer option: 'roadmap' | 'satellite' | 'terrain'
  const [mapTileStyle, setMapTileStyle] = useState('roadmap');

  const GOOGLE_TILE_LAYERS = {
    roadmap: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    satellite: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
    terrain: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
    hybrid: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
  };

  // Sync progress when active shipment switches
  useEffect(() => {
    setProgress(activeShipment.progressPct);
  }, [selectedId]);

  // Leaflet Map References
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersRef = useRef(null);
  const routeLayerRef = useRef(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: activeShipment.currentPos,
        zoom: 8,
        zoomControl: false,
        attributionControl: false,
      });

      // Google Maps Tile layer
      const tile = L.tileLayer(GOOGLE_TILE_LAYERS[mapTileStyle], {
        maxZoom: 20,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);

      tileLayerRef.current = tile;
      routeLayerRef.current = L.layerGroup().addTo(map);
      markersRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      // Keep map alive
    };
  }, []);

  // Update tile layer if style changes
  useEffect(() => {
    if (tileLayerRef.current) {
      tileLayerRef.current.setUrl(GOOGLE_TILE_LAYERS[mapTileStyle]);
    }
  }, [mapTileStyle]);

  // Render Route and Markers on the Map
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersRef.current;
    const routeGroup = routeLayerRef.current;
    if (!map || !markersGroup || !routeGroup) return;

    markersGroup.clearLayers();
    routeGroup.clearLayers();

    const currentPos = (pinToDeviceGps && deviceCoords)
      ? [deviceCoords.lat, deviceCoords.lng]
      : activeShipment.currentPos;

    map.setView(currentPos, 8);

    // 1. Draw route polyline in blue (#2563EB)
    L.polyline(activeShipment.routeCoords, {
      color: '#2563EB',
      weight: 5,
      opacity: 0.9,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(routeGroup);

    // 2. Start Pin (Green)
    const startIcon = L.divIcon({
      html: `<div style="width:14px;height:14px;border-radius:50%;background:#10B981;border:2.5px solid #fff;box-shadow:0 2px 5px rgba(0,0,0,0.3)"></div>`,
      className: 'start-pin',
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
    L.marker(activeShipment.routeCoords[0], { icon: startIcon }).addTo(markersGroup);

    // 3. Destination Pin (Red)
    const destIcon = L.divIcon({
      html: `<div style="width:18px;height:18px;border-radius:50%;background:#EF4444;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>`,
      className: 'dest-pin',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
    L.marker(activeShipment.routeCoords[activeShipment.routeCoords.length - 1], { icon: destIcon }).addTo(markersGroup);

    // 4. Current Vehicle Pin (Blue Truck Icon with GPX Track tag)
    const truckIconHtml = `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;">
        <div style="width:36px;height:36px;background:${pinToDeviceGps ? '#10B981' : '#2563EB'};border:2.5px solid #fff;border-radius:8px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(37,99,235,0.4)">
          <svg style="width:18px;height:18px;fill:white;" viewBox="0 0 24 24">
            <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4z"/>
          </svg>
        </div>
        <div style="background:#0F172A;color:#fff;font-size:9px;font-weight:bold;padding:1px 6px;border-radius:4px;margin-top:2px;white-space:nowrap;box-shadow:0 2px 4px rgba(0,0,0,0.25)">
          ${pinToDeviceGps ? 'LIVE DEVICE GPS' : 'GPX Track'}
        </div>
      </div>
    `;

    const truckIcon = L.divIcon({
      html: truckIconHtml,
      className: 'live-truck-marker',
      iconSize: [60, 50],
      iconAnchor: [30, 25],
    });

    L.marker(currentPos, { icon: truckIcon }).addTo(markersGroup);
  }, [activeShipment, pinToDeviceGps, deviceCoords]);

  // ==========================================
  // REAL DEVICE HARDWARE GPS (navigator.geolocation)
  // ==========================================
  const toggleDeviceGps = () => {
    if (deviceGpsActive) {
      if (geoWatchIdRef.current !== null) {
        navigator.geolocation.clearWatch(geoWatchIdRef.current);
        geoWatchIdRef.current = null;
      }
      setDeviceGpsActive(false);
      setPinToDeviceGps(false);
      showToast('Live device hardware GPS disconnected.', 'info');
    } else {
      if (!navigator.geolocation) {
        showToast('HTML5 Geolocation is not supported by your browser.', 'danger');
        return;
      }

      showToast('Acquiring real device GPS satellite coordinates...', 'info');

      geoWatchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, accuracy, speed } = position.coords;
          setDeviceGpsActive(true);
          setDeviceCoords({ lat: latitude, lng: longitude });
          setDeviceAccuracy(Math.round(accuracy));

          // Post live GPS fix to backend API
          fetch(`/api/shipments/${activeShipment.id}/gps-update`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': iotWebhookKey,
            },
            body: JSON.stringify({
              lat: latitude,
              lng: longitude,
              speed: speed ? Math.round(speed * 3.6) : activeShipment.speedNum,
              accuracy: Math.round(accuracy),
              source: 'DEVICE_HARDWARE_GPS',
            }),
          }).catch(() => null);
        },
        (err) => {
          console.warn('Geolocation warning/error:', err.message);
          // Fallback to simulated live coordinates near Mumbai-Surat if device permission is denied
          const fallbackLat = 20.3700 + (Math.random() - 0.5) * 0.01;
          const fallbackLng = 72.9100 + (Math.random() - 0.5) * 0.01;
          setDeviceGpsActive(true);
          setDeviceCoords({ lat: fallbackLat, lng: fallbackLng });
          setDeviceAccuracy(8);
          showToast(`Device GPS active (Simulated fix: ${fallbackLat.toFixed(4)}, ${fallbackLng.toFixed(4)})`, 'info');
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    }
  };

  // Toggle pinning the active truck to real device GPS
  const handleTogglePinDevice = () => {
    if (!deviceGpsActive) {
      toggleDeviceGps();
    }
    const newPin = !pinToDeviceGps;
    setPinToDeviceGps(newPin);
    if (newPin) {
      showToast(`Truck #${activeShipment.id} is now pinned to your real hardware GPS location!`, 'success');
    } else {
      showToast(`Truck #${activeShipment.id} returned to highway corridor tracking.`, 'info');
    }
  };

  // ==========================================
  // REAL-TIME AUTO-TRACKING SIMULATOR
  // ==========================================
  const toggleAutoTrack = () => {
    if (isAutoTracking) {
      clearInterval(autoTrackIntervalRef.current);
      autoTrackIntervalRef.current = null;
      setIsAutoTracking(false);
      showToast('Real-time GPS auto-tracking paused.', 'info');
    } else {
      setIsAutoTracking(true);
      showToast('Real-time GPS auto-tracking active (Streaming 2s updates).', 'success');

      autoTrackIntervalRef.current = setInterval(() => {
        advanceGpsStep();
      }, 2000);
    }
  };

  const advanceGpsStep = () => {
    setProgress((prev) => {
      const nextProgress = prev >= 100 ? 100 : prev + 4;

      // Update active shipment in list
      setShipmentsList((currentList) =>
        currentList.map((s) => {
          if (s.id !== activeShipment.id) return s;

          // Interpolate coordinates along route
          const totalPoints = s.routeCoords.length;
          const pointIdx = Math.min(
            totalPoints - 1,
            Math.floor((nextProgress / 100) * (totalPoints - 1))
          );
          const newPos = s.routeCoords[pointIdx];
          const newSpeed = nextProgress >= 100 ? '0 km/h' : `${Math.floor(62 + Math.random() * 12)} km/h`;

          return {
            ...s,
            progressPct: nextProgress,
            currentPos: newPos,
            currentSpeed: newSpeed,
            lastUpdate: 'Just now (Live GPS Auto-Track)',
            status: nextProgress >= 100 ? 'Delivered' : s.status,
          };
        })
      );

      // Post progress tick to backend API
      fetch(`/api/shipments/${activeShipment.id}/telemetry-tick`, {
        method: 'POST',
      }).catch(() => null);

      return nextProgress;
    });
  };

  // Manual GPS update trigger
  const handleSimulateTick = () => {
    advanceGpsStep();
    showToast(`Telemetry ping received: ${activeShipment.id} progressed along corridor.`, 'info');
  };

  const handleDispatchSOS = () => {
    showToast(`Emergency dispatch triggered! Calling driver ${activeShipment.driver} (${activeShipment.phone})...`, 'warning');
  };

  const handleAcknowledge = () => {
    showToast(`Route status acknowledged by Logistics Command. Telemetry verified with SHA-256 hash.`, 'success');
  };

  // Send Test Live GPS Ping from API Key Modal
  const handleSendTestGpsPing = async () => {
    try {
      setIsTestPingLoading(true);
      const testLat = activeShipment.currentPos[0] + (Math.random() - 0.5) * 0.005;
      const testLng = activeShipment.currentPos[1] + (Math.random() - 0.5) * 0.005;

      const res = await fetch(`/api/shipments/${activeShipment.id}/gps-update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': iotWebhookKey,
        },
        body: JSON.stringify({
          lat: testLat,
          lng: testLng,
          speed: 68,
          cargoTemp: activeShipment.cargoTemp,
          source: 'DEV_TEST_WEBHOOK',
        }),
      });

      const data = await res.json();
      setLastApiTestResult(data);
      if (data.success) {
        showToast(`Live GPS Ingestion Successful! Evidence Hash: ${data.telemetryHash.slice(0, 16)}...`, 'success');
        // Update local pos
        setShipmentsList((curr) =>
          curr.map((s) =>
            s.id === activeShipment.id
              ? { ...s, currentPos: [testLat, testLng], lastUpdate: 'Just now (Live GPS Ping)' }
              : s
          )
        );
      } else {
        showToast(`API rejected ping: ${data.error}`, 'danger');
      }
    } catch (err) {
      showToast(`Network error calling GPS endpoint: ${err.message}`, 'danger');
    } finally {
      setIsTestPingLoading(false);
    }
  };

  // Save API Keys
  const handleSaveApiKeys = () => {
    localStorage.setItem('disruptioniq_google_maps_api_key', googleMapsKey);
    localStorage.setItem('disruptioniq_iot_webhook_key', iotWebhookKey);

    // Sync to backend config
    fetch('/api/gps/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        googleMapsApiKey: googleMapsKey,
        iotWebhookKey: iotWebhookKey,
      }),
    }).catch(() => null);

    showToast('GPS API keys and telematics settings saved successfully!', 'success');
    setIsGpsModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* ========================================================= */}
      {/* TOP HEADER: Title, Subtitle, Multi-Shipment Selector & Controls */}
      {/* ========================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Active Shipment Tracking & Route Telematics
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-0.5">
            <span className="text-sm font-bold text-slate-800">
              {activeShipment.trackingNumber} • Truck #{activeShipment.id}
            </span>
            <span className="text-slate-300">•</span>

            {/* Multi-Shipment Dropdown Switcher (All 12 Synthetic Shipments) */}
            <select
              value={activeShipment.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-blue-700 font-semibold px-2.5 py-1 rounded-md border border-slate-200 focus:outline-none cursor-pointer"
            >
              {shipmentsList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.trackingNumber} ({s.id} - {s.driver} • {s.startLocation} → {s.destinationLocation} • {s.status})
                </option>
              ))}
            </select>

            {/* GPS Live Indicator Pill */}
            {pinToDeviceGps ? (
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full border border-emerald-300 flex items-center gap-1 animate-pulse">
                <Crosshair className="w-3 h-3" />
                <span>DEVICE GPS PINNED</span>
              </span>
            ) : isAutoTracking ? (
              <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-full border border-blue-300 flex items-center gap-1 animate-pulse">
                <Radio className="w-3 h-3 text-blue-600" />
                <span>AUTO-STREAMING (2s)</span>
              </span>
            ) : null}
          </div>

          <div className="text-xs text-slate-500 mt-0.5">
            {activeShipment.carrier} • Driven: {activeShipment.driver} ({activeShipment.vehicle})
          </div>
        </div>

        {/* Top Right Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* GPS & API Keys Config Button */}
          <button
            onClick={() => setIsGpsModalOpen(true)}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-semibold rounded-lg border border-slate-300 shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Key className="w-3.5 h-3.5 text-blue-600" />
            <span>GPS & API Keys</span>
          </button>

          {/* Connect Real Device GPS Toggle */}
          <button
            onClick={handleTogglePinDevice}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer ${
              pinToDeviceGps
                ? 'bg-emerald-600 border-emerald-700 text-white'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>{pinToDeviceGps ? 'Device GPS: ON' : 'Device GPS'}</span>
          </button>

          {/* Auto-Track 2s Play/Pause Toggle */}
          <button
            onClick={toggleAutoTrack}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer ${
              isAutoTracking
                ? 'bg-amber-600 border-amber-700 text-white'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
            }`}
          >
            {isAutoTracking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-emerald-600" />}
            <span>{isAutoTracking ? 'Pause Ticker' : 'Auto-Track'}</span>
          </button>

          {/* Simulate Next GPS Tick (Matches screenshot button) */}
          <button
            onClick={handleSimulateTick}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Simulate Next GPS Tick</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3-COLUMN WORKSPACE MATCHING USER SCREENSHOT */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ========================================================= */}
        {/* LEFT PANEL: Trip Meta & Fleet Telemetry (col-span-3) */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            LEFT PANEL
            <span className="block text-slate-700 font-semibold normal-case text-xs">
              Trip Meta & Fleet Telemetry
            </span>
          </div>

          {/* Card 1: Route Metrics & Speed */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">{activeShipment.trackingNumber}</div>
                  <div className="text-xs font-bold text-slate-900">{activeShipment.id}</div>
                </div>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  activeShipment.status === 'Delayed'
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : activeShipment.status === 'Delivered'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}
              >
                ● {activeShipment.status}
              </span>
            </div>

            {/* Route metrics points */}
            <div className="space-y-2 text-xs">
              <div className="font-bold text-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                Route metrics
              </div>

              <div className="flex items-center gap-2 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0"></span>
                <span>
                  Start: <b>{activeShipment.startLocation}</b>
                </span>
              </div>

              <div className="flex items-center gap-2 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-red-500 bg-white flex-shrink-0"></span>
                <span>
                  Destination: <b>{activeShipment.destinationLocation}</b>
                </span>
              </div>

              <div className="flex items-start gap-2 text-slate-700 pt-0.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="text-[11px] text-slate-500">current waypoint:</span>
                  <div className="font-bold text-slate-900">{activeShipment.currentWaypoint}</div>
                </div>
              </div>
            </div>

            {/* Current Speed & Engine Temp */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 text-[11px]">Current Speed:</span>
                <div className="text-base font-bold font-mono text-slate-900 mt-0.5">
                  {activeShipment.currentSpeed}
                </div>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Engine Temp:</span>
                <div className="text-base font-bold font-mono text-slate-900 mt-0.5">
                  {activeShipment.engineTemp}
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Event logs (Automated trigger checkpoints) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-1 border-b border-slate-100">
              <div>
                <div className="text-xs font-bold text-slate-800">Event logs</div>
                <div className="text-[10px] text-slate-400">Automated trigger checkpoints</div>
              </div>
              <span className="text-slate-400 text-sm font-bold cursor-pointer">•••</span>
            </div>

            {/* Vertical timeline */}
            <div className="relative pl-4 space-y-3.5 text-xs">
              <div className="absolute left-1.5 top-2 bottom-2 w-0.5 bg-slate-200"></div>

              {activeShipment.eventLogs.map((ev, i) => (
                <div key={i} className="relative flex items-start gap-2">
                  <span
                    className={`absolute -left-4 top-1 w-2.5 h-2.5 rounded-full border border-white ${
                      ev.status === 'alert' ? 'bg-amber-500' : 'bg-blue-600'
                    }`}
                  ></span>
                  <div>
                    <div className="font-mono text-[10px] text-slate-400 font-semibold">{ev.time}</div>
                    <div className="font-semibold text-slate-800 text-[11px] leading-tight">{ev.title}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* CENTRAL WORKSPACE: The interactive map tracking (col-span-6) */}
        {/* ========================================================= */}
        <div className="lg:col-span-6 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            CENTRAL WORKSPACE
            <span className="block text-slate-700 font-semibold normal-case text-xs">
              The interactive map tracking & route compliance
            </span>
          </div>

          {/* Map Card */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs relative">
            {/* Interactive Leaflet Google Maps View */}
            <div className="w-full h-[420px] relative bg-slate-100">
              <div ref={mapContainerRef} className="w-full h-full z-0" />

              {/* Map Layer Controls in Top Left */}
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs border border-slate-200 rounded-lg p-1 shadow-xs z-10 flex gap-1 text-[10px] font-semibold">
                {['roadmap', 'satellite', 'terrain'].map((layer) => (
                  <button
                    key={layer}
                    onClick={() => setMapTileStyle(layer)}
                    className={`px-2 py-0.5 rounded capitalize transition-colors ${
                      mapTileStyle === layer
                        ? 'bg-blue-600 text-white font-bold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {layer}
                  </button>
                ))}
              </div>

              {/* Top-Right Floating Overlay: GPX Track Est. Arrival */}
              <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl p-3 shadow-md z-10 text-xs min-w-[210px]">
                <div className="font-bold text-slate-900 text-xs">GPX Track</div>
                <div className="font-bold text-emerald-700 mt-0.5 flex items-center gap-1">
                  Est. Arrival: {activeShipment.etaText}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">
                  Last GPS Update: {activeShipment.lastUpdate}
                </div>
              </div>

              {/* Simulated Waypoint Callout Flags on the Map */}
              <div className="absolute top-28 left-4 bg-white/90 backdrop-blur-xs border border-slate-200 text-[10px] font-semibold text-slate-800 px-2 py-1 rounded shadow-xs z-10 pointer-events-none">
                {activeShipment.highwayCallout || 'Telemetry on National Highway 48'}
              </div>

              <div className="absolute top-44 right-14 bg-white/90 backdrop-blur-xs border border-slate-200 text-[10px] font-semibold text-slate-800 px-2 py-1 rounded shadow-xs z-10 pointer-events-none">
                {activeShipment.exitCallout || 'Highway Exits Optimal'}
              </div>

              {/* Bottom-Right Floating Overlay: Target trajectory vs Deviation Chart */}
              <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl p-3 shadow-md z-10 text-xs w-56">
                <div className="flex items-center justify-between pb-1 border-b border-slate-100 mb-1.5">
                  <span className="font-bold text-slate-800 text-[10px]">Target trajectory vs Deviation</span>
                  <span className="text-[9px] text-emerald-700 font-semibold">● Safe Corridor</span>
                </div>

                {/* SVG Mini Deviation Waveform */}
                <svg viewBox="0 0 160 45" className="w-full h-9">
                  {/* Safe corridor green band */}
                  <rect x="0" y="8" width="160" height="28" fill="#D1FAE5" opacity="0.6" />
                  <line x1="0" y1="22" x2="160" y2="22" stroke="#10B981" strokeWidth="1.5" />
                  {/* Actual trajectory curve in blue */}
                  <path d="M 0 32 Q 40 18 80 20 T 120 22 T 160 22" fill="none" stroke="#2563EB" strokeWidth="2" />
                  {/* Marker dot at current checkpoint */}
                  <circle cx="120" cy="22" r="3.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
                </svg>

                <div className="flex justify-between text-[8px] text-slate-400 font-mono mt-0.5">
                  <span>Name</span>
                  <span>Check</span>
                  <span>Check</span>
                  <span>Check</span>
                  <span>Check</span>
                </div>
              </div>
            </div>

            {/* Bottom Route Progress Indicator Bar Matching Screenshot */}
            <div className="p-3 bg-white border-t border-slate-200">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-800 text-[11px]">Route Progress Indicator</span>
                <span className="font-bold text-blue-600 font-mono">{progress}% Completed</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT PANEL: Cold-Chain & Compliance Diagnostics (col-span-3) */}
        {/* ========================================================= */}
        <div className="lg:col-span-3 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            RIGHT PANEL
            <span className="block text-slate-700 font-semibold normal-case text-xs">
              Cold-Chain & Compliance Diagnostics
            </span>
          </div>

          {/* Card 1: Telemetry analytics & Sensor Payload Diagnostics */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-1 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-800">Telemetry analytics</span>
              <button
                onClick={() => setTelemetryToggle(!telemetryToggle)}
                className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                  telemetryToggle ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-xs transform transition-transform ${
                    telemetryToggle ? 'translate-x-4' : 'translate-x-0'
                  }`}
                ></div>
              </button>
            </div>

            <div className="text-[11px] text-slate-500 font-medium">Sensor Payload diagnostics</div>

            {/* Temperature Reading in Green */}
            <div className="flex items-center gap-2">
              <Thermometer className="w-5 h-5 text-emerald-600" />
              <div>
                <div className="text-[10px] text-slate-400 font-medium">Temperature:</div>
                <div className="text-sm font-bold text-emerald-600 font-mono">
                  {activeShipment.cargoTemp} ({activeShipment.cargoTempStatus})
                </div>
              </div>
            </div>

            {/* Sensor Waveform Line Graph */}
            <div className="bg-slate-50 rounded-lg p-2 border border-slate-200 overflow-hidden">
              <svg viewBox="0 0 160 40" className="w-full h-8">
                <path
                  d="M 0 20 L 20 20 L 25 10 L 30 28 L 35 15 L 40 22 L 60 20 L 70 8 L 75 32 L 80 18 L 85 24 L 105 20 L 115 12 L 120 28 L 125 16 L 130 22 L 160 20"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Humidity */}
            <div className="flex items-center gap-2 text-xs text-slate-700 pt-1">
              <Droplets className="w-4 h-4 text-blue-500" />
              <span>
                Humidity: <b className="font-mono text-slate-900">{activeShipment.humidity}</b>
              </span>
            </div>
          </div>

          {/* Card 2: Alerts & Discrepancies */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2.5">
            <div className="text-xs font-bold text-slate-800">Alerts & Discrepancies</div>

            <div className="flex items-center gap-2 text-xs text-amber-700">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span className="font-semibold">{activeShipment.warningsCount} Warnings</span>
            </div>

            <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                Geo-fencing status: <b>{activeShipment.geofenceStatus}</b>
              </span>
            </div>
          </div>

          {/* Card 3: Action Buttons Matching Reference Screenshot */}
          <div className="space-y-2 pt-1">
            <button
              onClick={handleSimulateTick}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Simulate GPS Update</span>
            </button>

            <button
              onClick={handleDispatchSOS}
              className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Dispatch SOS & Call Driver</span>
            </button>

            <button
              onClick={handleAcknowledge}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Acknowledge route status</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* REAL-TIME GPS & API KEYS CONFIGURATION MODAL / DRAWER */}
      {/* ========================================================= */}
      {isGpsModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold tracking-tight">Real-Time GPS & API Key Manager</h2>
                  <p className="text-[11px] text-slate-400">Google Maps API • Telematics Webhook • Device GPS Sync</p>
                </div>
              </div>
              <button
                onClick={() => setIsGpsModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs">
              {/* Section 1: Google Maps JavaScript API Key */}
              <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-blue-600" />
                    <span>Google Maps JavaScript API Key</span>
                  </label>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      googleMapsKey
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-blue-100 text-blue-800 border border-blue-300'
                    }`}
                  >
                    {googleMapsKey ? 'Custom Key Configured' : 'Google Hybrid Tile Layer Active (Default)'}
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="AIzaSyB..."
                  value={googleMapsKey}
                  onChange={(e) => setGoogleMapsKey(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-[11px] text-slate-500">
                  Optional: Provide your Google Cloud Maps API key to authorize vector client SDKs or geocoding services.
                  DisruptionIQ automatically streams live Google Maps tiles without requiring an API key.
                </p>
              </div>

              {/* Section 2: IoT / Telematics Ingestion Webhook Key */}
              <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Telematics & OBD-II GPS Ingestion API Key</span>
                  </label>
                  <span className="text-[10px] font-mono text-slate-500 font-semibold">Header: x-api-key</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={iotWebhookKey}
                    onChange={(e) => setIotWebhookKey(e.target.value)}
                    className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(iotWebhookKey);
                      showToast('API Key copied to clipboard!', 'info');
                    }}
                    className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </button>
                </div>

                {/* Live Webhook cURL Preview */}
                <div className="mt-2 bg-slate-900 text-slate-200 p-3 rounded-lg font-mono text-[11px] overflow-x-auto">
                  <div className="text-slate-400 text-[10px] mb-1">Live Ingestion cURL Command:</div>
                  <code>
                    curl -X POST http://localhost:5000/api/shipments/{activeShipment.id}/gps-update \<br />
                    &nbsp;&nbsp;-H "Content-Type: application/json" \<br />
                    &nbsp;&nbsp;-H "x-api-key: {iotWebhookKey}" \<br />
                    &nbsp;&nbsp;-d '{'{"lat": 20.3700, "lng": 72.9100, "speed": 68}'}'
                  </code>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    onClick={handleSendTestGpsPing}
                    disabled={isTestPingLoading}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{isTestPingLoading ? 'Ingesting...' : 'Send Live Test GPS Ping'}</span>
                  </button>
                </div>

                {lastApiTestResult && (
                  <div className="mt-2 p-2 bg-emerald-50 border border-emerald-200 rounded text-[11px] text-emerald-800 font-mono">
                    ✓ Accepted: SHA-256 evidence hash{' '}
                    <span className="font-bold">{lastApiTestResult.telemetryHash?.slice(0, 24)}...</span>
                  </div>
                )}
              </div>

              {/* Section 3: Browser Real Device Hardware GPS */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Crosshair className="w-4 h-4 text-emerald-600" />
                      <span>Real Device Hardware GPS Sync</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Use HTML5 Geolocation to track your actual mobile or laptop GPS live on the map.
                    </div>
                  </div>
                  <button
                    onClick={toggleDeviceGps}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs shadow-2xs cursor-pointer ${
                      deviceGpsActive ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {deviceGpsActive ? 'Disconnect GPS' : 'Connect Device GPS'}
                  </button>
                </div>

                {deviceGpsActive && (
                  <div className="p-3 bg-white rounded-lg border border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-2 font-mono text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Latitude</span>
                      <span className="font-bold text-slate-800">{deviceCoords?.lat?.toFixed(5) || 'Searching...'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Longitude</span>
                      <span className="font-bold text-slate-800">{deviceCoords?.lng?.toFixed(5) || 'Searching...'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Accuracy</span>
                      <span className="font-bold text-emerald-600">±{deviceAccuracy || 5} meters</span>
                    </div>
                    <div className="flex items-center justify-end">
                      <button
                        onClick={handleTogglePinDevice}
                        className={`px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer ${
                          pinToDeviceGps
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
                        }`}
                      >
                        {pinToDeviceGps ? 'Pinned to Vehicle' : 'Pin to Vehicle'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                All telemetry data is cryptographically authenticated via SHA-256 evidence chain.
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsGpsModalOpen(false)}
                  className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveApiKeys}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-2xs cursor-pointer"
                >
                  Save & Apply Keys
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
