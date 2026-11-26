import React, { useState } from 'react';
import {
  X,
  Truck,
  User,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Phone,
  MapPin,
  Clock,
  Award,
  Lock,
  Fuel,
  Gauge,
  Sparkles,
  FileText,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useSystemState } from '../../context/SystemStateContext';

export function DriverTransferModal() {
  const {
    isDriverTransferOpen,
    setIsDriverTransferOpen,
    transferTargetShipment,
    shipmentDetails,
    availableDrivers = [],
    transferDriver,
    isTruckStopped,
  } = useSystemState();

  const activeShipment = transferTargetShipment || shipmentDetails || {
    id: 'TRK-4587',
    vehicle: 'MH-12-AB-4587',
    driver: 'Rajesh Kumar',
    driverPhone: '+91 98230 45871',
    carrier: 'FastLogix Express',
    currentLocation: 'Khopoli Ghat (NH-48 KM 74)',
    routeProgress: 45,
  };

  // Selected replacement driver (defaults to first available: Amit Deshmukh)
  const [selectedDriverId, setSelectedDriverId] = useState(
    availableDrivers[0]?.id || 'DRV-101'
  );

  const selectedDriver =
    availableDrivers.find((d) => d.id === selectedDriverId) ||
    availableDrivers[0] || {
      name: 'Amit Deshmukh',
      phone: '+91 98220 33411',
      license: 'MH-12-2018-004218 (CDL-A Heavy)',
      station: 'Khopoli Express Interchange (NH-48 KM 74)',
      rating: 4.92,
      safeTrips: 1240,
    };

  // Handover Reason
  const [transferReason, setTransferReason] = useState(
    isTruckStopped
      ? 'Emergency Breakdown & Driver Replacement (Vehicle Stopped on GPS)'
      : 'Shift Rotation / Hours of Service (HOS) limit'
  );

  // Handover Waypoint
  const [handoverLocation, setHandoverLocation] = useState(
    'Khopoli Ghat Waypoint (NH-48 KM 74)'
  );

  // Pre-Handover Telemetry Checklist states
  const [checklist, setChecklist] = useState({
    sealIntact: true,
    hosVerified: true,
    odometerLogged: true,
    tempOptimal: true,
    fuelChecked: true,
  });

  const [isExecuting, setIsExecuting] = useState(false);

  if (!isDriverTransferOpen) return null;

  const handleToggleCheck = (key) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleExecuteTransfer = async () => {
    setIsExecuting(true);
    await transferDriver({
      shipmentId: activeShipment.id || 'TRK-4587',
      fromDriver: activeShipment.driver || 'Rajesh Kumar',
      toDriver: selectedDriver,
      reason: transferReason,
      handoverLocation,
    });

    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#7C3AED', '#2563EB', '#10B981'],
    });

    setIsExecuting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className={`p-5 text-white flex items-center justify-between shrink-0 ${
          isTruckStopped
            ? 'bg-gradient-to-r from-rose-900 via-red-900 to-slate-900'
            : 'bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-md ${
              isTruckStopped
                ? 'bg-rose-500/30 border border-rose-400/40 text-rose-200'
                : 'bg-purple-500/30 border border-purple-400/40 text-purple-200'
            }`}>
              <RefreshCw className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base tracking-tight text-white">
                  {isTruckStopped
                    ? '🚨 Emergency Driver Replacement & Relief Handover'
                    : 'Driver Handover & Custody Transfer'}
                </h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  isTruckStopped
                    ? 'bg-rose-500/20 text-rose-300 border-rose-400/30'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                }`}>
                  {isTruckStopped ? 'INCIDENT ACTIVE' : 'Live Dispatch'}
                </span>
              </div>
              <p className="text-xs text-purple-200/80 mt-0.5">
                Truck #{activeShipment.id} ({activeShipment.vehicle}) • {activeShipment.carrier}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsDriverTransferOpen(false)}
            className="p-2 rounded-xl text-purple-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-slate-800">
          {/* EMERGENCY INCIDENT ALERT BANNER */}
          {isTruckStopped && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center gap-3 text-rose-900 shadow-2xs">
              <div className="p-2 bg-rose-600 rounded-xl text-white shrink-0 animate-pulse">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <span className="font-extrabold block text-sm text-rose-950">
                  Critical Telemetry Incident: Vehicle Halted (0 km/h)
                </span>
                Truck #{activeShipment.id} has stopped at Khopoli Ghat. Driver {activeShipment.driver || 'Rajesh Kumar'} is inactive / emergency relief required. Authorizing replacement will immediately assign the standby pilot and resume GPS route transit.
              </div>
            </div>
          )}
          {/* STEP 1: CURRENT DRIVER TO NEW DRIVER COMPARISON */}
          <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
            {/* Outgoing Pilot */}
            <div className="md:col-span-5 p-4 rounded-2xl border border-slate-200 bg-slate-50/80 flex flex-col justify-between h-full">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                  Current Pilot (Outgoing)
                </span>
                <div className="flex items-center gap-3 mt-2">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
                    alt="Current Driver"
                    className="w-12 h-12 rounded-full object-cover border-2 border-purple-200 shadow-2xs"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 leading-tight">
                      {activeShipment.driver || 'Rajesh Kumar'}
                    </h4>
                    <span className="text-xs font-mono text-slate-500 block mt-0.5">
                      {activeShipment.driverPhone || '+91 98230 45871'}
                    </span>
                    <span className="inline-block mt-1 text-[10px] font-semibold text-purple-700 bg-purple-100/70 px-2 py-0.5 rounded">
                      CDL Class A • In-Transit
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-200/70 text-[11px] text-slate-500 flex items-center justify-between">
                <span>Active Drive Time:</span>
                <span className="font-bold text-amber-600 font-mono">4h 45m (HOS Near Limit)</span>
              </div>
            </div>

            {/* Transfer Arrow Icon */}
            <div className="md:col-span-1 flex items-center justify-center">
              <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center shadow-xs">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            {/* Incoming / Replacement Pilot */}
            <div className="md:col-span-5 p-4 rounded-2xl border-2 border-purple-400 bg-purple-50/40 flex flex-col justify-between h-full shadow-xs">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-700 block mb-1">
                  Receiving Pilot (Incoming)
                </span>
                <div className="flex items-center gap-3 mt-2">
                  <img
                    src={selectedDriver.avatar}
                    alt={selectedDriver.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-purple-500 shadow-xs"
                  />
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm text-slate-900 leading-tight truncate">
                      {selectedDriver.name}
                    </h4>
                    <span className="text-xs font-mono text-slate-600 block mt-0.5">
                      {selectedDriver.phone}
                    </span>
                    <span className="inline-block mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      ★ {selectedDriver.rating} ({selectedDriver.safeTrips} safe trips)
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-purple-200 text-[11px] text-slate-600 flex items-center justify-between">
                <span>Stationed At:</span>
                <span className="font-bold text-purple-900 truncate max-w-[150px]">
                  {selectedDriver.station}
                </span>
              </div>
            </div>
          </div>

          {/* STEP 2: SELECT RECEIVING DRIVER ROSTER */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-2">
              Select Certified Replacement Driver:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {availableDrivers.map((driver) => {
                const isSelected = driver.id === selectedDriverId;
                return (
                  <div
                    key={driver.id}
                    onClick={() => setSelectedDriverId(driver.id)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? 'border-purple-600 bg-purple-50/80 shadow-xs ring-2 ring-purple-500/20'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <img
                      src={driver.avatar}
                      alt={driver.name}
                      className="w-10 h-10 rounded-full object-cover border border-slate-200"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900 truncate">
                          {driver.name}
                        </span>
                        <span className="text-[10px] font-bold text-amber-600">
                          ★ {driver.rating}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono truncate">
                        {driver.distanceToTruck}
                      </div>
                      <div className="text-[9px] text-purple-700 font-semibold truncate mt-0.5">
                        {driver.license}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* STEP 3: HANDOVER REASON & LOCATION */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Handover Reason:
              </label>
              <select
                value={transferReason}
                onChange={(e) => setTransferReason(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              >
                <option value="Shift Rotation / Hours of Service (HOS) limit">
                  Shift Rotation / Hours of Service (HOS) limit
                </option>
                <option value="Driver Fatigue & Medical Precaution">
                  Driver Fatigue & Medical Precaution
                </option>
                <option value="Ghat Terrain & Severe Weather Relief Driver">
                  Ghat Terrain & Severe Weather Relief Driver
                </option>
                <option value="Urgent Relay Acceleration Protocol">
                  Urgent Relay Acceleration Protocol
                </option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Handover Waypoint / Location:
              </label>
              <select
                value={handoverLocation}
                onChange={(e) => setHandoverLocation(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              >
                <option value="Khopoli Ghat Waypoint (NH-48 KM 74)">
                  Khopoli Ghat Waypoint (NH-48 KM 74)
                </option>
                <option value="Lonavala Expressway Transit Hub (KM 88)">
                  Lonavala Expressway Transit Hub (KM 88)
                </option>
                <option value="Talegaon Toll Plaza Staging Bay">
                  Talegaon Toll Plaza Staging Bay
                </option>
                <option value="Pune Hub Inbound Dock Gate 01">
                  Pune Hub Inbound Dock Gate 01
                </option>
              </select>
            </div>
          </div>

          {/* STEP 4: PRE-HANDOVER TELEMETRY & SECURITY VERIFICATION CHECKLIST */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Pre-Handover Telemetry & Custody Inspection Checklist
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                All Systems Normal
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.sealIntact}
                  onChange={() => handleToggleCheck('sealIntact')}
                  className="rounded text-purple-600 focus:ring-purple-500 w-4 h-4"
                />
                <span className="text-slate-700">Cargo Seal #8F4A1 Tamper-Proof Intact</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.hosVerified}
                  onChange={() => handleToggleCheck('hosVerified')}
                  className="rounded text-purple-600 focus:ring-purple-500 w-4 h-4"
                />
                <span className="text-slate-700">Digital Tachograph & HOS Verified</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.odometerLogged}
                  onChange={() => handleToggleCheck('odometerLogged')}
                  className="rounded text-purple-600 focus:ring-purple-500 w-4 h-4"
                />
                <span className="text-slate-700">Odometer Log: 48,219 km Recorded</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.tempOptimal}
                  onChange={() => handleToggleCheck('tempOptimal')}
                  className="rounded text-purple-600 focus:ring-purple-500 w-4 h-4"
                />
                <span className="text-slate-700">Cargo Temp: 21.4°C (Normal)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-5 border-t border-slate-100 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-purple-600" />
            <span>Cryptographic Handover Token: <b>OTP-7842-LOCK</b></span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsDriverTransferOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              onClick={handleExecuteTransfer}
              disabled={isExecuting}
              className={`px-5 py-2.5 text-xs font-bold text-white active:scale-95 rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 ${
                isTruckStopped
                  ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/30'
                  : 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/25'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isExecuting ? 'animate-spin' : ''}`} />
              <span>
                {isTruckStopped
                  ? '⚡ Authorize Immediate Driver Replacement & Resume Route'
                  : 'Authorize & Execute Driver Handover'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
