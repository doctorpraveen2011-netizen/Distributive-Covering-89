import React from 'react';
import { Truck, MapPin, Clock, User, ShieldAlert, ArrowRight, ShieldCheck } from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';

export function ShipmentDetailsCard({ compact = false }) {
  const {
    shipmentDetails,
    setActiveTrackingShipment,
    setIsDriverTransferOpen,
    setTransferTargetShipment,
    isTruckStopped,
  } = useSystemState();

  const isDelayed = shipmentDetails.status.toLowerCase().includes('delayed') || isTruckStopped;

  if (compact) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-2xs flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center">
                <Truck className="w-3.5 h-3.5" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">
                  Truck #{shipmentDetails.id}
                </span>
                <span
                  className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                    isTruckStopped
                      ? 'bg-rose-100 text-rose-700 border border-rose-300 animate-pulse font-bold'
                      : isDelayed
                      ? 'bg-red-50 text-red-600 border border-red-200'
                      : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                  }`}
                >
                  {isTruckStopped ? '🚨 STOPPED' : shipmentDetails.status}
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                setTransferTargetShipment(shipmentDetails);
                setIsDriverTransferOpen(true);
              }}
              className={`px-2 py-0.5 text-[10px] font-bold rounded transition-colors cursor-pointer flex items-center gap-1 ${
                isTruckStopped
                  ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                  : 'text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200'
              }`}
            >
              <span>{isTruckStopped ? '⚡ Replace Driver' : '⇄ Transfer'}</span>
            </button>
          </div>

          {/* Key Telemetry Grid */}
          <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
            <div>
              <span className="text-slate-400 block text-[10px]">Driver</span>
              <span className="font-semibold text-slate-800 truncate block">
                {shipmentDetails.driver}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Vehicle</span>
              <span className="font-mono text-slate-800 font-medium truncate block">
                {shipmentDetails.vehicle}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Current Location</span>
              <span className="font-semibold text-slate-800 truncate block">
                {shipmentDetails.currentLocation}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">ETA</span>
              <span className={`font-bold truncate block ${isDelayed ? 'text-red-600' : 'text-emerald-600'}`}>
                {shipmentDetails.eta}
              </span>
            </div>
          </div>

          {/* Route Progress Bar */}
          <div className="mt-2">
            <div className="flex items-center justify-between text-[10px] mb-1">
              <span className="text-slate-500">Route Progress</span>
              <span className="font-bold text-slate-900">{shipmentDetails.routeProgress}%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isDelayed ? 'bg-amber-500' : 'bg-blue-600'
                }`}
                style={{ width: `${shipmentDetails.routeProgress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-2">
          <button
            onClick={() => setActiveTrackingShipment(shipmentDetails)}
            className="w-full py-1 text-[11px] font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>Live Action Tracker & Telematics</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium">Shipment Details</span>
              <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                Truck #{shipmentDetails.id}
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                    isTruckStopped
                      ? 'bg-rose-100 text-rose-700 border border-rose-300 animate-pulse font-bold'
                      : isDelayed
                      ? 'bg-red-50 text-red-600 border border-red-200'
                      : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                  }`}
                >
                  {isTruckStopped ? '🚨 STOPPED (0 km/h)' : shipmentDetails.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Key Telemetry Grid */}
        <div className="mt-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              Driver:
            </span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                {shipmentDetails.driver}
                {(shipmentDetails.driver || '').includes('Amit Deshmukh') && (
                  <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">
                    Relief Active
                  </span>
                )}
              </span>
              <button
                onClick={() => {
                  setTransferTargetShipment(shipmentDetails);
                  setIsDriverTransferOpen(true);
                }}
                title={isTruckStopped ? 'Replace Inactive Driver Immediately' : 'Transfer Driver / Custody Handover'}
                className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
                  isTruckStopped
                    ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs animate-pulse'
                    : 'text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200'
                }`}
              >
                <span>{isTruckStopped ? '⚡ Replace Driver' : '⇄ Transfer'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-slate-400" />
              Vehicle:
            </span>
            <span className="font-mono font-medium text-slate-800">{shipmentDetails.vehicle}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500">Carrier:</span>
            <span className="font-semibold text-slate-800">{shipmentDetails.carrier}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              Current Location:
            </span>
            <span className="font-semibold text-slate-800">{shipmentDetails.currentLocation}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500">Last Update:</span>
            <span className="text-slate-500 font-mono text-[11px]">{shipmentDetails.lastUpdate}</span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-100">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              ETA:
            </span>
            <span className={`font-bold ${isDelayed ? 'text-red-600' : 'text-emerald-600'}`}>
              {shipmentDetails.eta}
            </span>
          </div>
        </div>

        {/* Route Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-600">Route Progress</span>
            <span className="font-bold text-slate-900">{shipmentDetails.routeProgress}%</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isDelayed ? 'bg-amber-500' : 'bg-blue-600'
              }`}
              style={{ width: `${shipmentDetails.routeProgress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Actions: View Full Tracking & Transfer Driver */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
        <button
          onClick={() => setActiveTrackingShipment(shipmentDetails)}
          className="flex-1 py-2 px-3 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>View Full Tracking</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => {
            setTransferTargetShipment(shipmentDetails);
            setIsDriverTransferOpen(true);
          }}
          className="py-2 px-3 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          title="Transfer shipment custody to another driver"
        >
          <span>⇄ Transfer Driver</span>
        </button>
      </div>
    </div>
  );
}

