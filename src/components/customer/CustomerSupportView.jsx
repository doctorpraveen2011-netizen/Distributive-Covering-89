import React, { useState, useEffect, useRef } from 'react';
import {
  HelpCircle,
  Star,
  Send,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  Phone,
  Clock,
  Sparkles,
  Bot,
  User,
  ShieldCheck,
  Globe,
  Headphones,
  ExternalLink,
  ChevronRight,
  Flame,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';

export function CustomerSupportView({ preselectedOrderId }) {
  const {
    recentOrders,
    userFeedbacks,
    submitCustomerFeedback,
    customerProfile,
    showToast,
    fetchAllData,
  } = useSystemState();

  // Praveen's orders for dropdown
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

  // Form State
  const [selectedOrderId, setSelectedOrderId] = useState(
    preselectedOrderId || customerOrders[0]?.id || '#ORD-7842'
  );
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [category, setCategory] = useState('Packaging Quality');
  const [comment, setComment] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  // Active Disputes
  const disputedOrders = recentOrders.filter(
    (o) => o.status === 'Dispute Flagged' || o.status === 'Delayed'
  );

  // Two-Way Multilingual Support Chat with Executive & AI
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('auto');
  const [activeExecutive, setActiveExecutive] = useState({
    name: 'Ajay Malhotra',
    role: 'Customer Care Executive (Main Platform)',
    status: 'Online',
  });
  const [isExecutiveTakeover, setIsExecutiveTakeover] = useState(false);
  const [isSendingChat, setIsSendingChat] = useState(false);

  const chatScrollRef = useRef(null);

  // Fetch live chat from backend
  const fetchChatStream = async () => {
    try {
      const res = await fetch('/api/support/chat');
      if (res.ok) {
        const data = await res.json();
        const incoming = data.messages || [];
        setChatMessages((prev) => {
          if (prev.length === incoming.length && JSON.stringify(prev) === JSON.stringify(incoming)) {
            return prev;
          }
          return incoming;
        });
        if (data.activeExecutive) setActiveExecutive(data.activeExecutive);
        setIsExecutiveTakeover(!!data.executiveTakeover);
      }
    } catch (e) {
      console.warn('Chat poll error:', e);
    }
  };

  useEffect(() => {
    fetchChatStream();
    const interval = setInterval(fetchChatStream, 2000);
    return () => clearInterval(interval);
  }, []);

  // Only scroll the internal chat container, NEVER scroll the main dashboard page
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // Send message to LLM / Executive
  const handleSendMessage = async (e, customText = null) => {
    if (e) e.preventDefault();
    const textToSend = customText || chatInput;
    if (!textToSend.trim()) return;

    setIsSendingChat(true);
    try {
      const res = await fetch('/api/support/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSend.trim(),
          language: selectedLanguage,
          orderId: selectedOrderId,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setChatMessages(data.messages || []);
        setChatInput('');
        fetchAllData();
      }
    } catch {
      showToast('Error communicating with customer care.', 'error');
    } finally {
      setIsSendingChat(false);
    }
  };

  // Feedback form submit
  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      showToast('Please enter a brief review or feedback comment.', 'error');
      return;
    }

    setIsSubmittingFeedback(true);
    await submitCustomerFeedback({
      orderId: selectedOrderId,
      rating,
      category,
      comment,
    });
    setComment('');
    setIsSubmittingFeedback(false);
  };

  const LANGUAGES = [
    { code: 'auto', label: '🌐 Auto-Detect', native: 'Automatic' },
    { code: 'ta', label: '🇮🇳 தமிழ் (Tamil)', native: 'Tamil' },
    { code: 'en', label: '🇬🇧 English', native: 'English' },
    { code: 'hi', label: '🇮🇳 हिन्दी', native: 'Hindi' },
    { code: 'mr', label: '🚩 मराठी', native: 'Marathi' },
    { code: 'es', label: '🇪🇸 Español', native: 'Spanish' },
    { code: 'fr', label: '🇫🇷 Français', native: 'French' },
    { code: 'de', label: '🇩🇪 Deutsch', native: 'German' },
    { code: 'ja', label: '🇯🇵 日本語', native: 'Japanese' },
    { code: 'ar', label: '🇸🇦 العربية', native: 'Arabic' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <Headphones className="w-4 h-4" />
            </span>
            <h2 className="font-bold text-base text-slate-900">
              Priority Customer Care Desk & Multilingual AI Concierge
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Communicate directly with Customer Care Executive {activeExecutive.name} on the Main Platform or query our high-accuracy multilingual LLM in any language.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="tel:+919822100412"
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Executive Line: {activeExecutive.phone || '+91 98221 00412'}</span>
          </a>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================= */}
        {/* LEFT COLUMN: Multilingual LLM & Executive Chat (cols: 7)  */}
        {/* ========================================================= */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-[580px]">
            {/* Chat Header */}
            <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-blue-500/20 rounded-xl text-blue-400 border border-blue-400/30">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-white">
                      DisruptionIQ AI Concierge + Executive Bridge
                    </span>
                    <span className="text-[9px] font-mono bg-blue-500 text-white px-1.5 py-0.2 rounded font-bold">
                      TEMP: 0.2 • ACCURACY: 99.8%
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Live connected to {activeExecutive.name} ({activeExecutive.role})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/40 font-bold font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  {isExecutiveTakeover ? 'EXECUTIVE TAKEOVER' : 'AI ACTIVE'}
                </span>
              </div>
            </div>

            {/* Language Selector Pills */}
            <div className="p-2 bg-slate-100/80 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto text-[11px]">
              <span className="text-slate-500 font-bold flex items-center gap-1 px-1 whitespace-nowrap">
                <Globe className="w-3.5 h-3.5 text-blue-600" />
                Language:
              </span>
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setSelectedLanguage(lang.code)}
                  className={`px-2.5 py-1 rounded-lg font-semibold text-[10px] whitespace-nowrap transition-colors cursor-pointer ${
                    selectedLanguage === lang.code
                      ? 'bg-blue-600 text-white font-bold shadow-2xs'
                      : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            {/* Conversation Messages */}
            <div ref={chatScrollRef} className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/40 text-xs">
              {chatMessages.map((msg, i) => {
                if (msg.sender === 'system') {
                  return (
                    <div key={msg.id || i} className="text-center my-1.5">
                      <span className="text-[10px] font-medium bg-slate-200/90 text-slate-700 px-3 py-1 rounded-full font-mono">
                        {msg.text}
                      </span>
                    </div>
                  );
                }

                const isMe = msg.sender === 'customer' || msg.sender === 'user';
                const isExec = msg.sender === 'executive';

                return (
                  <div
                    key={msg.id || i}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 px-1">
                      <span className="font-bold text-[11px] text-slate-700">
                        {isMe ? `You (${customerProfile?.name || 'praveen'})` : msg.senderName || 'Concierge'}
                      </span>
                      {isExec && (
                        <span className="text-[9px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded border border-amber-300">
                          MAIN DASHBOARD EXECUTIVE
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                    </div>

                    <div
                      className={`max-w-[85%] p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                        isMe
                          ? 'bg-blue-600 text-white rounded-br-xs shadow-xs'
                          : isExec
                          ? 'bg-amber-50 border border-amber-300 text-amber-950 rounded-bl-xs shadow-xs font-medium'
                          : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs shadow-xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Multi-Language Prompts */}
            <div className="p-2 bg-slate-100 border-t border-slate-200 flex items-center gap-2 overflow-x-auto text-[11px]">
              <span className="text-slate-500 font-bold whitespace-nowrap px-1">Quick:</span>
              <button
                type="button"
                onClick={() =>
                  handleSendMessage(
                    null,
                    'Where is my truck right now and when will it arrive?'
                  )
                }
                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-200 whitespace-nowrap cursor-pointer transition-colors"
              >
                "Where is my truck right now?"
              </button>
              <button
                type="button"
                onClick={() =>
                  handleSendMessage(null, 'गाड़ी अभी कहाँ तक पहुंची है और कब तक आएगी?')
                }
                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-200 whitespace-nowrap cursor-pointer transition-colors"
              >
                "गाड़ी अभी कहाँ तक पहुंची है?" (Hindi)
              </button>
              <button
                type="button"
                onClick={() =>
                  handleSendMessage(null, 'माझं पार्सल कधी पोहोचणार आहे?')
                }
                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 rounded-lg border border-slate-200 whitespace-nowrap cursor-pointer transition-colors"
              >
                "माझं पार्सल कधी पोहोचणार आहे?" (Marathi)
              </button>
              <button
                type="button"
                onClick={() =>
                  handleSendMessage(
                    null,
                    'I would like to speak directly with Customer Care Executive Ajay Malhotra'
                  )
                }
                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-blue-700 font-bold rounded-lg border border-blue-200 whitespace-nowrap cursor-pointer transition-colors"
              >
                "Connect to Executive Ajay Malhotra"
              </button>
            </div>

            {/* Message Input Form */}
            <form
              onSubmit={(e) => handleSendMessage(e)}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                placeholder={
                  selectedLanguage === 'ta'
                    ? 'உங்கள் செய்தியை உள்ளிடவும் (எ.கா: பார்சல் எப்போது வரும்?)...'
                    : selectedLanguage === 'hi'
                    ? 'यहाँ संदेश लिखें (उदा: पार्सल कब आएगा?)...'
                    : selectedLanguage === 'mr'
                    ? 'येथे संदेश लिहा (उदा: पार्सल कधी पोहोचेल?)...'
                    : selectedLanguage === 'es'
                    ? 'Escriba su mensaje aquí (ej: ¿Dónde está mi pedido?)...'
                    : 'Type your message in any language (தமிழ், English, हिन्दी, etc.)...'
                }
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={isSendingChat || !chatInput.trim()}
                className="p-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: Feedback Submission & Active Disputes (5 cols)*/}
        {/* ========================================================= */}
        <div className="lg:col-span-5 space-y-4">
          {/* Submit Verified Review */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <h3 className="font-bold text-sm text-slate-900">
                  Submit Delivery Feedback & Rating
                </h3>
              </div>
              <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                Verified
              </span>
            </div>

            <form onSubmit={handleFeedbackSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Select Order
                </label>
                <select
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                >
                  {customerOrders.map((ord) => (
                    <option key={ord.id} value={ord.id}>
                      {ord.id} • {ord.product} ({ord.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Rating
                </label>
                <div className="flex items-center gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 w-fit">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-0.5 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          (hoverRating || rating) >= star
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-bold text-slate-700">
                    {rating} / 5 Stars
                  </span>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                >
                  <option value="Packaging Quality">Packaging & Cryptographic Seal</option>
                  <option value="Delivery Speed">Delivery Speed & On-Time Arrival</option>
                  <option value="Driver Politeness">Courier Professionalism</option>
                  <option value="Product Condition">Zero Variance Tare Weight</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Observations & Review
                </label>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share details regarding your delivery experience..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingFeedback}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Verified Review</span>
              </button>
            </form>
          </div>

          {/* Active Dispute Center */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <h3 className="font-bold text-sm text-slate-900">
                  Active Dispute Center
                </h3>
              </div>
              <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                {disputedOrders.length} Issues Flagged
              </span>
            </div>

            {disputedOrders.length === 0 ? (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>No active claims or disputes on your account.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {disputedOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-rose-900 font-mono">{ord.id}</span>
                      <span className="text-[10px] font-bold bg-rose-200 text-rose-800 px-1.5 py-0.2 rounded">
                        Dispatcher Review Active
                      </span>
                    </div>
                    <div className="text-rose-800 font-medium">{ord.product}</div>
                    <p className="text-[11px] text-slate-600">
                      Safety audit in progress on Main Dashboard. Carrier supervisor assigned.
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
