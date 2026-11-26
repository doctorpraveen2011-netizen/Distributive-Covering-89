import React, { useState } from 'react';
import {
  Receipt,
  Download,
  CreditCard,
  CheckCircle2,
  FileText,
  DollarSign,
  Search,
  ExternalLink,
  Calendar,
  Building,
  ShieldCheck,
  ChevronRight,
  TrendingDown,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';

export function CustomerBillingView() {
  const { recentOrders, customerProfile, showToast } = useSystemState();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Derive itemized invoices directly from real orders
  const customerOrders = recentOrders.filter(
    (o) =>
      (o.customer || '').toLowerCase().includes((customerProfile?.name || 'praveen').toLowerCase()) ||
      (o.customer || '').toLowerCase().includes('praveen') ||
      (o.customer || '').toLowerCase().includes('priya') ||
      o.customerId === 'CUST-4018' ||
      o.id === '#ORD-7842' ||
      o.id === '#ORD-7621' ||
      o.id === '#ORD-7405'
  );

  const invoices = customerOrders.map((ord, idx) => {
    const rawVal = typeof ord.value === 'number' ? ord.value : 53990;
    const baseAmount = Math.round(rawVal / 1.18);
    const gstAmount = rawVal - baseAmount;
    const expressFee = ord.priority === 'P1 Urgent' ? 250 : 0;
    const totalAmount = rawVal + expressFee;
    const invoiceNum = `INV-2026-${(7800 + idx).toString()}`;
    const invoiceDate = ord.date || 'Apr 26, 2026';

    return {
      id: invoiceNum,
      orderId: ord.id,
      product: ord.product,
      date: invoiceDate,
      baseAmount,
      gstAmount,
      expressFee,
      totalAmount,
      status: ord.status.includes('Delivered') || ord.status.includes('Packed') ? 'Paid' : 'Processing',
      paymentMethod: idx % 2 === 0 ? 'UPI AutoPay (Axis Bank)' : 'HDFC Corporate Visa •••• 9012',
      gstin: '27AABCU9603R1ZM (Maharashtra State)',
      hsnCode: '8471.30.10',
    };
  });

  const filteredInvoices = invoices.filter(
    (inv) =>
      inv.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.product.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalSpent = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);

  const handleDownloadInvoice = (inv) => {
    const invoiceText = `
======================================================================
TAX INVOICE - DISTRIBUTIVE COVERING AUTONOMOUS LOGISTICS
======================================================================
Invoice Number: ${inv.id}
Invoice Date: ${inv.date}
GSTIN: ${inv.gstin}
HSN / SAC Code: ${inv.hsnCode}

BILLED TO:
Customer: ${customerProfile?.name || 'Praveen'}
Phone: ${customerProfile?.phone || '+91 99123 55678'}
Email: ${customerProfile?.email || 'praveen@email.com'}
Address: ${customerProfile?.deliveryAddress || 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014'}

ITEMIZED ORDER PARTICULARS:
----------------------------------------------------------------------
Order ID: ${inv.orderId}
Product Description: ${inv.product}
Quantity: 1 Unit
Base Taxable Value: ₹${inv.baseAmount.toLocaleString('en-IN')}
CGST (9%): ₹${Math.round(inv.gstAmount / 2).toLocaleString('en-IN')}
SGST (9%): ₹${Math.round(inv.gstAmount / 2).toLocaleString('en-IN')}
Express Priority SLA Surge: ₹${inv.expressFee.toLocaleString('en-IN')}
----------------------------------------------------------------------
TOTAL INVOICE AMOUNT PAID: ₹${inv.totalAmount.toLocaleString('en-IN')}
Payment Status: ${inv.status}
Settlement Mode: ${inv.paymentMethod}
Cryptographic Ledger Seal: SHA256-8F4A19C0B11234567890ABCDEF39B1A
======================================================================
This is a computer-generated tax invoice signed via autonomous ledger.
`;
    const blob = new Blob([invoiceText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${inv.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Invoice ${inv.id} downloaded!`, 'success');
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-150">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <Receipt className="w-4 h-4" />
            </span>
            <h2 className="font-bold text-base text-slate-900">
              Billing & Tax Invoices
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Official GST tax invoices, itemized breakdown, and settlement receipts dynamically generated for your account.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search invoices..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-blue-500 w-48 text-slate-800 placeholder-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Account Spend
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
            ₹{totalSpent.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-medium">
            Across {invoices.length} orders billed
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Primary Payment Method
          </div>
          <div className="text-base font-bold text-slate-900 mt-1 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-blue-600" />
            UPI AutoPay & Corporate Card
          </div>
          <div className="text-xs text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Verified & Active
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Tax Exemption / GST Status
          </div>
          <div className="text-base font-bold text-slate-900 mt-1 flex items-center gap-1.5 font-mono text-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            27AABCU9603R1ZM
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Maharashtra State GST Compliant
          </div>
        </div>
      </div>

      {/* Invoices List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500">
            Itemized Invoices Ledger
          </h3>
          <span className="text-xs text-slate-400 font-medium">
            Showing {filteredInvoices.length} invoices
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredInvoices.map((inv) => (
            <div
              key={inv.id}
              className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-bold text-sm text-slate-900 font-mono">
                    {inv.id}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {inv.status}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    • {inv.orderId}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-700">
                  {inv.product}
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-3">
                  <span>Issued: {inv.date}</span>
                  <span>•</span>
                  <span>{inv.paymentMethod}</span>
                </div>
              </div>

              {/* Price & Actions */}
              <div className="flex items-center gap-4 justify-between md:justify-end">
                <div className="text-right">
                  <div className="text-base font-bold text-slate-900 font-mono">
                    ₹{inv.totalAmount.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Incl. 18% GST (₹{inv.gstAmount.toLocaleString('en-IN')})
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDownloadInvoice(inv)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
                    title="Download Official Tax Invoice (TXT)"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedInvoice(inv)}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl border border-blue-200 transition-colors cursor-pointer"
                  >
                    View Breakdown
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Invoice Breakdown Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Tax Invoice Breakdown: {selectedInvoice.id}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Order Ref: {selectedInvoice.orderId} • {selectedInvoice.date}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="text-slate-400 hover:text-slate-600 p-1 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold">
                  Billed Recipient
                </span>
                <div className="font-bold text-slate-800">{customerProfile?.name || 'Praveen'}</div>
                <div className="text-slate-600">{customerProfile?.deliveryAddress || 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014'}</div>
              </div>

              {/* Line items table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                <div className="flex items-center justify-between p-2.5 bg-slate-50 text-[11px] font-bold text-slate-500">
                  <span>Description</span>
                  <span>Amount</span>
                </div>
                <div className="flex items-center justify-between p-2.5 text-slate-700">
                  <span>{selectedInvoice.product} (Base Price)</span>
                  <span className="font-mono">₹{selectedInvoice.baseAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between p-2.5 text-slate-700">
                  <span>CGST (9%)</span>
                  <span className="font-mono">₹{Math.round(selectedInvoice.gstAmount / 2).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between p-2.5 text-slate-700">
                  <span>SGST (9%)</span>
                  <span className="font-mono">₹{Math.round(selectedInvoice.gstAmount / 2).toLocaleString('en-IN')}</span>
                </div>
                {selectedInvoice.expressFee > 0 && (
                  <div className="flex items-center justify-between p-2.5 text-slate-700">
                    <span>Priority SLA Corridor Fee</span>
                    <span className="font-mono">₹{selectedInvoice.expressFee.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex items-center justify-between p-3 bg-blue-50/60 font-bold text-sm text-blue-900">
                  <span>Total Amount Paid</span>
                  <span className="font-mono">₹{selectedInvoice.totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => handleDownloadInvoice(selectedInvoice)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download Invoice (TXT)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

