import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Sparkles,
  Send,
  X,
  User,
  ShieldCheck,
  Globe,
  Sliders,
  CheckCircle2,
  RefreshCw,
  Phone,
  MessageSquare,
  Package,
  Clock,
  ArrowRight,
  ExternalLink,
  Eye,
  EyeOff,
  Key,
  Check,
  RotateCcw,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';

export function CustomerAIChatWidget({ onNavigateTab }) {
  const { recentOrders, showToast, customerProfile } = useSystemState();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('auto');
  const [selectedOrderId, setSelectedOrderId] = useState('#ORD-7842');
  const [isSending, setIsSending] = useState(false);
  const [isExecutiveTakeover, setIsExecutiveTakeover] = useState(false);
  const [activeExecutive, setActiveExecutive] = useState({
    name: 'Ajay Malhotra',
    role: 'Customer Care Executive (Main Platform)',
    status: 'Online',
  });
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Modifiable LLM Settings (Stored locally and synced with backend)
  const [llmSettings, setLlmSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('disruptioniq_llm_settings');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      temperature: 0.35,
      topP: 0.95,
      persona: 'concierge', // 'concierge' | 'technical' | 'friendly' | 'concise'
      detailLevel: 'medium', // 'short' | 'medium' | 'detailed'
      groundTruthEnforced: true,
      customApiKey: '',
      preferredLanguage: 'auto',
    };
  });

  const messagesContainerRef = useRef(null);

  // Filter orders for the selector based on user preference
  const custNameLower = (customerProfile?.name || 'praveen').toLowerCase();
  const customerOrders = recentOrders.filter(
    (o) =>
      (o.customer || '').toLowerCase().includes(custNameLower) ||
      (o.customer || '').toLowerCase().includes('priya') ||
      (o.customer || '').toLowerCase().includes('praveen') ||
      o.customerId === 'CUST-4018' ||
      o.id === '#ORD-7842' ||
      o.id === '#ORD-7621' ||
      o.id === '#ORD-7405'
  );

  // Poll chat stream & fetch backend settings on mount
  const fetchChat = async () => {
    try {
      const res = await fetch('/api/support/chat');
      if (res.ok) {
        const data = await res.json();
        const newMsgs = data.messages || [];
        setMessages((prev) => {
          if (!isOpen && newMsgs.length > prev.length && prev.length > 0) {
            setUnreadCount((c) => c + (newMsgs.length - prev.length));
          }
          return newMsgs;
        });
        if (data.activeExecutive) setActiveExecutive(data.activeExecutive);
        setIsExecutiveTakeover(!!data.executiveTakeover);
      }
    } catch (e) {
      console.warn('AI Chat poll error:', e);
    }
  };

  useEffect(() => {
    fetchChat();
    const interval = setInterval(fetchChat, 2500);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Only scroll the internal chat container, NEVER scroll the main dashboard page
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    }
  }, [isOpen, messages]);

  // Save Modifiable Settings
  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try {
      localStorage.setItem('disruptioniq_llm_settings', JSON.stringify(llmSettings));
      const res = await fetch('/api/support/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(llmSettings),
      });
      if (res.ok) {
        showToast('LLM model parameters updated successfully!', 'success');
        setShowSettingsDrawer(false);
      } else {
        showToast('Settings saved locally.', 'info');
      }
    } catch {
      showToast('Settings saved locally.', 'info');
    } finally {
      setIsSavingSettings(false);
    }
  };

  // Reset to Recommended Defaults
  const handleResetSettings = () => {
    const defaults = {
      temperature: 0.35,
      topP: 0.95,
      persona: 'concierge',
      detailLevel: 'medium',
      groundTruthEnforced: true,
      customApiKey: '',
      preferredLanguage: 'auto',
    };
    setLlmSettings(defaults);
    localStorage.setItem('disruptioniq_llm_settings', JSON.stringify(defaults));
    showToast('Reset LLM parameters to default recommended values.', 'info');
  };

  // Send message to LLM / Executive
  const handleSendMessage = async (textToSend = null) => {
    const text = textToSend || inputText;
    if (!text || !text.trim() || isSending) return;

    setIsSending(true);
    setInputText('');

    try {
      const res = await fetch('/api/support/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          language: selectedLanguage,
          orderId: selectedOrderId,
          settings: llmSettings,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.messages) {
          setMessages(data.messages);
        } else {
          fetchChat();
        }
      } else {
        showToast('Chat service encountered a temporary error.', 'warning');
      }
    } catch (e) {
      console.error('Chat error:', e);
      showToast('Network error contacting AI Concierge.', 'warning');
    } finally {
      setIsSending(false);
    }
  };

  // Quick Prompt Chips (Localized to Tamil if Tamil selected)
  const isTamil = selectedLanguage === 'ta';
  const quickPrompts = isTamil
    ? [
        { label: '📍 எங்கே பார்சல்?', query: 'எனது பார்சல் தற்போது எங்கு உள்ளது, எப்போது வந்து சேரும்?' },
        { label: '⚡ வருகை நேரம் (ETA)', query: 'எனது டெலிவரி எப்போது நடக்கும்? வருகை நேரம் சொல்லுங்கள்.' },
        { label: '🚗 டிரைவர் யார்?', query: 'பார்சல் கொண்டு வரும் டிரைவர் பெயர் மற்றும் போன் நம்பர் என்ன?' },
        { label: '🔒 எடை & SHA-256 சீல்', query: 'பார்சலின் எடைத்தராசு எடை மற்றும் SHA-256 சீல் விவரங்களை சரிபார்க்கவும்.' },
        { label: '👤 நிர்வாகி அஜய்', query: 'தலைமை தளத்தில் உள்ள வாடிக்கையாளர் சேவை அதிகாரி அஜய் மல்ஹோத்ராவிடம் பேச வேண்டும்.' },
        { label: '😄 ஒரு ஜோக் சொல்லு', query: 'டெலிவரி காத்திருக்கும் போது ஒரு ஜோக் சொல்லுங்கள்!' },
      ]
    : [
        { label: '📍 Where is my order?', query: 'Where is my active shipment right now and what is the current ETA?' },
        { label: '⚡ Delivery ETA', query: 'What is the exact estimated time of arrival for my delivery?' },
        { label: '🚗 Driver Details', query: 'Who is the driver delivering my laptop and what is his phone number?' },
        { label: '🔒 Verify SHA-256 Seal', query: 'Can you verify the photographic proof, tare scale weight, and SHA-256 seal for my package?' },
        { label: '👤 Connect to Human Executive', query: 'I would like to speak to customer care executive Ajay on the main platform.' },
        { label: '😄 Tell me a joke', query: 'Tell me a funny logistics joke while I wait for my delivery!' },
      ];

  return (
    <div className="fixed bottom-6 right-6 z-40 select-none font-sans">
      {/* 1. FLOATING LAUNCHER BUTTON */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-2.5 px-4 py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-2xl shadow-xl shadow-blue-500/30 transition-all duration-200 cursor-pointer border border-blue-400/40"
          title="Open DisruptionIQ Autonomous LLM Chatbot (ChatGPT-Style)"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-white" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white animate-pulse"></span>
          </div>

          <div className="text-left">
            <div className="text-xs font-bold flex items-center gap-1.5 leading-none">
              <span>AI Care Assistant</span>
              <Sparkles className="w-3 h-3 text-amber-300" />
            </div>
            <div className="text-[10px] text-blue-100 font-medium leading-none mt-1 flex items-center gap-1">
              <span>{isExecutiveTakeover ? 'Executive Live' : 'ChatGPT LLM Online'}</span>
              <span className="text-[9px] bg-blue-800/80 px-1 rounded font-mono">தமிழ் / Multi</span>
            </div>
          </div>

          {unreadCount > 0 && (
            <span className="w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {/* 2. EXPANDED CHAT WINDOW */}
      {isOpen && (
        <div className="w-[410px] h-[600px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-3.5 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/30">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-xs tracking-tight text-white">DisruptionIQ LLM Copilot</h3>
                  <span className="text-[9px] bg-blue-500/30 text-blue-300 border border-blue-400/30 px-1.5 py-0.2 rounded font-mono font-semibold">
                    Dynamic AI
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-300">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                  <span>
                    {isExecutiveTakeover
                      ? `Executive: ${activeExecutive.name} (Active)`
                      : `ChatGPT Mode • Temp: ${llmSettings.temperature.toFixed(2)}`}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                  showSettingsDrawer ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title="Modify LLM Parameters & Model Settings"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold">Settings</span>
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                title="Minimize Chatbot"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* MODIFIABLE SETTINGS DRAWER / PANEL                        */}
          {/* ========================================================= */}
          {showSettingsDrawer ? (
            <div className="flex-1 bg-slate-900 text-slate-200 p-4 overflow-y-auto space-y-4 animate-in slide-in-from-top-3 duration-200 text-xs font-sans">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-blue-400" />
                  <span className="font-bold text-sm text-white">Modifiable LLM Parameters</span>
                </div>
                <button
                  onClick={handleResetSettings}
                  className="text-[11px] text-slate-400 hover:text-amber-400 flex items-center gap-1 cursor-pointer transition-colors"
                  title="Reset to Recommended Defaults"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Defaults</span>
                </button>
              </div>

              {/* 1. Temperature Slider (Randomness / Creativity vs Determinism) */}
              <div className="space-y-1.5 bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">Temperature (Creativity & Variety)</span>
                  <span className="font-mono font-bold text-blue-400 text-sm">
                    {llmSettings.temperature.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={llmSettings.temperature}
                  onChange={(e) =>
                    setLlmSettings({ ...llmSettings, temperature: parseFloat(e.target.value) })
                  }
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>0.00 (Fixed / Exact)</span>
                  <span className="text-emerald-400">0.35 (Recommended)</span>
                  <span>1.00 (Creative ChatGPT)</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 leading-tight">
                  Higher temperature produces natural conversational variety so answers are never identical. Lower values stick strictly to telemetry facts.
                </p>
              </div>

              {/* 2. Top-P Nucleus Sampling */}
              <div className="space-y-1.5 bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">Top-P (Nucleus Vocabulary)</span>
                  <span className="font-mono font-bold text-purple-400 text-sm">
                    {llmSettings.topP.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="1.00"
                  step="0.05"
                  value={llmSettings.topP}
                  onChange={(e) =>
                    setLlmSettings({ ...llmSettings, topP: parseFloat(e.target.value) })
                  }
                  className="w-full accent-purple-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>0.10 (Narrow focus)</span>
                  <span className="text-purple-400">0.95 (Broad vocabulary)</span>
                  <span>1.00 (Unfiltered)</span>
                </div>
              </div>

              {/* 3. AI Persona Selection */}
              <div className="space-y-1.5 bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                <label className="font-bold text-slate-200 block">AI Persona Tone & Style</label>
                <select
                  value={llmSettings.persona}
                  onChange={(e) => setLlmSettings({ ...llmSettings, persona: e.target.value })}
                  className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="concierge">🛎️ Helpful AI Concierge (Polite, attentive, reassuring)</option>
                  <option value="friendly">😊 Friendly Companion (Casual, conversational, empathetic)</option>
                  <option value="technical">📊 Systems & Telematics Specialist (Precise, data-dense)</option>
                  <option value="concise">⚡ Express Bullet Points (Quick, crisp, minimal words)</option>
                </select>
              </div>

              {/* 4. Response Detail Level */}
              <div className="space-y-1.5 bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                <label className="font-bold text-slate-200 block">Response Length & Depth</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'short', label: 'Concise' },
                    { id: 'medium', label: 'Balanced' },
                    { id: 'detailed', label: 'In-Depth' },
                  ].map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setLlmSettings({ ...llmSettings, detailLevel: lvl.id })}
                      className={`py-1.5 px-2 rounded-lg text-center font-bold text-xs transition-colors cursor-pointer border ${
                        llmSettings.detailLevel === lvl.id
                          ? 'bg-blue-600 text-white border-blue-400'
                          : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Custom External API Key (Optional Gemini / OpenAI key) */}
              <div className="space-y-1.5 bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-200 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    <span>Custom Gemini / OpenAI Key (Optional)</span>
                  </label>
                </div>
                <div className="relative">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={llmSettings.customApiKey || ''}
                    onChange={(e) =>
                      setLlmSettings({ ...llmSettings, customApiKey: e.target.value })
                    }
                    placeholder="AIzaSy... (Paste Gemini Key for direct cloud LLM)"
                    className="w-full p-2 pr-9 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 font-mono focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  When empty, the platform automatically runs our high-performance local adaptive generative engine with zero downtime.
                </p>
              </div>

              {/* Actions: Save Settings */}
              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  disabled={isSavingSettings}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isSavingSettings ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>Save & Apply Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSettingsDrawer(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Controls Bar: Language (with Tamil) + Target Order */}
              <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
                {/* Language Selector with Tamil */}
                <div className="flex items-center gap-1.5 flex-1">
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer w-full"
                  >
                    <option value="auto">🌐 Auto-Detect</option>
                    <option value="ta">🇮🇳 தமிழ் (Tamil)</option>
                    <option value="en">🇬🇧 English</option>
                    <option value="hi">🇮🇳 हिन्दी (Hindi)</option>
                    <option value="mr">🚩 मराठी (Marathi)</option>
                    <option value="es">🇪🇸 Español</option>
                    <option value="fr">🇫🇷 Français</option>
                    <option value="de">🇩🇪 Deutsch</option>
                    <option value="ja">🇯🇵 日本語</option>
                    <option value="ar">🇸🇦 العربية</option>
                  </select>
                </div>

                {/* Target Order Selector */}
                <div className="flex items-center gap-1.5 flex-1">
                  <Package className="w-3.5 h-3.5 text-slate-500" />
                  <select
                    value={selectedOrderId}
                    onChange={(e) => setSelectedOrderId(e.target.value)}
                    className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer w-full font-mono"
                  >
                    {customerOrders.map((ord) => (
                      <option key={ord.id} value={ord.id}>
                        {ord.id} ({ord.product})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Messages Stream */}
              <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/50 text-xs">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-400">
                    <Bot className="w-10 h-10 text-slate-300 mb-2" />
                    <p className="font-bold text-xs text-slate-700">DisruptionIQ Conversational LLM</p>
                    <p className="text-[11px] mt-1 text-slate-500 max-w-xs leading-relaxed">
                      {isTamil
                        ? 'வணக்கம்! உங்கள் ஆர்டர், டெலிவரி நிலை, ஓட்டுநர் விவரங்கள் பற்றி தமிழில் கேட்கலாம்.'
                        : `Ask anything regarding order ${selectedOrderId}, driver telematics, SHA-256 seals, or request human executive takeover.`}
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isCustomer = msg.sender === 'customer';
                    const isExecutive = msg.sender === 'executive';

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                      >
                        <div className="flex items-center gap-1.5 mb-1 px-1 text-[10px] text-slate-400">
                          {!isCustomer && isExecutive && (
                            <span className="font-bold text-amber-600 flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {msg.senderName || 'Ajay Malhotra (Main Desk)'}
                            </span>
                          )}
                          {!isCustomer && !isExecutive && (
                            <span className="font-bold text-blue-600 flex items-center gap-1">
                              <Bot className="w-3 h-3" />
                              {msg.senderName || 'DisruptionIQ AI'}
                            </span>
                          )}
                          {isCustomer && (
                            <span className="font-semibold text-slate-500">
                              You ({customerProfile?.name || 'praveen'})
                            </span>
                          )}
                          <span>•</span>
                          <span>{msg.timestamp}</span>
                        </div>

                        <div
                          className={`max-w-[88%] rounded-2xl p-3 shadow-xs text-xs leading-relaxed whitespace-pre-wrap ${
                            isCustomer
                              ? 'bg-blue-600 text-white rounded-tr-xs'
                              : isExecutive
                              ? 'bg-amber-50 text-amber-950 border border-amber-200 rounded-tl-xs'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-tl-xs'
                          }`}
                        >
                          {msg.text}

                          {/* Dynamic LLM parameter footer on AI answers */}
                          {!isCustomer && !isExecutive && (
                            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                              <span className="text-emerald-600 font-semibold flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3" />
                                {msg.parameters?.engine || 'Adaptive LLM'}
                              </span>
                              <span>
                                Temp: {msg.parameters?.temperature !== undefined ? msg.parameters.temperature : llmSettings.temperature.toFixed(2)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}

                {isSending && (
                  <div className="flex items-center gap-2 text-slate-500 text-xs italic p-2 bg-white rounded-xl border border-slate-200 shadow-2xs">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                    <span>
                      {isTamil
                        ? 'செயற்கை நுண்ணறிவு பதிலளிக்கிறது...'
                        : 'ChatGPT LLM is synthesizing dynamic response...'}
                    </span>
                  </div>
                )}
              </div>

              {/* Quick Prompt Chips (Tamil / English) */}
              <div className="p-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                {quickPrompts.map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(chip.query)}
                    disabled={isSending}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 rounded-full text-[10px] font-semibold whitespace-nowrap transition-colors cursor-pointer border border-slate-200 hover:border-blue-200"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {/* Input Box */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    isTamil
                      ? 'தமிழில் எதையும் கேளுங்கள் (எ.கா: டிரைவர் எண் என்ன?)...'
                      : 'Ask anything in Tamil, English, Hindi, or any language...'
                  }
                  disabled={isSending}
                  className="flex-1 py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={isSending || !inputText.trim()}
                  className="p-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
                  title="Send Message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}
