import React, { useState } from 'react';
import {
  Package,
  QrCode,
  Scan,
  LogOut,
  Building,
  User,
  ChevronDown,
  RefreshCw,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';

export function WorkerHeader() {
  const {
    currentUser,
    customerProfile,
    logout,
    setCurrentRole,
    setIsScannerOpen,
    advanceNextTask,
    fetchAllData,
    isFetching,
  } = useSystemState();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const avatarUrl =
    currentUser?.avatar ||
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80';

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4 sticky top-0 z-30 shadow-2xs select-none">
      {/* Brand Identity */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
          <Package className="w-5 h-5" />
        </div>
        <div>
          <div className="font-bold text-slate-900 text-sm tracking-tight leading-tight">Distributive Covering</div>
          <div className="font-medium text-slate-600 text-xs tracking-tight leading-tight">
            Warehouse Operations • Pune Hub Dock 1
          </div>
        </div>
      </div>

      {/* Middle Tools */}
      <div className="hidden md:flex items-center gap-3">
        <button
          onClick={() => setIsScannerOpen(true)}
          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Scan className="w-4 h-4" />
          <span>Launch Barcode Scanner</span>
        </button>

        <button
          onClick={advanceNextTask}
          className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Clock className="w-4 h-4" />
          <span>Advance Next Pick Task</span>
        </button>

        <button
          onClick={fetchAllData}
          disabled={isFetching}
          className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          title="Refresh task queue"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin text-blue-600' : ''}`} />
        </button>
      </div>

      {/* Right: Worker Profile Dropdown */}
      <div className="relative">
        <button
          onClick={() => setIsProfileOpen(!isProfileOpen)}
          className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all cursor-pointer text-left shadow-2xs"
        >
          <img
            src={avatarUrl}
            alt="Rohit Kumar"
            className="w-7 h-7 rounded-full object-cover border border-slate-200"
          />
          <div className="hidden sm:block text-left">
            <div className="text-xs font-bold text-slate-900 leading-tight">Rohit Kumar</div>
            <div className="text-[10px] text-slate-500 font-medium leading-tight">(Warehouse Worker)</div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </button>

        {isProfileOpen && (
          <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-2 text-xs animate-in fade-in zoom-in-95 duration-150">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 mb-2">
              <div className="font-bold text-slate-900">Rohit Kumar</div>
              <div className="text-[11px] text-slate-500">rohit@warehouse.io</div>
              <div className="text-[10px] text-slate-700 font-semibold mt-0.5">
                Station: Dock 1 & Aisle A1 • Badge: WRK-102
              </div>
            </div>

            <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Switch Perspective
            </div>

            <div className="space-y-1">
              <button
                onClick={() => {
                  setCurrentRole('admin');
                  setIsProfileOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors text-left cursor-pointer"
              >
                <Building className="w-4 h-4 text-blue-600" />
                <div>
                  <div className="font-semibold text-xs">Switch to Main Admin Platform</div>
                  <div className="text-[10px] text-slate-500">View central telemetry & disruptions</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setCurrentRole('customer');
                  setIsProfileOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors text-left cursor-pointer"
              >
                <User className="w-4 h-4 text-emerald-600" />
                <div>
                  <div className="font-semibold text-xs">Switch to Customer Portal ({customerProfile?.name || 'Praveen'})</div>
                  <div className="text-[10px] text-slate-500">Photo capture, evidence & orders</div>
                </div>
              </button>
            </div>

            <div className="border-t border-slate-100 mt-2 pt-2">
              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  logout();
                }}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold rounded-xl transition-colors cursor-pointer border border-rose-200"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600" />
                <span>Sign Out / Switch User ID</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

