import React, { useState } from 'react';
import { X, Scan, QrCode, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import confetti from 'canvas-confetti';

export function BarcodeScannerModal() {
  const { isScannerOpen, setIsScannerOpen, verifyBarcodeScan } = useSystemState();
  const [inputCode, setInputCode] = useState('');
  const [scanResult, setScanResult] = useState(null);

  if (!isScannerOpen) return null;

  const quickCodes = [
    { label: 'Laptop 15" (TK-001)', code: 'BC-89012345005' },
    { label: 'Paracetamol (TK-004)', code: 'BC-89012345001' },
    { label: 'LED Bulb (TK-002)', code: 'BC-89012345002' },
    { label: 'Pallet Manifest (TK-003)', code: 'BC-89012345099' },
  ];

  const handleScan = (codeToVerify) => {
    const code = codeToVerify || inputCode;
    if (!code) return;

    const res = verifyBarcodeScan(code);
    setScanResult(res);

    if (res.success) {
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.6 },
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Scan className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-800">Warehouse Optical Scanner</div>
              <div className="text-[11px] text-slate-500">Barcode & QR Verification Terminal</div>
            </div>
          </div>
          <button
            onClick={() => setIsScannerOpen(false)}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Viewfinder Graphic */}
        <div className="p-6 flex flex-col items-center justify-center bg-slate-900 text-white relative overflow-hidden">
          {/* Laser beam animation */}
          <div className="absolute inset-x-8 top-12 h-0.5 bg-red-500 shadow-[0_0_10px_#ef4444] animate-bounce"></div>

          {/* Target box */}
          <div className="w-48 h-36 border-2 border-emerald-400/80 rounded-xl relative flex items-center justify-center bg-emerald-950/20 backdrop-blur-2xs">
            <QrCode className="w-20 h-20 text-emerald-400/70" />
            <div className="absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-emerald-400"></div>
            <div className="absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-emerald-400"></div>
            <div className="absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 border-emerald-400"></div>
            <div className="absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-emerald-400"></div>
          </div>

          <div className="text-[11px] text-slate-400 mt-3 font-mono">
            Align barcode or QR code within the viewfinder frame
          </div>
        </div>

        {/* Action & Result Section */}
        <div className="p-5 space-y-4 text-xs">
          {/* Quick Barcode Simulation Buttons */}
          <div>
            <span className="font-semibold text-slate-600 block mb-2 text-[11px]">
              Tap Simulated Barcode Tag to Verify:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {quickCodes.map((item) => (
                <button
                  key={item.code}
                  onClick={() => {
                    setInputCode(item.code);
                    handleScan(item.code);
                  }}
                  className="p-2 text-left bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg transition-all"
                >
                  <div className="font-bold text-slate-800 truncate">{item.label}</div>
                  <div className="font-mono text-[10px] text-slate-400">{item.code}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Manual input */}
          <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
            <input
              type="text"
              placeholder="Or enter barcode text manually..."
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleScan()}
              className="flex-1 border border-slate-200 rounded-lg px-3 py-2 font-mono text-xs focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={() => handleScan()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
            >
              Verify
            </button>
          </div>

          {/* Scan Result Feedback */}
          {scanResult && (
            <div
              className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                scanResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {scanResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
              )}
              <div className="flex-1">
                <div className="font-bold">{scanResult.success ? 'Verification Confirmed' : 'Verification Failed'}</div>
                <div className="text-[11px] mt-0.5 leading-snug">{scanResult.message}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

