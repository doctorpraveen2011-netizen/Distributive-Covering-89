import React, { useState, useEffect } from 'react';
import {
  Settings,
  X,
  User,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Upload,
  Check,
  Copy,
  CheckCheck,
  Sparkles,
  Navigation,
  FileCode,
  AlertCircle,
  RefreshCw,
  Sliders,
  Send,
} from 'lucide-react';

export function UserSettingsModal({ isOpen, onClose, customerProfile = {}, onSave, showToast }) {
  if (!isOpen) return null;

  // Active Tab: 'profile' | 'address' | 'sla' | 'json'
  const [activeTab, setActiveTab] = useState('profile');

  // Form State initialized from customerProfile
  const [formData, setFormData] = useState({
    name: customerProfile?.name || 'Praveen',
    phone: customerProfile?.phone || '+91 99123 55678',
    email: customerProfile?.email || 'praveen@email.com',
    tier: customerProfile?.tier || 'Premium customer',
    deliveryAddress:
      customerProfile?.deliveryAddress ||
      'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014',
    city: customerProfile?.city || 'Pune',
    state: customerProfile?.state || 'Maharashtra',
    postalCode: customerProfile?.postalCode || '411014',
    preferredSLA: customerProfile?.preferredSLA || 'P1 Urgent',
    deliverySpeed: customerProfile?.deliverySpeed || 'Express Same-Day',
    deliveryInstructions:
      customerProfile?.deliveryInstructions ||
      'Leave with building security reception if recipient unavailable.',
    coordinates: customerProfile?.coordinates || [18.5626, 73.9168],
    notifySms: true,
    notifyWhatsapp: true,
    notifyEmail: true,
  });

  // JSON Import/Export State
  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize JSON text whenever tab changes or form updates
  useEffect(() => {
    setJsonText(JSON.stringify(formData, null, 2));
  }, [formData]);

  // Sync formData with latest customerProfile whenever modal is opened
  useEffect(() => {
    if (customerProfile && isOpen) {
      setFormData((prev) => ({
        ...prev,
        name: customerProfile.name || prev.name,
        phone: customerProfile.phone || prev.phone,
        email: customerProfile.email || prev.email,
        tier: customerProfile.tier || prev.tier,
        deliveryAddress: customerProfile.deliveryAddress || prev.deliveryAddress,
        city: customerProfile.city || prev.city,
        state: customerProfile.state || prev.state,
        postalCode: customerProfile.postalCode || prev.postalCode,
        preferredSLA: customerProfile.preferredSLA || prev.preferredSLA,
        deliverySpeed: customerProfile.deliverySpeed || prev.deliverySpeed,
        deliveryInstructions: customerProfile.deliveryInstructions || prev.deliveryInstructions,
        coordinates: customerProfile.coordinates || prev.coordinates,
      }));
    }
  }, [customerProfile, isOpen]);

  // Quick City Presets
  const cityPresets = [
    {
      label: 'Pune (Viman Nagar)',
      address: 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014',
      city: 'Pune',
      state: 'Maharashtra',
      postalCode: '411014',
      coordinates: [18.5626, 73.9168],
    },
    {
      label: 'Mumbai (Bandra West)',
      address: 'Sea View Towers, Perry Cross Road, Bandra West, Mumbai, MH - 400050',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400050',
      coordinates: [19.0596, 72.8295],
    },
    {
      label: 'Delhi (Connaught Place)',
      address: 'Suite 302, Regus Plaza, Connaught Circle, New Delhi, DL - 110001',
      city: 'Delhi',
      state: 'Delhi',
      postalCode: '110001',
      coordinates: [28.6315, 77.2167],
    },
    {
      label: 'Bengaluru (Indiranagar)',
      address: '100ft Road, 4th Block, Indiranagar, Bengaluru, KA - 560038',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
      coordinates: [12.9716, 77.6412],
    },
  ];

  const handleApplyPreset = (preset) => {
    setFormData((prev) => ({
      ...prev,
      deliveryAddress: preset.address,
      city: preset.city,
      state: preset.state,
      postalCode: preset.postalCode,
      coordinates: preset.coordinates,
    }));
    if (showToast) showToast(`Applied ${preset.label} location preset & coordinates!`, 'info');
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(formData, null, 2));
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
    if (showToast) showToast('Configuration JSON copied to clipboard!', 'info');
  };

  const handleImportJson = () => {
    try {
      setJsonError('');
      const parsed = JSON.parse(jsonText);
      if (typeof parsed !== 'object' || parsed === null) {
        throw new Error('JSON root must be an object');
      }

      setFormData((prev) => ({
        ...prev,
        ...parsed,
      }));

      if (showToast) showToast('JSON configuration successfully imported and applied!', 'success');
      setActiveTab('profile');
    } catch (err) {
      setJsonError(`Invalid JSON: ${err.message}`);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch (err) {
      console.error('Error saving settings:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 select-none animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 via-white to-blue-50/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-slate-900">
                  User Settings & Delivery Configuration
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Main Dashboard Linked
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Accurately customize client identity, destination GIS pin, SLA priority, and import JSON
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-3 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
              activeTab === 'profile'
                ? 'border-blue-600 text-blue-600 bg-white shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile & Identity</span>
          </button>

          <button
            onClick={() => setActiveTab('address')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
              activeTab === 'address'
                ? 'border-blue-600 text-blue-600 bg-white shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Destination & GIS Pin</span>
          </button>

          <button
            onClick={() => setActiveTab('sla')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
              activeTab === 'sla'
                ? 'border-blue-600 text-blue-600 bg-white shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>SLA & Routing Rules</span>
          </button>

          <button
            onClick={() => setActiveTab('json')}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
              activeTab === 'json'
                ? 'border-blue-600 text-blue-600 bg-white shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>JSON Import / Export</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
          {/* ===================================================== */}
          {/* TAB 1: PROFILE & IDENTITY                            */}
          {/* ===================================================== */}
          {activeTab === 'profile' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Client Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-hidden"
                    placeholder="e.g. Praveen"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Displayed across shipping manifests, invoices, and photo receipt signatures.
                  </span>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Account Classification
                  </label>
                  <input
                    type="text"
                    value={formData.tier}
                    onChange={(e) => setFormData({ ...formData, tier: e.target.value })}
                    className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-hidden"
                    placeholder="Premium customer"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Account tier defines fulfillment priority in the autonomous scheduler.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Phone Number</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full py-2.5 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-hidden"
                      placeholder="+91 99123 55678"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Used by FastLogix carrier escort driver (Rajesh Kumar) for delivery OTP.
                  </span>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Email Address</label>
                  <div className="relative">
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full py-2.5 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-hidden"
                      placeholder="praveen@email.com"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Receives cryptographic SHA-256 PDF delivery audit receipts.
                  </span>
                </div>
              </div>

              {/* System Credentials Info Pill */}
              <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-800 text-xs">Customer Account ID: CUST-4018</div>
                  <div className="text-[11px] text-slate-500">
                    Linked to Portal Persona: <span className="font-mono font-bold text-blue-700">{(!customerProfile?.userId || customerProfile?.userId === 'priya') ? 'praveen' : customerProfile.userId}</span> • Role: <span className="font-semibold text-slate-700">customer</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  VERIFIED ACTIVE
                </span>
              </div>
            </div>
          )}

          {/* ===================================================== */}
          {/* TAB 2: DESTINATION & GIS PIN                         */}
          {/* ===================================================== */}
          {activeTab === 'address' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Quick Preset Selector */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">
                  Quick Metro Location Presets (1-Click Auto-Fill)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {cityPresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className="p-2.5 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 text-left transition-all cursor-pointer group"
                    >
                      <div className="font-bold text-[11px] text-slate-800 group-hover:text-blue-700 truncate">
                        {preset.label}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {preset.coordinates[0].toFixed(3)}, {preset.coordinates[1].toFixed(3)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Full Address Text */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Primary Delivery Address Line
                </label>
                <textarea
                  rows={2}
                  value={formData.deliveryAddress}
                  onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:bg-white focus:border-blue-600 focus:outline-hidden"
                  placeholder="Street, Building, Flat / Unit, Locality"
                />
              </div>

              {/* City, State, PIN */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-hidden"
                    placeholder="Pune"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-hidden"
                    placeholder="Maharashtra"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Postal Code</label>
                  <input
                    type="text"
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:bg-white focus:border-blue-600 focus:outline-hidden"
                    placeholder="411014"
                  />
                </div>
              </div>

              {/* Exact GIS Coordinates (Updates Mini-Map) */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Mini-Map Coordinates (Latitude & Longitude)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <input
                      type="number"
                      step="0.0001"
                      value={formData.coordinates[0]}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          coordinates: [parseFloat(e.target.value) || 0, formData.coordinates[1]],
                        })
                      }
                      className="w-full py-2 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:bg-white focus:border-blue-600 focus:outline-hidden"
                    />
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-[10px]">
                      LAT
                    </span>
                  </div>

                  <div className="relative">
                    <input
                      type="number"
                      step="0.0001"
                      value={formData.coordinates[1]}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          coordinates: [formData.coordinates[0], parseFloat(e.target.value) || 0],
                        })
                      }
                      className="w-full py-2 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:bg-white focus:border-blue-600 focus:outline-hidden"
                    />
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-[10px]">
                      LNG
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  The Google Mini-Map on your User Dashboard will dynamically re-center and update its red pin marker to these coordinates.
                </span>
              </div>

              {/* Delivery Instructions */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Delivery Gate Instructions
                </label>
                <input
                  type="text"
                  value={formData.deliveryInstructions}
                  onChange={(e) =>
                    setFormData({ ...formData, deliveryInstructions: e.target.value })
                  }
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-hidden"
                  placeholder="e.g. Ring doorbell twice, leave with tower reception."
                />
              </div>
            </div>
          )}

          {/* ===================================================== */}
          {/* TAB 3: SLA & ROUTING RULES                           */}
          {/* ===================================================== */}
          {activeTab === 'sla' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* SLA Selector */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Preferred Fulfillment SLA Priority
                </label>
                <select
                  value={formData.preferredSLA}
                  onChange={(e) => setFormData({ ...formData, preferredSLA: e.target.value })}
                  className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:bg-white focus:border-blue-600 focus:outline-hidden"
                >
                  <option value="P1 Urgent">P1 Urgent (Direct Express / Air Priority Corridor)</option>
                  <option value="P2 High-Value">P2 High-Value (White-Glove VIP Escort & Vault Lock)</option>
                  <option value="P3 Standard">P3 Standard (Scheduled Regional Delivery Route)</option>
                  <option value="P4 Flex-Saver">P4 Flex-Saver (Off-Peak Consolidated Window)</option>
                </select>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  In case of highway disruptions (e.g. Khopoli Ghat monsoon flooding), the autonomous engine uses this SLA to authorize priority rerouting.
                </span>
              </div>

              {/* Delivery Speed */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Default Delivery Speed</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {['Express Same-Day', 'Standard Next-Day', 'Evening Dedicated'].map((speed) => (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => setFormData({ ...formData, deliverySpeed: speed })}
                      className={`p-2.5 rounded-xl border text-left font-semibold text-xs transition-all cursor-pointer ${
                        formData.deliverySpeed === speed
                          ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-2xs'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {speed}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notification Toggles */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <label className="font-semibold text-slate-700 block">
                  Automated Customer Dispatch Notifications
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.notifySms}
                      onChange={(e) => setFormData({ ...formData, notifySms: e.target.checked })}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>SMS text dispatch alerts when vehicle enters delivery geofence</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.notifyWhatsapp}
                      onChange={(e) =>
                        setFormData({ ...formData, notifyWhatsapp: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>WhatsApp live GPS tracking link and driver contact details</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.notifyEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, notifyEmail: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>Instant cryptographic audit certificate email upon delivery confirmation</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ===================================================== */}
          {/* TAB 4: JSON IMPORT / EXPORT                          */}
          {/* ===================================================== */}
          {activeTab === 'json' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <p className="text-slate-600 text-[11px]">
                  View, export, or paste custom client configuration JSON:
                </p>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="px-2.5 py-1 text-slate-700 hover:text-blue-600 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isCopied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Copied!' : 'Copy JSON'}</span>
                </button>
              </div>

              {jsonError && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{jsonError}</span>
                </div>
              )}

              <textarea
                rows={9}
                value={jsonText}
                onChange={(e) => {
                  setJsonText(e.target.value);
                  setJsonError('');
                }}
                className="w-full p-3 font-mono text-[11px] bg-slate-900 text-slate-100 rounded-xl border border-slate-800 focus:outline-hidden focus:ring-1 focus:ring-blue-500 shadow-inner"
              />

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const defaultProfile = {
                      name: 'Praveen',
                      phone: '+91 99123 55678',
                      email: 'praveen@email.com',
                      tier: 'Premium customer',
                      deliveryAddress: 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014',
                      city: 'Pune',
                      state: 'Maharashtra',
                      postalCode: '411014',
                      preferredSLA: 'P1 Urgent',
                      deliverySpeed: 'Express Same-Day',
                      coordinates: [18.5626, 73.9168],
                    };
                    setFormData((prev) => ({ ...prev, ...defaultProfile }));
                    setJsonText(JSON.stringify(defaultProfile, null, 2));
                    if (showToast) showToast('Reset to default customer configuration', 'info');
                  }}
                  className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Reset Defaults
                </button>

                <button
                  type="button"
                  onClick={handleImportJson}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Validate & Apply JSON</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Cryptographically sealed & synchronized with Main Platform router</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={handleSave}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Syncing with Main Platform...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Save & Sync to Main Dashboard</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

