import React, { useState } from 'react';
import {
  X,
  Package,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Truck,
  CreditCard,
  MapPin,
  Clock,
  ChevronRight,
  Info,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';

export function PlaceOrderModal({ isOpen, onClose, onOrderPlaced }) {
  const { products, customerProfile, placeOrder, showToast, inventoryAlerts } = useSystemState();

  const [selectedSku, setSelectedSku] = useState(products[0]?.sku || 'SKU-005');
  const [qty, setQty] = useState(1);
  const [priority, setPriority] = useState('P1 Urgent');
  const [deliverySpeed, setDeliverySpeed] = useState('Express Direct (Green Corridor)');
  const [paymentMethod, setPaymentMethod] = useState('UPI AutoPay (Axis Bank)');
  const [customAddress, setCustomAddress] = useState(customerProfile.deliveryAddress);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const currentProduct = products.find((p) => p.sku === selectedSku) || products[0] || {
    name: 'Laptop 15" Pro',
    sku: 'SKU-005',
    price: 53990,
  };

  const unitPrice = typeof currentProduct.price === 'number' ? currentProduct.price : 53990;
  const subtotal = unitPrice * qty;
  const gst = Math.round(subtotal * 0.18);
  const expressSurge = priority.includes('P1') ? 250 : priority.includes('P2') ? 150 : priority.includes('P3') ? 100 : 0;
  const grandTotal = subtotal + gst + expressSurge;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const order = await placeOrder({
        product: currentProduct,
        qty: Number(qty),
        priority,
        deliverySpeed,
        customerName: customerProfile.name,
        address: customAddress,
        paymentMethod,
      });

      showToast(`Order placed successfully! Dispatched to Main Dashboard.`, 'success');
      if (onOrderPlaced) onOrderPlaced(order);
      onClose();
    } catch {
      showToast('Error placing order. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150 my-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600">
              <Zap className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-base text-slate-900">
                Place New Autonomous Order
              </h2>
              <p className="text-xs text-slate-500">
                Directly reserves inventory and dispatches task to Main Dashboard & Warehouse Dock
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* 1. Product Selection */}
          <div>
            <label className="font-bold text-slate-700 block mb-1.5 uppercase tracking-wider text-[11px]">
              Select Product from Live Inventory
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
              {products.map((prod) => {
                const isSelected = prod.sku === selectedSku;
                return (
                  <div
                    key={prod.sku}
                    onClick={() => setSelectedSku(prod.sku)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/70 shadow-xs'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100/70'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-slate-900 text-xs">{prod.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {prod.sku} • ₹{(prod.price || 0).toLocaleString('en-IN')}
                      </div>
                      <span className="inline-block mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                        {prod.availableQty || 30} in stock (Pune Hub)
                      </span>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Quantity & Priority Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1 uppercase tracking-wider text-[10px]">
                Quantity
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-sm cursor-pointer"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                  className="flex-1 text-center py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(50, q + 1))}
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-sm cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1 uppercase tracking-wider text-[10px]">
                Priority & Routing SLA
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-blue-500 h-9"
              >
                <option value="P1 Urgent">⚡ P1 Urgent (45m Green Corridor - ₹250)</option>
                <option value="P2 High-Value">🚀 P2 High-Value Express (Same Day - ₹150)</option>
                <option value="P3 Time-Sensitive">📦 P3 Cold Chain Monitored (₹100)</option>
                <option value="P4 Standard">🚚 P4 Standard Courier (Next Day - ₹0)</option>
              </select>
            </div>
          </div>

          {/* 3. Delivery Destination & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1 uppercase tracking-wider text-[10px]">
                Delivery Address
              </label>
              <input
                type="text"
                value={customAddress}
                onChange={(e) => setCustomAddress(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1 uppercase tracking-wider text-[10px]">
                Payment Settlement
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              >
                <option value="UPI AutoPay (Axis Bank)">UPI AutoPay (Axis Bank - Instant)</option>
                <option value="HDFC Corporate Visa •••• 9012">HDFC Corporate Visa •••• 9012</option>
                <option value="Cash on Delivery (Verified OTP)">Cash on Delivery (Verified OTP)</option>
              </select>
            </div>
          </div>

          {/* 4. Live Itemized Bill Summary (Real-time online platform without mock data) */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between text-slate-600">
              <span>{currentProduct.name} ({qty}x ₹{unitPrice.toLocaleString('en-IN')})</span>
              <span className="font-mono">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>GST (18% Central + State)</span>
              <span className="font-mono">₹{gst.toLocaleString('en-IN')}</span>
            </div>
            {expressSurge > 0 && (
              <div className="flex items-center justify-between text-blue-700 font-medium">
                <span>Autonomous Priority SLA Corridor</span>
                <span className="font-mono">₹{expressSurge.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
              <span>Total Payable Amount</span>
              <span className="font-mono text-base text-blue-600">
                ₹{grandTotal.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-4 h-4 text-blue-200" />
              <span>
                {isSubmitting ? 'Dispatching...' : 'Place Order & Dispatch to Main Platform'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

