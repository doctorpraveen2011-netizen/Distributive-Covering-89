import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import 'leaflet/dist/leaflet.css';
import './index.css';

const rootEl = document.getElementById('root');
if (rootEl) {
  try {
    ReactDOM.createRoot(rootEl).render(<App />);
  } catch (err) {
    console.error('Fatal Mount Error:', err);
    rootEl.innerHTML = `
      <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#fff;padding:24px;font-family:sans-serif;">
        <div style="max-width:500px;width:100%;border:1px solid #e2e8f0;border-radius:16px;padding:24px;box-shadow:0 10px 25px rgba(0,0,0,0.05);">
          <h2 style="font-size:16px;font-weight:700;color:#0f172a;margin-bottom:8px;">Dashboard Startup Handled</h2>
          <pre style="background:#fef2f2;border:1px solid #fee2e2;padding:12px;border-radius:8px;font-size:11px;color:#dc2626;overflow:auto;">${err.message}</pre>
          <button onclick="localStorage.clear();sessionStorage.clear();window.location.reload();" style="margin-top:16px;width:100%;padding:10px;background:#2563eb;color:#fff;border:none;border-radius:10px;font-weight:700;cursor:pointer;">Clear Storage & Reload</button>
        </div>
      </div>
    `;
  }
}

