import React, { useState } from 'react';
import { X, Send, Bot, ShieldCheck, CheckCircle2, AlertTriangle, Sparkles, FileText } from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { classifyIntentAndPriority, evaluateDeliveryFeasibility } from '../../services/probabilityEngine';
import { FEATURED_PRODUCTS } from '../../services/seedData';

export function PrePurchaseChatModal() {
  const { isChatOpen, setIsChatOpen, placeOrder, setActiveEvidenceOrder, showToast, customerProfile } = useSystemState();

  const [selectedProduct, setSelectedProduct] = useState(FEATURED_PRODUCTS[0]);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: `Hello ${customerProfile?.name || 'Praveen'}! I'm your DisruptionIQ Pre-Purchase Intelligence Assistant. Which item are you looking to purchase, and what is your required delivery deadline or urgency reason?`,
      time: '12:00 PM',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [urgencySelection, setUrgencySelection] = useState('P1 Urgent');
  const [evaluationResult, setEvaluationResult] = useState(null);

  if (!isChatOpen) return null;

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userText = inputValue;
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: userText,
      time: nowStr,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');

    // Run Classification Engine
    setTimeout(() => {
      const classification = classifyIntentAndPriority({
        requestedCategory: selectedProduct.name,
        urgencyReason: userText,
        productSku: selectedProduct.sku,
        declaredUrgency: urgencySelection,
        verificationProvided: userText.toLowerCase().includes('rx') || userText.toLowerCase().includes('prescription') || selectedProduct.sku === 'SKU-001',
      });

      const feasibility = evaluateDeliveryFeasibility({
        product: selectedProduct,
        availableStock: selectedProduct.availableQty,
        requestedQty: 1,
        warehouseCity: 'Pune',
        destinationCity: 'Pune',
      });

      setEvaluationResult({ classification, feasibility });

      let botReply = '';
      if (classification.downgraded) {
        botReply = `⚠️ Urgency Policy Notice: Your request was classified as "${classification.approvedPriority}" (${classification.tierCode}) because ${classification.reason}.
Operational Feasibility: ${feasibility.onTimeProbability}% On-Time Probability. Estimated arrival in ~${feasibility.estimatedMins} minutes from our Pune Hub.`;
      } else {
        botReply = `✅ Approved Priority Tier: "${classification.approvedPriority}" (${classification.tierCode}).
${classification.reason}
Operational Feasibility: ${feasibility.onTimeProbability}% Probability. Stock is confirmed available in Pune Warehouse (Zone A, Rack 02).`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: botReply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 600);
  };

  const handleConfirmPurchase = () => {
    const priority = evaluationResult ? evaluationResult.classification.approvedPriority : urgencySelection;
    const order = placeOrder({
      product: selectedProduct,
      qty: 1,
      priority,
      deliverySpeed: 'Express',
      customerName: customerProfile?.name || 'Praveen',
      address: 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014',
    });

    setIsChatOpen(false);
    setActiveEvidenceOrder(order);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col h-[650px] animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-800">Pre-Purchase Intelligence & Preference Chat</div>
              <div className="text-[11px] text-slate-500">Autonomous Intent Classifier & Delivery Feasibility</div>
            </div>
          </div>
          <button
            onClick={() => setIsChatOpen(false)}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Product & Intent Selector Bar */}
        <div className="p-3 bg-blue-50/50 border-b border-blue-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Product:</span>
            <select
              value={selectedProduct.id}
              onChange={(e) => {
                const found = FEATURED_PRODUCTS.find((p) => p.id === e.target.value);
                if (found) setSelectedProduct(found);
              }}
              className="bg-white border border-slate-200 rounded px-2 py-1 text-xs font-medium text-slate-800"
            >
              {FEATURED_PRODUCTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (₹{p.price.toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Declared Urgency:</span>
            <select
              value={urgencySelection}
              onChange={(e) => setUrgencySelection(e.target.value)}
              className="bg-white border border-slate-200 rounded px-2 py-1 text-xs font-medium text-slate-800"
            >
              <option value="Critical Emergency">Critical Emergency (Life-Saving)</option>
              <option value="P1 Urgent">P1 Urgent (Essential Goods)</option>
              <option value="P2 High-Value">P2 High-Value (Secure Freight)</option>
              <option value="P3 Time-Sensitive">P3 Time-Sensitive (Perishables)</option>
              <option value="P4 Standard">P4 Standard (Routine)</option>
            </select>
          </div>
        </div>

        {/* Chat Messages Feed */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/30">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-xs'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.text}</div>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 px-1">{m.time}</span>
            </div>
          ))}

          {/* Feasibility Summary Card (if evaluated) */}
          {evaluationResult && (
            <div className="bg-white rounded-xl border border-emerald-200 p-4 shadow-sm text-xs space-y-2">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <span className="font-bold text-slate-800 flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Feasibility Assessment Sealed
                </span>
                <span className="font-mono text-[11px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold">
                  {evaluationResult.feasibility.onTimeProbability}% Probability
                </span>
              </div>
              <div className="text-slate-600">
                Approved Tier: <span className="font-semibold text-slate-800">{evaluationResult.classification.approvedPriority}</span>
              </div>
              <div className="text-slate-600">
                Estimated Delivery: <span className="font-semibold text-slate-800">Within ~{evaluationResult.feasibility.estimatedMins} mins</span>
              </div>
              <div className="text-slate-500 text-[11px]">
                Model Calibration: <span className="font-mono text-slate-700">{evaluationResult.feasibility.modelVersion}</span>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  onClick={handleConfirmPurchase}
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-center transition-colors shadow-xs"
                >
                  Confirm Order & Generate Evidence Report
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-slate-200 bg-white flex items-center gap-2">
          <input
            type="text"
            placeholder="Type your deadline or urgency reason (e.g. 'Need fever medication within 1 hour')..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            className="flex-1 text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={handleSendMessage}
            className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

