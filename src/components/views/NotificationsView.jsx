import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, CheckCircle2, ShieldAlert, Mail, MessageSquare, Radio, Check } from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';

export function NotificationsView() {
  const { showToast } = useSystemState();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetch('/api/notifications')
      .then((r) => r.json())
      .then((d) => setNotifications(d))
      .catch((err) => console.warn('Failed to fetch notifications:', err));
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('All notifications marked as read', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Multi-Channel Alerts, Notifications & Escalation</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational escalation engine with SMS, email, webhook, and in-app audit tracking
          </p>
        </div>

        <button
          onClick={markAllRead}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
        >
          <Check className="w-4 h-4" />
          Mark All Read
        </button>
      </div>

      {/* Notifications Feed */}
      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`bg-white p-4 rounded-xl border transition-all flex items-start gap-3.5 shadow-xs ${
              n.unread ? 'border-blue-300 bg-blue-50/20' : 'border-slate-200'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                n.type === 'danger'
                  ? 'bg-red-50 text-red-600'
                  : n.type === 'warning'
                  ? 'bg-amber-50 text-amber-600'
                  : n.type === 'success'
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-blue-50 text-blue-600'
              }`}
            >
              {n.type === 'danger' && <ShieldAlert className="w-5 h-5" />}
              {n.type === 'warning' && <AlertTriangle className="w-5 h-5" />}
              {n.type === 'success' && <CheckCircle2 className="w-5 h-5" />}
              {n.type === 'info' && <Bell className="w-5 h-5" />}
            </div>

            <div className="flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm">{n.title}</span>
                <span className="text-[11px] text-slate-400">{n.time}</span>
              </div>

              <p className="text-slate-600 mt-1 text-xs leading-relaxed">{n.message}</p>

              <div className="mt-2.5 flex items-center gap-3 text-[11px] text-slate-400">
                <span>Channel: <b className="text-slate-700">{n.channel}</b></span>
                <span>•</span>
                <span>Target: <b className="text-slate-700">{n.recipient}</b></span>
                {n.unread && (
                  <span className="ml-auto text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    UNREAD
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

