import React, { useState, useEffect, useRef } from 'react';
import {
  Warehouse,
  MapPin,
  CheckCircle,
  Box,
  Navigation,
  Radar,
  Truck,
  Crosshair,
  Layers,
  Activity,
  Maximize2,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import L from 'leaflet';

export function WarehouseFloorMap() {
  const { workerTasks, shipmentDetails, customerProfile } = useSystemState();
  const [selectedZone, setSelectedZone] = useState(null);

  // Tab View: 'floorplan' | 'outboundRadar'
  const [activeTab, setActiveTab] = useState('floorplan');

  // Holographic Mode
  const [isHoloMode, setIsHoloMode] = useState(true);

  // Google Map Refs
  const radarMapContainerRef = useRef(null);
  const radarMapInstanceRef = useRef(null);
  const radarTileLayerRef = useRef(null);
  const radarLidarGroupRef = useRef(null);

  // Derive real active task references for each zone
  const taskA1 = (workerTasks || []).find((t) => t.location?.includes('A1')) || {
    id: 'TK-001',
    status: 'In Progress',
    product: 'Laptop 15" Pro',
  };
  const taskA3 = (workerTasks || []).find((t) => t.location?.includes('A3')) || {
    id: 'TK-004',
    status: 'In Progress',
    product: 'Paracetamol 500mg',
  };
  const taskB1 = (workerTasks || []).find((t) => t.location?.includes('B1')) || {
    id: 'TK-005',
    status: 'Completed',
    product: 'Rice 5kg Bag',
  };
  const taskB2 = (workerTasks || []).find((t) => t.location?.includes('B2')) || {
    id: 'TK-002',
    status: 'Pending',
    product: 'LED Bulb 9W',
  };
  const taskDock1 = (workerTasks || []).find((t) => t.dock === 'Dock 1' || t.location?.includes('Dock 1')) || {
    id: 'TK-003',
    status: 'Assigned',
    product: 'Pallet Outbound',
  };

  const truckLat = shipmentDetails?.coordinates?.lat || 18.7885;
  const truckLng = shipmentDetails?.coordinates?.lng || 73.3426;

  // Initialize Leaflet Google Map for Outbound Transit Radar
  useEffect(() => {
    if (activeTab !== 'outboundRadar') {
      if (radarMapInstanceRef.current) {
        radarMapInstanceRef.current.remove();
        radarMapInstanceRef.current = null;
      }
      return;
    }

    if (!radarMapContainerRef.current) return;

    if (!radarMapInstanceRef.current) {
      const map = L.map(radarMapContainerRef.current, {
        center: [truckLat, truckLng],
        zoom: 11,
        zoomControl: false,
        attributionControl: false,
      });

      const tileLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
        maxZoom: 19,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);

      radarTileLayerRef.current = tileLayer;
      radarLidarGroupRef.current = L.layerGroup().addTo(map);

      if (isHoloMode) {
        setTimeout(() => {
          const container = tileLayer.getContainer();
          if (container) container.classList.add('holo-map-filter');
        }, 50);
      }

      // Route Corridor: Warehouse to Viman Nagar
      const corridorPoints = [
        [19.076, 72.8777],
        [19.033, 73.0297],
        [18.7885, 73.3426],
        [18.75, 73.41],
        [18.52, 73.85],
        customerProfile?.coordinates || [18.5626, 73.9168],
      ];

      L.polyline(corridorPoints, {
        color: '#22D3EE',
        weight: 4,
        opacity: 0.85,
        dashArray: '6, 8',
      }).addTo(map);

      // Warehouse Origin Marker (WH-PUNE-01)
      const whIcon = L.divIcon({
        html: `
          <div style="background:#2563EB; width:28px; height:28px; border-radius:50%; border:2px solid white; box-shadow:0 0 12px rgba(37,99,235,0.7); display:flex; align-items:center; justify-content:center; color:white; font-size:12px; font-weight:bold;">
            🏭
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      L.marker([19.076, 72.8777], { icon: whIcon })
        .addTo(map)
        .bindPopup('<b>WH-PUNE-01 Origin Megabay</b><br/>Loading Dock 1 & Vehicle Bay #1');

      // Destination Marker
      const destIcon = L.divIcon({
        html: `
          <div style="background:#10B981; width:28px; height:28px; border-radius:50%; border:2px solid white; box-shadow:0 0 12px rgba(16,185,129,0.7); display:flex; align-items:center; justify-content:center; color:white; font-size:12px; font-weight:bold;">
            📍
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      L.marker(customerProfile?.coordinates || [18.5626, 73.9168], { icon: destIcon })
        .addTo(map)
        .bindPopup(`<b>Viman Nagar Delivery Destination</b><br/>Client: ${customerProfile?.name || 'Praveen'}`);

      // Outbound Truck Marker (Holographic Reticle)
      const truckIconHtml = `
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
            Bay #1 Dispatched • ${shipmentDetails?.speedKmH || 42} km/h
          </div>
        </div>
      `;

      const truckIcon = L.divIcon({
        className: 'truck-marker',
        html: truckIconHtml,
        iconSize: [56, 56],
        iconAnchor: [28, 28],
      });

      L.marker([truckLat, truckLng], { icon: truckIcon })
        .addTo(map)
        .bindPopup(`<b>Bay #1 Outbound: Truck #TRK-4587</b><br/>Driver: Rajesh Kumar (MH-12-AB-4587)`);

      // Lidar Range Rings
      if (radarLidarGroupRef.current) {
        L.circle([truckLat, truckLng], {
          radius: 12000,
          color: '#06B6D4',
          fillColor: '#06B6D4',
          fillOpacity: 0.08,
          weight: 1.5,
          dashArray: '4, 6',
        }).addTo(radarLidarGroupRef.current);

        L.circle([truckLat, truckLng], {
          radius: 25000,
          color: '#3B82F6',
          fillColor: 'transparent',
          weight: 1,
          dashArray: '6, 8',
        }).addTo(radarLidarGroupRef.current);
      }

      radarMapInstanceRef.current = map;
    }
  }, [activeTab, truckLat, truckLng, isHoloMode]);

  // Apply or remove Holographic CSS filter to Map Tiles
  useEffect(() => {
    if (!radarTileLayerRef.current) return;
    const container = radarTileLayerRef.current.getContainer();
    if (container) {
      if (isHoloMode) {
        container.classList.add('holo-map-filter');
      } else {
        container.classList.remove('holo-map-filter');
      }
    }
  }, [isHoloMode, activeTab]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
      {/* Top Header with Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Warehouse className="w-4 h-4 text-purple-600" />
          <span className="font-semibold text-sm text-slate-800">
            {activeTab === 'floorplan' ? '2D Warehouse Floorplan Navigation' : 'Outbound Transit Radar (Google Map)'}
          </span>
          {isHoloMode && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-50 text-cyan-700 border border-cyan-300">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping"></span>
              LIDAR SCANNER ACTIVE
            </span>
          )}
        </div>

        {/* Tab & Controls Toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-slate-100 p-0.5 rounded-lg flex items-center text-xs font-semibold">
            <button
              onClick={() => setActiveTab('floorplan')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                activeTab === 'floorplan' ? 'bg-white text-purple-700 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Floorplan Schematic
            </button>
            <button
              onClick={() => setActiveTab('outboundRadar')}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'outboundRadar' ? 'bg-white text-cyan-700 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Radar className="w-3.5 h-3.5 text-cyan-600 animate-spin" />
              <span>Outbound Transit Radar</span>
            </button>
          </div>

          {/* Holographic Mode Button */}
          <button
            onClick={() => setIsHoloMode(!isHoloMode)}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border ${
              isHoloMode ? 'bg-cyan-950 text-cyan-300 border-cyan-500' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <Radar className={`w-3 h-3 ${isHoloMode ? 'text-cyan-400' : 'text-slate-400'}`} />
            <span>{isHoloMode ? 'Holo ON' : 'Holo'}</span>
          </button>
        </div>
      </div>

      {/* VIEW A: 2D ARCHITECTURAL SCHEMATIC BLUEPRINT */}
      {activeTab === 'floorplan' && (
        <div className="relative bg-slate-50 border border-slate-200 rounded-lg p-3 min-h-[220px] select-none overflow-hidden">
          <svg viewBox="0 0 600 220" className="w-full h-full">
            <defs>
              <pattern id="floorGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.5" />
              </pattern>
            </defs>

            {/* Floor grid */}
            <rect width="100%" height="100%" fill="url(#floorGrid)" rx="6" />

            {/* Picking Aisle A (A1, A2, A3) */}
            <g
              className="cursor-pointer"
              onClick={() =>
                setSelectedZone({
                  name: 'Zone A - Picking Aisles (A1-A3)',
                  items: `Active: ${taskA1.id} (${taskA1.product}) • ${taskA3.id} (${taskA3.product})`,
                })
              }
            >
              <rect x="30" y="25" width="130" height="40" rx="4" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.5" />
              <text x="95" y="49" textAnchor="middle" className="text-[11px] font-bold fill-blue-700">
                Aisle A1 (Rack 02-03)
              </text>
              <text x="95" y="60" textAnchor="middle" className="text-[9px] fill-blue-500 font-mono">
                Task: {taskA1.id} ({taskA1.status})
              </text>

              <rect x="30" y="80" width="130" height="40" rx="4" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.5" />
              <text x="95" y="104" textAnchor="middle" className="text-[11px] font-bold fill-blue-700">
                Aisle A2 (Rack 01-04)
              </text>

              <rect x="30" y="135" width="130" height="40" rx="4" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.5" />
              <text x="95" y="159" textAnchor="middle" className="text-[11px] font-bold fill-blue-700">
                Aisle A3 (Rack 01-02)
              </text>
              <text x="95" y="170" textAnchor="middle" className="text-[9px] fill-blue-500 font-mono">
                Task: {taskA3.id} ({taskA3.status})
              </text>
            </g>

            {/* Picking Aisle B (B1, B2) */}
            <g
              className="cursor-pointer"
              onClick={() =>
                setSelectedZone({
                  name: 'Zone B - Packing & Staging Stations',
                  items: `Station B1: ${taskB1.id} (${taskB1.status}) • Station B2: ${taskB2.id} (${taskB2.status})`,
                })
              }
            >
              <rect x="200" y="25" width="130" height="60" rx="4" fill="#FAF5FF" stroke="#A855F7" strokeWidth="1.5" />
              <text x="265" y="55" textAnchor="middle" className="text-[11px] font-bold fill-purple-700">
                Packing Station B1
              </text>
              <text x="265" y="68" textAnchor="middle" className="text-[9px] fill-purple-500 font-mono">
                Task: {taskB1.id} ({taskB1.status})
              </text>

              <rect x="200" y="115" width="130" height="60" rx="4" fill="#FAF5FF" stroke="#A855F7" strokeWidth="1.5" />
              <text x="265" y="145" textAnchor="middle" className="text-[11px] font-bold fill-purple-700">
                Packing Station B2
              </text>
              <text x="265" y="158" textAnchor="middle" className="text-[9px] fill-purple-500 font-mono">
                Task: {taskB2.id} ({taskB2.status})
              </text>
            </g>

            {/* Loading Docks (Dock 1, Dock 2, Dock 3) */}
            <g
              className="cursor-pointer"
              onClick={() =>
                setSelectedZone({
                  name: 'Loading Docks (Bay 1-3)',
                  items: 'Outbound FastLogix & BlueDart fleet manifests. Active loading on Bay 1.',
                })
              }
            >
              <rect x="370" y="25" width="100" height="40" rx="4" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
              <text x="420" y="49" textAnchor="middle" className="text-[11px] font-bold fill-amber-700">
                Dock 1 ({taskDock1.status})
              </text>
              <text x="420" y="60" textAnchor="middle" className="text-[9px] fill-amber-600 font-mono">
                Truck #TRK-4587
              </text>

              <rect x="370" y="80" width="100" height="40" rx="4" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
              <text x="420" y="104" textAnchor="middle" className="text-[11px] font-bold fill-amber-700">
                Dock 2 (Standby)
              </text>

              <rect x="370" y="135" width="100" height="40" rx="4" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
              <text x="420" y="159" textAnchor="middle" className="text-[11px] font-bold fill-amber-700">
                Dock 3 (Incoming)
              </text>
            </g>

            {/* Vehicle Bay (Truck Outbound) */}
            <g
              className="cursor-pointer"
              onClick={() =>
                setSelectedZone({
                  name: 'Vehicle Dispatch Bay',
                  items: 'FastLogix MH-12-AB-4587 outbound to Pune Viman Nagar with Priority P1 payload',
                })
              }
            >
              <rect
                x="500"
                y="25"
                width="75"
                height="150"
                rx="6"
                fill="#ECFDF5"
                stroke="#10B981"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <text
                x="537"
                y="95"
                textAnchor="middle"
                className="text-[11px] font-bold fill-emerald-700"
                transform="rotate(90 537 95)"
              >
                Vehicle Bay #1
              </text>
              <circle cx="537" cy="140" r="10" fill="#10B981" />
              <text x="537" y="143" textAnchor="middle" className="text-[9px] font-bold fill-white">
                V1
              </text>
            </g>

            {/* Animated Worker Walking Path Lines */}
            <path
              d="M 95 45 L 95 100 L 265 145 L 370 45 L 537 45"
              fill="none"
              stroke="#6366F1"
              strokeWidth="2"
              strokeDasharray="4 4"
              className="animate-pulse"
            />

            {/* Worker Icon Position (Rohit at Aisle A1) */}
            <circle cx="95" cy="45" r="7" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="95" cy="45" r="13" fill="#2563EB" fillOpacity="0.2" className="animate-ping" />
          </svg>

          {/* Selected Zone Popover */}
          {selectedZone && (
            <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-lg p-2.5 text-xs shadow-md max-w-[220px]">
              <div className="font-bold text-slate-800">{selectedZone.name}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{selectedZone.items}</div>
              <button
                onClick={() => setSelectedZone(null)}
                className="text-[10px] text-blue-600 mt-1 font-semibold hover:underline cursor-pointer"
              >
                Close
              </button>
            </div>
          )}
        </div>
      )}

      {/* VIEW B: GOOGLE MAP OUTBOUND TRANSIT RADAR */}
      {activeTab === 'outboundRadar' && (
        <div className="relative w-full h-[320px] rounded-lg bg-slate-950 border border-slate-800 overflow-hidden shadow-inner flex flex-col">
          <div ref={radarMapContainerRef} className="w-full h-full z-0" />

          {/* Holographic Radar Scanning Grid & Beam Overlay */}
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
                className="absolute w-[400px] h-[400px] rounded-full animate-radar-sweep opacity-30"
                style={{
                  top: 'calc(50% - 200px)',
                  left: 'calc(50% - 200px)',
                  background:
                    'conic-gradient(from 0deg, rgba(34,211,238,0.4) 0deg, rgba(34,211,238,0.05) 45deg, transparent 90deg, transparent 360deg)',
                }}
              />
            </div>
          )}

          {/* Floating Outbound Manifest HUD */}
          <div className="absolute bottom-3 left-3 z-20 bg-slate-900/90 backdrop-blur-md border border-cyan-500/40 rounded-xl p-2.5 text-white font-mono text-[11px] shadow-lg max-w-xs">
            <div className="flex items-center justify-between border-b border-cyan-500/20 pb-1 mb-1.5">
              <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-cyan-400" />
                Bay #1 Outbound Dispatched
              </span>
              <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-1.5 rounded">99.8% Lock</span>
            </div>
            <div className="text-slate-300 text-[10px] space-y-0.5">
              <div>• Vehicle: Volvo FH16 (MH-12-AB-4587)</div>
              <div>• Driver: Rajesh Kumar (Escort Assigned)</div>
              <div>• Route: Khopoli Ghat ➔ Viman Nagar (Praveen #CUST-4018)</div>
              <div>• Velocity: {shipmentDetails?.speedKmH || 42} km/h • Reefer: {shipmentDetails?.temperature || '21.4°C'}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
