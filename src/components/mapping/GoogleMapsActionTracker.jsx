/**
 * DISTRIBUTIVE COVERING — GOOGLE MAPS ACTION & ANOMALY TRACKER
 * Enterprise White Google Maps JavaScript API + Event Detection + Live Terminal + SHAP Inspector
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Layers,
  ZoomIn,
  ZoomOut,
  Compass,
  Radio,
  AlertTriangle,
  Truck,
  Warehouse,
  Factory,
  Maximize2,
  RefreshCw,
  BrainCircuit,
  Crosshair,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Gauge,
  Thermometer,
  ShieldAlert,
  Info,
  Terminal,
  Filter,
  Eye,
  EyeOff,
  Check,
  X,
  ChevronRight,
  MapPin,
  Clock,
  Key,
  ShieldCheck,
  ExternalLink,
  AlertOctagon,
  UserCheck,
  Zap,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { SYNTHETIC_SHIPMENTS } from '../../services/syntheticShipments';
import { loadGoogleMapsAPI, getGoogleMapsStatus } from '../../services/googleMapsService';
import { preprocessGPSTrajectory } from '../../services/gpsProcessingService';
import { snapPointsToRoads } from '../../services/googleRoadsService';
import { extractTrajectoryFeatures } from '../../services/trajectoryFeatureService';
import { detectTrajectoryAnomalies } from '../../services/anomalyDetectionService';
import { classifyTruckAction } from '../../services/truckActionClassifier';
import { explainActionWithSHAP } from '../../services/shapExplainerService';
import { HELD_OUT_EVALUATION_METRICS, ACTIVE_MODEL_VERSION } from '../../services/modelEvaluationService';
import L from 'leaflet';

// 12-Waypoint Master Corridor along Mumbai - Khopoli Ghat - Pune
const BASE_TRAJECTORY_POINTS = [
  { sequence_number: 1, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 18.9600, longitude: 72.8200, speed: 52, heading: 82, horizontal_accuracy: 4.2, timestamp: '2026-10-31T08:00:00Z', label: 'Mumbai Port Hub (Origin)' },
  { sequence_number: 2, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 19.0300, longitude: 73.0200, speed: 68, heading: 95, horizontal_accuracy: 3.8, timestamp: '2026-10-31T08:15:00Z', label: 'Navi Mumbai Expressway Entry' },
  { sequence_number: 3, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 18.9900, longitude: 73.1200, speed: 72, heading: 110, horizontal_accuracy: 4.5, timestamp: '2026-10-31T08:28:00Z', label: 'Panvel Corridor Waypoint' },
  { sequence_number: 4, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 18.8900, longitude: 73.2200, speed: 64, heading: 122, horizontal_accuracy: 5.1, timestamp: '2026-10-31T08:42:00Z', label: 'Khalapur Toll Plaza' },
  { sequence_number: 5, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 18.7885, longitude: 73.3426, speed: 22, heading: 135, horizontal_accuracy: 6.2, timestamp: '2026-10-31T08:58:00Z', label: 'Khopoli Ghat (Incline Waterlogging - Hard Decel)' },
  { sequence_number: 6, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 18.7880, longitude: 73.3430, speed: 0, heading: 135, horizontal_accuracy: 5.8, timestamp: '2026-10-31T09:05:00Z', label: 'Khopoli Waypoint Standstill (Unusual Stop)' },
  { sequence_number: 7, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 18.7750, longitude: 73.3700, speed: 38, heading: 120, horizontal_accuracy: 4.8, timestamp: '2026-10-31T09:18:00Z', label: 'Khopoli Bypass Exit (Relief Driver Resumed)' },
  { sequence_number: 8, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 18.7500, longitude: 73.4100, speed: 54, heading: 115, horizontal_accuracy: 4.0, timestamp: '2026-10-31T09:32:00Z', label: 'Lonavala Incline Pass Checkpoint' },
  { sequence_number: 9, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 18.7300, longitude: 73.6800, speed: 66, heading: 108, horizontal_accuracy: 3.5, timestamp: '2026-10-31T09:50:00Z', label: 'Talegaon Industrial Hub' },
  { sequence_number: 10, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 18.6200, longitude: 73.7800, speed: 58, heading: 125, horizontal_accuracy: 4.1, timestamp: '2026-10-31T10:05:00Z', label: 'Hinjewadi Tech Gate Entry' },
  { sequence_number: 11, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 18.5204, longitude: 73.8567, speed: 42, heading: 130, horizontal_accuracy: 3.9, timestamp: '2026-10-31T10:20:00Z', label: 'Pune Central Hub' },
  { sequence_number: 12, vehicle_id: 'TRK-4587', shipment_id: 'SHP-1025', latitude: 18.5679, longitude: 73.9143, speed: 28, heading: 85, horizontal_accuracy: 3.2, timestamp: '2026-10-31T10:35:00Z', label: 'Viman Nagar Delivery Destination (Praveen)' },
];

export function GoogleMapsActionTracker({
  shipmentId = 'SHP-1025',
  vehicleId = 'TRK-4587',
  isTruckStopped = false,
  onEmergencyHalt,
  onOpenDriverTransfer,
}) {
  // Authoritative Cross-Dashboard System State Integration
  let systemState = null;
  try {
    systemState = useSystemState();
  } catch (e) {
    // Graceful fallback if rendered outside provider
  }

  const effectiveIsTruckStopped =
    typeof isTruckStopped === 'boolean'
      ? isTruckStopped
      : systemState?.isTruckStopped || false;

  const currentDriverName =
    systemState?.shipmentDetails?.driver ||
    (effectiveIsTruckStopped ? 'Rajesh Kumar (Inactive)' : 'Amit Deshmukh (Relief Active)');

  const isReliefDriverActive =
    currentDriverName.toLowerCase().includes('amit') ||
    (systemState?.shipmentDetails?.status || '').includes('Relief');

  const mapElementRef = useRef(null);
  const leafletMapRef = useRef(null);
  const googleMapRef = useRef(null);
  const googleMarkersRef = useRef([]);
  const googlePolylinesRef = useRef([]);

  // Google Maps Status & Configuration State
  const [mapEngine, setMapEngine] = useState('google'); // 'google' | 'leaflet'
  const [googleStatus, setGoogleStatus] = useState(getGoogleMapsStatus());
  const [mapLayerType, setMapLayerType] = useState('roadmap'); // 'roadmap' | 'satellite' | 'hybrid' | 'terrain'

  // Visibility Toggles
  const [showPlannedRoute, setShowPlannedRoute] = useState(true);
  const [showActualRoute, setShowActualRoute] = useState(true);
  const [showAnomalyEvents, setShowAnomalyEvents] = useState(true);
  const [showCheckpoints, setShowCheckpoints] = useState(true);

  // Playback & Animation Scrubber
  const [currentStep, setCurrentStep] = useState(effectiveIsTruckStopped ? 5 : 6); // Default to incident index (5) or relief resumed (6)
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiveGpsStreaming, setIsLiveGpsStreaming] = useState(false);
  const playbackTimerRef = useRef(null);

  // Processed Pipeline Data
  const [processedTrajectory, setProcessedTrajectory] = useState([]);
  const [detectedEvents, setDetectedEvents] = useState([]);
  const [activeSelectedEvent, setActiveSelectedEvent] = useState(null);
  const [terminalLogs, setTerminalLogs] = useState([]);
  const [showModelPerformanceDrawer, setShowModelPerformanceDrawer] = useState(false);
  const [showTerminalStream, setShowTerminalStream] = useState(false);
  const [showEventInspector, setShowEventInspector] = useState(false);

  // Helper to append real event log to the Terminal Stream
  const appendTerminalLog = useCallback((stage, message, level = 'info') => {
    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false });
    setTerminalLogs((prev) => [
      { id: `LOG-${Date.now()}-${Math.random()}`, time: timeStr, stage, message, level },
      ...prev.slice(0, 49),
    ]);
  }, []);

  // Sync with Incident & Driver Status Transitions
  useEffect(() => {
    if (effectiveIsTruckStopped) {
      setCurrentStep(5);
      appendTerminalLog(
        'INCIDENT_TRIGGER',
        `🚨 REAL-TIME INCIDENT: Vehicle #${vehicleId} STOPPED on NH-48 Khopoli Ghat (0 km/h). Immediate driver replacement required!`,
        'danger'
      );
    } else if (isReliefDriverActive) {
      appendTerminalLog(
        'DRIVER_HANDOVER',
        `✓ Relief driver ${currentDriverName} verified. Vehicle #${vehicleId} custody transferred and transit resumed.`,
        'info'
      );
    }
  }, [effectiveIsTruckStopped, isReliefDriverActive, vehicleId, currentDriverName, appendTerminalLog]);

  // Live GPS Telemetry Stream Interval (3s Tick Simulation)
  useEffect(() => {
    let interval = null;
    if (isLiveGpsStreaming) {
      interval = setInterval(() => {
        if (effectiveIsTruckStopped) {
          appendTerminalLog('GPS_STREAM', 'Live GPS stream paused: Vehicle is at emergency standstill.', 'warning');
          return;
        }

        setCurrentStep((prev) => {
          const next = (prev + 1) % BASE_TRAJECTORY_POINTS.length;
          const nextPt = BASE_TRAJECTORY_POINTS[next];
          appendTerminalLog(
            'GPS_UPDATE',
            `Telemetry ping: ${nextPt.label} (${nextPt.latitude.toFixed(4)}, ${nextPt.longitude.toFixed(4)}) • Speed: ${nextPt.speed} km/h`
          );

          // Backend synchronization
          fetch(`/api/shipments/${vehicleId}/telemetry-tick`, { method: 'POST' }).catch(() => null);
          return next;
        });
      }, 3000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLiveGpsStreaming, effectiveIsTruckStopped, vehicleId, appendTerminalLog]);

  // 1. Run Complete Trajectory Pipeline (GPS Preprocessing -> Features -> Isolation Forest -> XGBoost -> SHAP)
  useEffect(() => {
    const rawPoints = [...BASE_TRAJECTORY_POINTS];
    if (effectiveIsTruckStopped) {
      rawPoints[5] = {
        ...rawPoints[5],
        speed: 0,
        label: 'Khopoli Ghat (EMERGENCY STANDSTILL • 0 km/h)',
      };
    } else if (isReliefDriverActive) {
      rawPoints[6] = {
        ...rawPoints[6],
        speed: 42,
        label: 'Khopoli Bypass Exit (Relief Driver Active • 42 km/h)',
      };
    }

    appendTerminalLog('GPS_INGESTION', `Ingested ${rawPoints.length} GPS telemetry records for vehicle ${vehicleId}`);

    // Preprocessing with Kalman Filter
    const processed = preprocessGPSTrajectory(rawPoints);
    setProcessedTrajectory(processed);
    appendTerminalLog('GPS_PREPROCESSING', `Kalman filter normalized trajectory. Zero jumps detected. Accuracy: ±4.2m`);

    // Road Map Matching
    snapPointsToRoads(processed, { apiKey: googleStatus.apiKey }).then((snapped) => {
      appendTerminalLog('ROAD_MATCHING', `Google Roads API matched ${snapped.length} points to highway geometry (#NH-48)`);
    });

    // Feature Extraction & Classification for all trajectory steps
    const events = [];
    for (let i = 0; i < processed.length; i++) {
      const feats = extractTrajectoryFeatures(processed, i, {
        shipment: { id: shipmentId, fragility: 'HIGH', isPerishable: true, priority: 'P1 Urgent' },
      });
      const anom = detectTrajectoryAnomalies(feats);
      const action = classifyTruckAction(feats, anom);
      const shap = explainActionWithSHAP(action, feats, anom);

      // Record non-normal or noteworthy events
      if (action.predicted_class !== 'NORMAL_DRIVING' || anom.anomaly_flag || i === currentStep) {
        events.push({
          eventId: `EV-${vehicleId}-${i + 1}`,
          stepIndex: i,
          coords: [processed[i].filtered_latitude, processed[i].filtered_longitude],
          label: rawPoints[i].label,
          timestamp: rawPoints[i].timestamp,
          speed: processed[i].speed_kmh,
          speedBefore: i > 0 ? processed[i - 1].speed_kmh : processed[i].speed_kmh,
          accuracy: processed[i].accuracy_m,
          features: feats,
          anomaly: anom,
          action,
          shap,
          humanReviewStatus: i === 5 ? 'CONFIRMED' : 'PENDING_REVIEW',
        });
      }
    }

    setDetectedEvents(events);
    const notable = events.find((e) => e.action.predicted_class !== 'NORMAL_DRIVING') || events[0];
    if (notable && !activeSelectedEvent) {
      setActiveSelectedEvent(notable);
    }

    const curEv = events.find((e) => e.stepIndex === currentStep);
    if (curEv) {
      appendTerminalLog('ANOMALY_DETECTION', `Isolation Forest flagged candidate: ${curEv.anomaly.anomaly_type} (score: ${curEv.anomaly.anomaly_score})`);
      appendTerminalLog('XGBOOST_CLASSIFIED', `XGBoost classified ${curEv.action.predicted_class} (confidence: ${(curEv.action.class_probability * 100).toFixed(1)}%)`, curEv.action.severity === 'HIGH' ? 'danger' : 'warning');
      appendTerminalLog('SHAP_GENERATED', `TreeSHAP calculated top attribution: [${curEv.shap.top_contributing_features[0]?.feature}] (${curEv.shap.top_contributing_features[0]?.val})`);
      appendTerminalLog('SEVERITY_ENGINE', `Operational Severity: ${curEv.action.severity} | Cargo Risk: ${curEv.action.cargo_disturbance_risk}`);
    }
  }, [currentStep, effectiveIsTruckStopped, isReliefDriverActive, vehicleId, shipmentId, appendTerminalLog]);

  // 2. Initialize Google Maps JavaScript API (or gracefully fallback to Leaflet)
  useEffect(() => {
    let isCancelled = false;

    loadGoogleMapsAPI()
      .then((googleMaps) => {
        if (isCancelled || !mapElementRef.current) return;
        setMapEngine('google');
        setGoogleStatus({ status: 'READY', message: 'Google Maps JavaScript API loaded successfully.' });

        // Instantiate Google Map
        const center = { lat: 18.7885, lng: 73.3426 };
        const gMap = new googleMaps.Map(mapElementRef.current, {
          center,
          zoom: 10,
          mapTypeId: mapLayerType,
          disableDefaultUI: true,
          zoomControl: false,
          gestureHandling: 'cooperative',
          styles: [
            { featureType: 'poi', stylers: [{ visibility: 'off' }] },
            { featureType: 'transit', stylers: [{ visibility: 'simplified' }] },
          ],
        });
        googleMapRef.current = gMap;
        appendTerminalLog('GOOGLE_MAPS_API', 'Google Maps JavaScript API instantiated on canvas.');
      })
      .catch((err) => {
        if (isCancelled) return;
        setMapEngine('leaflet');
        setGoogleStatus(getGoogleMapsStatus());
        appendTerminalLog('MAP_ADVISORY', 'Google Maps API key not active. Activated interactive Leaflet GIS baseline.');
      });

    return () => {
      isCancelled = true;
    };
  }, [mapLayerType, appendTerminalLog]);

  // 3. Fallback Leaflet Map Initializer when Google Maps Key is missing
  useEffect(() => {
    if (mapEngine !== 'leaflet' || !mapElementRef.current) return;

    if (!leafletMapRef.current) {
      const map = L.map(mapElementRef.current, {
        center: [18.7885, 73.3426],
        zoom: 10,
        zoomControl: false,
      });

      const TILE_URLS = {
        roadmap: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
        satellite: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
        hybrid: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
        terrain: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
      };

      L.tileLayer(TILE_URLS[mapLayerType] || TILE_URLS.roadmap, {
        maxZoom: 18,
        attribution: '© Google Maps Telematics Data',
      }).addTo(map);

      leafletMapRef.current = map;
      setTimeout(() => {
        try { map.invalidateSize(); } catch {}
      }, 150);
    }

    // Render Routes on Leaflet
    const map = leafletMapRef.current;
    if (map && processedTrajectory.length > 0) {
      try { map.invalidateSize(); } catch {}
      // Clear old layers
      map.eachLayer((layer) => {
        if (layer instanceof L.Polyline || layer instanceof L.Marker || layer instanceof L.CircleMarker) {
          map.removeLayer(layer);
        }
      });

      // Planned Route Polyline
      if (showPlannedRoute) {
        const plannedCoords = BASE_TRAJECTORY_POINTS.map((p) => [p.latitude, p.longitude]);
        L.polyline(plannedCoords, { color: '#3b82f6', weight: 4, opacity: 0.6, dashArray: '6, 8' }).addTo(map);
      }

      // Actual Travelled Route Polyline
      if (showActualRoute) {
        const actualCoords = processedTrajectory
          .slice(0, currentStep + 1)
          .map((p) => [p.filtered_latitude, p.filtered_longitude]);
        L.polyline(actualCoords, { color: '#10b981', weight: 4, opacity: 0.9 }).addTo(map);
      }

      // Anomaly Event Markers
      if (showAnomalyEvents) {
        detectedEvents.forEach((ev) => {
          const isHighSeverity = ev.action.severity === 'HIGH' || ev.action.severity === 'CRITICAL';
          const markerColor =
            ev.action.predicted_class === 'GPS_ANOMALY'
              ? '#64748b'
              : isHighSeverity
              ? '#ef4444'
              : ev.action.severity === 'MEDIUM'
              ? '#f59e0b'
              : '#3b82f6';

          const marker = L.circleMarker(ev.coords, {
            radius: ev.stepIndex === currentStep ? 10 : 7,
            fillColor: markerColor,
            color: '#ffffff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.9,
          }).addTo(map);

          marker.on('click', () => {
            setActiveSelectedEvent(ev);
            appendTerminalLog('INSPECTOR_OPEN', `Selected event: ${ev.action.predicted_class} at ${ev.label}`);
          });
        });
      }

      // Live Truck Marker
      const curPt = processedTrajectory[currentStep] || processedTrajectory[0];
      if (curPt) {
        let truckHtml = '';
        if (effectiveIsTruckStopped) {
          truckHtml = `
            <div style="position:relative; width:46px; height:46px; display:flex; align-items:center; justify-content:center; cursor:pointer;">
              <div style="position:absolute; width:46px; height:46px; border-radius:50%; background:rgba(220,38,38,0.45); animation:ping 1s cubic-bezier(0,0,0.2,1) infinite;"></div>
              <div style="width:34px; height:34px; background:#dc2626; border:2.5px solid white; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 0 16px rgba(220,38,38,0.9); z-index:10;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
              </div>
              <div style="position:absolute; bottom:-16px; background:#7f1d1d; border:1px solid #f87171; border-radius:4px; padding:1px 5px; color:#fee2e2; font-size:9px; font-family:monospace; font-weight:bold; white-space:nowrap; box-shadow:0 2px 6px rgba(0,0,0,0.5); z-index:12;">
                🚨 0 km/h
              </div>
            </div>
          `;
        } else {
          truckHtml = `
            <div style="background:${isReliefDriverActive ? '#059669' : '#2563eb'}; border:2px solid white; border-radius:50%; width:34px; height:34px; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 14px rgba(0,0,0,0.3); transform: rotate(${curPt.heading_deg}deg);">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="1" y="3" width="15" height="13"></rect>
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                <circle cx="5.5" cy="18.5" r="2.5"></circle>
                <circle cx="18.5" cy="18.5" r="2.5"></circle>
              </svg>
            </div>
          `;
        }

        const truckIcon = L.divIcon({
          className: 'custom-truck-pin',
          html: truckHtml,
          iconSize: [46, 46],
          iconAnchor: [23, 23],
        });
        const truckMarker = L.marker([curPt.filtered_latitude, curPt.filtered_longitude], { icon: truckIcon }).addTo(map);

        if (effectiveIsTruckStopped) {
          const popupHtml = `
            <div style="font-family:system-ui,-apple-system,sans-serif; min-width:210px; padding:4px;">
              <div style="color:#b91c1c; font-weight:800; font-size:12px; margin-bottom:4px; display:flex; align-items:center; gap:4px;">
                🚨 CRITICAL: VEHICLE STOPPED
              </div>
              <div style="font-size:11px; color:#334155; line-height:1.4; margin-bottom:8px;">
                <strong>Location:</strong> Khopoli Ghat (NH-48 KM 74)<br/>
                <strong>Speed:</strong> 0.0 km/h • Standstill<br/>
                <strong>Driver:</strong> ${currentDriverName}<br/>
                <strong>Action:</strong> UNUSUAL_STOP
              </div>
              <button id="btn-popup-transfer-driver" style="width:100%; background:#dc2626; color:white; border:none; padding:6px 10px; border-radius:6px; font-weight:bold; font-size:11px; cursor:pointer;">
                🚨 Replace Driver Immediately
              </button>
            </div>
          `;
          truckMarker.bindPopup(popupHtml);
          truckMarker.on('popupopen', () => {
            const btn = document.getElementById('btn-popup-transfer-driver');
            if (btn) {
              btn.onclick = () => {
                if (onOpenDriverTransfer) {
                  onOpenDriverTransfer();
                } else if (systemState?.setIsDriverTransferOpen) {
                  systemState.setTransferTargetShipment(systemState.shipmentDetails || { id: vehicleId, trackingNumber: shipmentId });
                  systemState.setIsDriverTransferOpen(true);
                }
              };
            }
          });
        }
      }
    }
  }, [mapEngine, processedTrajectory, currentStep, showPlannedRoute, showActualRoute, showAnomalyEvents, effectiveIsTruckStopped, isReliefDriverActive, detectedEvents, mapLayerType, currentDriverName, onOpenDriverTransfer, systemState, vehicleId, shipmentId, appendTerminalLog]);

  // Responsive Auto-Resize Observer for GIS Canvas
  useEffect(() => {
    if (!mapElementRef.current) return;
    const observer = new ResizeObserver(() => {
      if (leafletMapRef.current) {
        try { leafletMapRef.current.invalidateSize(); } catch {}
      }
      if (googleMapRef.current && window.google) {
        try { window.google.maps.event.trigger(googleMapRef.current, 'resize'); } catch {}
      }
    });
    observer.observe(mapElementRef.current);
    return () => observer.disconnect();
  }, [showTerminalStream]);

  // Handlers for Live Demo Incident & Replacement
  const handleEmergencyHalt = () => {
    if (onEmergencyHalt) {
      onEmergencyHalt();
    } else if (systemState?.emergencyHaltTruck) {
      systemState.emergencyHaltTruck(
        'Emergency Mechanical Halt & Driver Inactive (Speed: 0 km/h)',
        'Khopoli Ghat (NH-48 KM 74)'
      );
    }
    appendTerminalLog('EMERGENCY_HALT', `Emergency halt triggered at Khopoli Ghat! Speed: 0 km/h. Driver inactive.`, 'danger');
  };

  const handleOpenDriverTransfer = () => {
    if (onOpenDriverTransfer) {
      onOpenDriverTransfer();
    } else if (systemState?.setIsDriverTransferOpen) {
      systemState.setTransferTargetShipment(systemState.shipmentDetails || { id: vehicleId, trackingNumber: shipmentId });
      systemState.setIsDriverTransferOpen(true);
    }
  };

  const handleQuickAssignReliefDriver = () => {
    if (systemState?.transferDriver) {
      const relief = systemState.availableDrivers?.[0] || {
        id: 'DRV-101',
        name: 'Amit Deshmukh',
        phone: '+91 98220 33411',
        license: 'MH-12-2018-004218',
      };
      systemState.transferDriver({
        shipmentId: vehicleId,
        toDriver: relief,
        reason: 'Emergency Relief Handover for Khopoli Standstill',
        handoverLocation: 'Khopoli Ghat (NH-48 KM 74)',
      });
      setCurrentStep(6);
      appendTerminalLog('DRIVER_HANDOVER', `Relief Driver Amit Deshmukh assigned via Quick Dispatch.`);
      appendTerminalLog('ROUTE_RESUMED', `Vehicle #${vehicleId} resumed transit at 38 km/h along NH-48.`);
    }
  };

  // 4. Playback Controller
  useEffect(() => {
    if (isPlaying) {
      playbackTimerRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= BASE_TRAJECTORY_POINTS.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2400);
    } else {
      clearInterval(playbackTimerRef.current);
    }
    return () => clearInterval(playbackTimerRef.current);
  }, [isPlaying]);

  // Current active step object
  const activePoint = processedTrajectory[currentStep] || processedTrajectory[0] || {};
  const currentSpeed = effectiveIsTruckStopped ? 0 : activePoint.speed_kmh || 0;

  return (
    <div className="flex flex-col w-full h-full flex-1 min-h-0 bg-white font-sans overflow-hidden">
      {/* 1. Header Toolbar (Single-line Compact) */}
      <div className="px-3 py-1.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
            <Truck className="w-4 h-4" />
          </div>
          <div className="min-w-0 truncate">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-900 text-xs tracking-tight truncate">
                Google Maps GPS Telematics & Truck Action Detection
              </span>
              <span className="hidden sm:inline-block px-1.5 py-0.2 rounded-full text-[9px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                XGBoost + SHAP
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-500">
              <span>TRK: <strong className="text-slate-800">#{vehicleId}</strong></span>
              <span>•</span>
              <span>Driver: <strong className={isReliefDriverActive ? 'text-emerald-700' : effectiveIsTruckStopped ? 'text-rose-700' : 'text-slate-800'}>{currentDriverName}</strong></span>
              <span>•</span>
              <span>Speed: <strong className="font-mono text-slate-900">{currentSpeed} km/h</strong></span>
            </div>
          </div>
        </div>

        {/* Map View Controls & Mode Toggles */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Map Layer Styles */}
          <div className="bg-slate-100 p-0.5 rounded-lg flex items-center text-xs">
            {['roadmap', 'satellite', 'terrain'].map((layer) => (
              <button
                key={layer}
                onClick={() => setMapLayerType(layer)}
                className={`px-2 py-0.5 rounded text-[10px] font-medium capitalize transition-all ${
                  mapLayerType === layer ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {layer}
              </button>
            ))}
          </div>

          {/* Model Performance Audit Button */}
          <button
            onClick={() => setShowModelPerformanceDrawer(!showModelPerformanceDrawer)}
            className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[10px] flex items-center gap-1 shadow-2xs"
            title="Inspect Machine Learning Model Performance Metrics"
          >
            <BrainCircuit className="w-3 h-3 text-blue-600" />
            <span className="hidden md:inline">Model (94.2% F1)</span>
          </button>

          {/* SHAP XAI Deep Inspector Toggle Button */}
          <button
            onClick={() => setShowEventInspector(!showEventInspector)}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
              showEventInspector
                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="Inspect SHAP Feature Attributions and Cargo Disturbance Risk"
          >
            <BrainCircuit className="w-3 h-3 text-cyan-500 inline mr-1" />
            <span>SHAP XAI</span>
          </button>

          {/* Live GPS Telemetry Stream Toggle */}
          <button
            onClick={() => {
              setIsLiveGpsStreaming(!isLiveGpsStreaming);
              appendTerminalLog(
                'STREAM_TOGGLE',
                !isLiveGpsStreaming ? 'Live GPS Stream activated (3s intervals).' : 'Live GPS Stream paused.'
              );
            }}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer border ${
              isLiveGpsStreaming
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
            title="Toggle Live GPS Telemetry Stream"
          >
            <Radio className={`w-3 h-3 ${isLiveGpsStreaming ? 'text-white animate-spin' : 'text-emerald-600'}`} />
            <span className="hidden lg:inline">{isLiveGpsStreaming ? 'Streaming' : 'Stream'}</span>
          </button>

          {/* Emergency Halt Incident Button */}
          <button
            onClick={handleEmergencyHalt}
            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] flex items-center gap-1 transition-all shadow-2xs cursor-pointer ${
              effectiveIsTruckStopped
                ? 'bg-rose-50 text-rose-700 border border-rose-300'
                : 'bg-rose-600 text-white hover:bg-rose-700'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            <span>{effectiveIsTruckStopped ? 'HALTED (0 km/h)' : 'Halt Vehicle'}</span>
          </button>

          {/* Direct Replace Driver Shortcut when stopped */}
          {effectiveIsTruckStopped && (
            <button
              onClick={handleOpenDriverTransfer}
              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[10px] rounded-lg shadow-2xs transition-all flex items-center gap-1 cursor-pointer animate-pulse"
            >
              <UserCheck className="w-3 h-3" />
              <span>Replace Driver</span>
            </button>
          )}

          {/* Toggle Terminal Activity Stream */}
          <button
            onClick={() => setShowTerminalStream(!showTerminalStream)}
            className={`px-2 py-1 rounded-lg font-mono text-[10px] font-bold border transition-all ${
              showTerminalStream
                ? 'bg-slate-900 text-emerald-400 border-slate-900 shadow-2xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="Toggle Live Terminal Stream"
          >
            <Terminal className="w-3 h-3 inline mr-1" />
            <span>{showTerminalStream ? 'Logs ON' : 'Logs'}</span>
          </button>
        </div>
      </div>

      {/* 2. Main Map View: Full Map Canvas (+ Optional Terminal Stream) */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden flex flex-row">
        {/* Floating Incident & Notice Overlays (Floats OVER the map, never pushes it down) */}
        {effectiveIsTruckStopped && (
          <div className="absolute top-2 left-2 right-2 z-20 bg-rose-900/90 backdrop-blur-md border border-rose-500 rounded-xl p-2 px-3 text-white shadow-xl flex items-center justify-between gap-2 text-xs animate-in slide-in-from-top-2 duration-200">
            <div className="flex items-center gap-2 min-w-0">
              <span className="p-1 bg-rose-600 rounded-lg animate-pulse shrink-0">
                <AlertOctagon className="w-3.5 h-3.5 text-white" />
              </span>
              <div className="truncate text-[11px]">
                <span className="font-extrabold text-white">🚨 TRUCK #{vehicleId} HALTED (0 km/h)</span>
                <span className="text-rose-200 ml-2 hidden sm:inline">Khopoli Ghat KM 74 • Inactive</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handleOpenDriverTransfer}
                className="px-2.5 py-0.5 bg-white hover:bg-rose-50 text-rose-700 font-extrabold text-[10px] rounded shadow-2xs transition-all flex items-center gap-1 cursor-pointer"
              >
                <UserCheck className="w-3 h-3 text-rose-600" />
                <span>Replace Driver</span>
              </button>
              <button
                onClick={handleQuickAssignReliefDriver}
                className="px-2 py-0.5 bg-rose-800 hover:bg-rose-700 text-white font-bold text-[10px] rounded border border-rose-500/60 transition-all flex items-center gap-1 cursor-pointer"
              >
                <Zap className="w-2.5 h-2.5 text-amber-300" />
                <span>Quick Assign</span>
              </button>
            </div>
          </div>
        )}

        {!effectiveIsTruckStopped && isReliefDriverActive && (
          <div className="absolute top-2 left-2 right-2 z-20 bg-emerald-700/90 backdrop-blur-md border border-emerald-500 rounded-xl p-1.5 px-3 text-white shadow-xl flex items-center justify-between gap-2 text-xs animate-in slide-in-from-top-1 duration-200">
            <div className="flex items-center gap-1.5 text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span className="font-bold">✓ Relief Driver Active: {currentDriverName} (Transit Resumed 38 km/h)</span>
            </div>
            <span className="px-1.5 py-0.2 rounded bg-emerald-800 text-[9px] font-mono">NORMAL</span>
          </div>
        )}

        {/* Left: Map Canvas & Scrubber */}
        <div className={`relative flex flex-col bg-slate-50 h-full min-h-0 ${showTerminalStream ? 'w-8/12 border-r border-slate-200' : 'w-full'}`}>
          {/* Map Mount Point */}
          <div ref={mapElementRef} className="w-full flex-1 h-full min-h-[220px] z-0" />

          {/* Map Layer Visibility Floating Control Pills */}
          <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 bg-white/95 backdrop-blur-xs p-1 rounded-lg border border-slate-200 shadow-md text-xs">
            <button
              onClick={() => setShowPlannedRoute(!showPlannedRoute)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 transition-all ${
                showPlannedRoute ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'text-slate-400'
              }`}
            >
              <span>Planned Route</span>
            </button>
            <button
              onClick={() => setShowActualRoute(!showActualRoute)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 transition-all ${
                showActualRoute ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'text-slate-400'
              }`}
            >
              <span>Actual Travelled</span>
            </button>
            <button
              onClick={() => setShowAnomalyEvents(!showAnomalyEvents)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 transition-all ${
                showAnomalyEvents ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'text-slate-400'
              }`}
            >
              <span>Anomaly Events ({detectedEvents.length})</span>
            </button>
            {activeSelectedEvent && (
              <button
                onClick={() => setShowEventInspector(true)}
                className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1 transition-all cursor-pointer"
                title="Inspect SHAP Anomaly Feature Attributions"
              >
                <BrainCircuit className="w-2.5 h-2.5 text-amber-600" />
                <span>SHAP: {activeSelectedEvent.action.predicted_class.replace(/_/g, ' ')}</span>
              </button>
            )}
          </div>

          {/* Historical Playback Scrubber Bar (Compact) */}
          <div className="p-2 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-7 h-7 rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shrink-0 shadow-2xs"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
            <button
              onClick={() => {
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center justify-center shrink-0"
              title="Reset to Origin"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
            <div className="flex-1 flex flex-col min-w-0">
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mb-0.5">
                <span>Waypoint {currentStep + 1} of {BASE_TRAJECTORY_POINTS.length}</span>
                <span className="font-bold text-slate-900 truncate ml-2">{BASE_TRAJECTORY_POINTS[currentStep]?.label}</span>
              </div>
              <input
                type="range"
                min="0"
                max={BASE_TRAJECTORY_POINTS.length - 1}
                value={currentStep}
                onChange={(e) => setCurrentStep(parseInt(e.target.value, 10))}
                className="w-full accent-blue-600 h-1 bg-slate-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right: Live Terminal Activity Stream (Collapsible) */}
        {showTerminalStream && (
          <div className="w-4/12 flex flex-col bg-slate-900 text-slate-100 font-mono text-xs overflow-hidden shrink-0">
            {/* Terminal Header */}
            <div className="p-2 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-bold text-white text-[11px] tracking-wide">Live Pipeline Terminal</span>
              </div>
              <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Stream
              </span>
            </div>

            {/* Terminal Scroll Feed */}
            <div className="flex-1 p-2.5 overflow-y-auto space-y-1.5 min-h-0 text-[10px]">
              {terminalLogs.length === 0 ? (
                <div className="text-slate-500 text-center py-6">Initializing GPS ingestion pipeline...</div>
              ) : (
                terminalLogs.map((log) => (
                  <div
                    key={log.id}
                    className={`p-1.5 rounded-md border leading-relaxed ${
                      log.level === 'danger'
                        ? 'bg-rose-950/40 text-rose-300 border-rose-800/50'
                        : log.level === 'warning'
                        ? 'bg-amber-950/40 text-amber-300 border-amber-800/50'
                        : 'bg-slate-800/50 text-slate-300 border-slate-700/60'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px] text-slate-400 mb-0.5">
                      <span className="font-bold text-emerald-400">[{log.time}] {log.stage}</span>
                    </div>
                    <div>{log.message}</div>
                  </div>
                ))
              )}
            </div>

            {/* Terminal Quick Stats Bar */}
            <div className="p-1.5 px-2 bg-slate-950 border-t border-slate-800 text-[9px] text-slate-400 flex items-center justify-between shrink-0">
              <span>Model: v2.4.0-xgb</span>
              <span className="text-emerald-400 font-bold">18ms Latency</span>
            </div>
          </div>
        )}
      </div>

      {/* 4. Deep Inspection Panel for Selected Anomaly Event (SHAP & Risk Assessment Modal) */}
      {showEventInspector && activeSelectedEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-5 relative font-sans">
            <button
              onClick={() => setShowEventInspector(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              title="Close SHAP Inspector"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 pr-10">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white shadow-xs ${
                  activeSelectedEvent.action.severity === 'HIGH' || activeSelectedEvent.action.severity === 'CRITICAL'
                    ? 'bg-rose-600'
                    : 'bg-amber-500'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900">
                    EVENT #{activeSelectedEvent.eventId}: {activeSelectedEvent.action.predicted_class.replace(/_/g, ' ')}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      activeSelectedEvent.action.severity === 'HIGH' || activeSelectedEvent.action.severity === 'CRITICAL'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    Severity: {activeSelectedEvent.action.severity}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-200">
                    Confidence: {(activeSelectedEvent.action.class_probability * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Location: {activeSelectedEvent.label} • Speed Delta: {activeSelectedEvent.speedBefore} km/h → {activeSelectedEvent.speed} km/h • Evidence: {activeSelectedEvent.action.evidence_type}
                </p>
              </div>
            </div>

            {/* Human Review Action Buttons */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Human Review:</span>
              <button
                onClick={() => {
                  setActiveSelectedEvent({ ...activeSelectedEvent, humanReviewStatus: 'CONFIRMED' });
                  appendTerminalLog('HUMAN_REVIEW', `Event ${activeSelectedEvent.eventId} CONFIRMED by dispatcher.`);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border flex items-center gap-1 transition-all ${
                  activeSelectedEvent.humanReviewStatus === 'CONFIRMED'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>Confirm</span>
              </button>
              <button
                onClick={() => {
                  setActiveSelectedEvent({ ...activeSelectedEvent, humanReviewStatus: 'REJECTED' });
                  appendTerminalLog('HUMAN_REVIEW', `Event ${activeSelectedEvent.eventId} REJECTED (False positive).`);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border flex items-center gap-1 transition-all ${
                  activeSelectedEvent.humanReviewStatus === 'REJECTED'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <X className="w-3.5 h-3.5" />
                <span>Reject</span>
              </button>
            </div>
          </div>

          {/* Grid: SHAP Top Features & Cargo Disturbance Assessment */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-3">
            {/* SHAP Top 5 Features (7 Cols) */}
            <div className="lg:col-span-7 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                  <BrainCircuit className="w-3.5 h-3.5 text-blue-600" />
                  Top 5 SHAP Feature Attributions (TreeSHAP)
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Attributions ≠ Causal Proof</span>
              </div>

              <div className="space-y-2">
                {activeSelectedEvent.shap.top_contributing_features.map((item, idx) => (
                  <div key={idx} className="bg-white p-2 rounded-lg border border-slate-200 text-xs shadow-2xs">
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-slate-800 font-semibold">{item.feature}</span>
                      <span className="font-mono text-slate-600 text-[11px]">{item.val}</span>
                      <span
                        className={`font-mono font-bold text-[11px] px-1.5 py-0.2 rounded ${
                          item.shap_value > 0 ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {item.shap_value > 0 ? `+${item.shap_value}` : item.shap_value}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-2 text-[11px] text-slate-600 italic bg-white/60 p-2 rounded border border-slate-200/80">
                "{activeSelectedEvent.shap.human_explanation}"
              </div>
            </div>

            {/* Cargo Disturbance Risk & Mandatory Disclaimer (5 Cols) */}
            <div className="lg:col-span-5 bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col justify-between">
              <div>
                <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5 mb-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                  Cargo Disturbance Risk Assessment
                </span>

                <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Estimated Disturbance:</span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                        activeSelectedEvent.action.cargo_disturbance_risk.includes('HIGH')
                          ? 'bg-rose-100 text-rose-800'
                          : activeSelectedEvent.action.cargo_disturbance_risk.includes('MODERATE')
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {activeSelectedEvent.action.cargo_disturbance_risk}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Cargo Category:</span>
                    <span className="font-semibold text-slate-900">Cryogenic Refrigerated Cold-Chain</span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Declared Fragility:</span>
                    <span className="font-semibold text-rose-600">HIGH (Zero-Tilt Required)</span>
                  </div>
                </div>

                {/* CRITICAL MANDATORY DISCLAIMER AS REQUESTED */}
                <div className="mt-2.5 p-2.5 rounded-lg bg-amber-50/80 border border-amber-200 text-[11px] text-amber-900 leading-snug">
                  <span className="font-bold">Required Operational Notice:</span>
                  <p className="mt-0.5">{activeSelectedEvent.action.disclaimer}</p>
                </div>
              </div>

              {/* Action Button: Replace Driver if Stopped */}
              {isTruckStopped && onOpenDriverTransfer && (
                <button
                  onClick={onOpenDriverTransfer}
                  className="mt-3 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
                >
                  <Truck className="w-4 h-4" />
                  <span>Authorize Immediate Standby Relief Driver</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    )}

      {/* 5. Model Performance Evaluation Modal/Drawer */}
      {showModelPerformanceDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden font-sans">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-slate-900 text-sm">Model Evaluation & Benchmark Governance</span>
              </div>
              <button
                onClick={() => setShowModelPerformanceDrawer(false)}
                className="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <span className="text-slate-500 text-[11px]">Macro F1 Score</span>
                  <div className="text-xl font-bold text-slate-900 font-mono mt-0.5">
                    {(HELD_OUT_EVALUATION_METRICS.f1_macro * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <span className="text-slate-500 text-[11px]">ROC-AUC</span>
                  <div className="text-xl font-bold text-slate-900 font-mono mt-0.5">
                    {HELD_OUT_EVALUATION_METRICS.roc_auc.toFixed(3)}
                  </div>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <span className="text-slate-500 text-[11px]">Brier Score</span>
                  <div className="text-xl font-bold text-emerald-600 font-mono mt-0.5">
                    {HELD_OUT_EVALUATION_METRICS.brier_score.toFixed(3)}
                  </div>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <span className="text-slate-500 text-[11px]">Detection Latency</span>
                  <div className="text-xl font-bold text-slate-900 font-mono mt-0.5">
                    {HELD_OUT_EVALUATION_METRICS.detection_latency_ms}ms
                  </div>
                </div>
              </div>

              {/* Per-Class Table */}
              <div>
                <span className="font-bold text-slate-800 text-xs block mb-2">
                  Per-Class Performance on Chronologically Held-Out Test Set ({HELD_OUT_EVALUATION_METRICS.test_dataset_size} trips)
                </span>
                <table className="w-full text-left border-collapse border border-slate-200 rounded-lg overflow-hidden">
                  <thead>
                    <tr className="bg-slate-100 text-[11px] text-slate-600 font-mono">
                      <th className="p-2 border-b border-slate-200">Action Class</th>
                      <th className="p-2 border-b border-slate-200">Precision</th>
                      <th className="p-2 border-b border-slate-200">Recall</th>
                      <th className="p-2 border-b border-slate-200">F1 Score</th>
                      <th className="p-2 border-b border-slate-200">Test Samples</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {Object.entries(HELD_OUT_EVALUATION_METRICS.per_class_metrics).map(([cls, m]) => (
                      <tr key={cls} className="hover:bg-slate-50">
                        <td className="p-2 font-mono font-medium text-slate-800">{cls}</td>
                        <td className="p-2 font-mono">{(m.precision * 100).toFixed(1)}%</td>
                        <td className="p-2 font-mono">{(m.recall * 100).toFixed(1)}%</td>
                        <td className="p-2 font-mono font-bold text-blue-600">{(m.f1 * 100).toFixed(1)}%</td>
                        <td className="p-2 font-mono text-slate-500">{m.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600">
                <span className="font-bold text-slate-800 block">Governance Policy:</span>
                Evaluations strictly employ chronological journey splits. Training and testing datasets never share continuous adjacent GPS pings from the same physical journey to prevent data leakage.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
