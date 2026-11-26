# 🚚 Distributive Covering — Enterprise AI/ML Supply Chain & Autonomous Disruption Intelligence

[![React](https://img.shields.io/badge/Frontend-React%2018%20%7C%20Vite%206-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Google Maps](https://img.shields.io/badge/GIS-Google%20Maps%20%7C%20Roads%20API-4285F4?logo=google-maps&logoColor=white)](https://developers.google.com/maps)
[![AI/ML](https://img.shields.io/badge/ML-Isolation%20Forest%20%7C%20XGBoost%20%7C%20TreeSHAP-FF6F00?logo=scikit-learn&logoColor=white)](https://xgboost.ai/)
[![Multi-LLM](https://img.shields.io/badge/Intelligence-Gemini%20%7C%20GPT--4o%20%7C%20Claude%20%7C%20DeepSeek-8E75C2)](https://ai.google.dev/)

An enterprise-grade, multi-role supply chain and fleet intelligence platform combining **real-time Google Maps telemetry**, **machine learning anomaly detection**, **explainable AI (TreeSHAP)**, and an **autonomous conversational copilot (Distributive IQ)** backed by 7-tier persistent memory, RAG knowledge ground-truth, and 8 specialized autonomous agents.

---

## 🌟 Executive System Capabilities

### 1. Advanced Truck Action & Anomaly Detection Pipeline
- **GPS Ingestion & Validation:** Filters duplicate, out-of-order, or invalid coordinate telemetry with horizontal accuracy checks.
- **2D Linear Kalman Noise Filtering:** Smooths raw latitude/longitude points and minimizes multipath reflection jumps ($R = 4.2\text{ m}^2, Q = 0.08$).
- **Google Roads API Map Matching:** Automatically snaps noisy GPS traces to real road geometries and confirms corridor adherence.
- **Unsupervised Outlier Detection (Isolation Forest):** Flags anomalous kinematics candidates in real time (e.g. anomaly score $> 0.60$).
- **Multi-Class Action Classification (XGBoost):** Classifies driving states into 12 granular actions (`NORMAL_TRANSIT`, `UNUSUAL_STOP`, `AGGRESSIVE_ACCELERATION`, `HARD_BRAKING`, `MONSOON_FLOOD_STANDSTILL`, `ROUTE_DEVIATION`, etc.) at $>94.2\%$ Macro F1.
- **Explainable AI (TreeSHAP):** Decomposes every prediction into human-readable feature importance attributions (`standstill_dwell_time`, `speed_delta_per_sec`, `incline_load_ratio`) so operations teams understand *why* an event was triggered.

```mermaid
flowchart TD
    A[TRUCK GPS DATA] --> B[GPS VALIDATION]
    B --> C[2D KALMAN NOISE FILTERING]
    C --> D[GOOGLE ROADS API MATCHING]
    D --> E[FEATURE ENGINEERING]
    E --> F[ISOLATION FOREST ANOMALY CANDIDATE]
    F --> G[XGBOOST ACTION CLASSIFIER]
    G --> H[TREESHAP ATTRIBUTION ENGINE]
    H --> I[LIVE GOOGLE MAPS VISUALIZATION]
    I --> J[AUTONOMOUS DISRUPTION DISPATCH]
```

### 2. High-Precision Google Maps Telematics Integration
- **Live Interactive Map:** Roadmap, Satellite, Hybrid, and Terrain rendering with smooth vehicle markers.
- **Dynamic Corridor Visualization:** Real-time planned route, actual historical trace, remaining corridor, and geofence checkpoints.
- **Contextual Anomaly Markers:** Visual indicators for standstill bottlenecks, relief stations, and flood zones (e.g. NH-48 Khopoli Ghat KM 74).
- **Historical Route Playback:** Full step-by-step playback with synchronized speed profiles, tare weight scales, and cold-chain temperature telemetry.

### 3. Distributive IQ Conversational Intelligence & Autonomous Copilot
- **Multi-Turn Context & Streaming:** Real-time Server-Sent Events (SSE) streaming with interactive Markdown tables, KaTeX formula cleanup, and deep reasoning accordions.
- **7-Tier Persistent Memory Engine:**
  1. *Short-Term Memory* (Active conversational window)
  2. *Long-Term Memory* (Historical operational patterns)
  3. *Episodic Memory* (Specific incident traces like TRK-4587 standstill)
  4. *Semantic Memory* (Corridor knowledge and geographical risk profiles)
  5. *User Preference Memory* (Role-specific settings and primary delivery addresses)
  6. *Project Memory* (Regulatory compliance SLAs and cargo temperature thresholds)
  7. *Conversational Memory* (Session summaries and topic tagging)
- **RAG Knowledge Base & Ground-Truth Citations:** Ingests logistics SOPs, vehicle telemetry specifications, and corridor advisories with exact document and section citations.
- **Multi-LLM Gateway:** Pluggable orchestration supporting Google Gemini 1.5 Pro, OpenAI GPT-4o, Anthropic Claude 3.5 Sonnet, DeepSeek V3, and an offline Local Adaptive Neural Engine.
- **8 Autonomous Logistics Agents:**
  - `AGENT-01: Corridor Risk & Weather Forecaster`
  - `AGENT-02: Standby Relief Driver Dispatcher`
  - `AGENT-03: Cold-Chain & Reefer Compliance Auditor`
  - `AGENT-04: Dynamic Fleet Rerouter & Flyover Bypass`
  - `AGENT-05: Tariff & Fuel Cost Optimizer`
  - `AGENT-06: Customer Proactive SLA Recovery`
  - `AGENT-07: Cryptographic Evidence Sealer (SHA-256)`
  - `AGENT-08: Executive Situational Briefing Generator`

### 4. Tri-Dashboard Synchronized Architecture
- **Admin Control Platform:** Holistic fleet tracking, multi-table grid (Disruptions, Recent Orders, Inventory), holographic GIS, and autonomous override controls.
- **Customer Portal (Praveen):** Order tracking, pre-purchase chat, instant address feasibility checks, and transparent delivery evidence.
- **Warehouse Worker Operations (Rohit Kumar):** Floor operations deck, bin/rack management, barcode scanning, and FEFO batch inspection.

---

## 📂 Project Structure

```text
├── data/                       # Authoritative JSON datastores (warehouses, trajectories, intelligence)
├── database/                   # Database schemas and migration scripts
├── public/                     # Static assets and icons
├── server/                     # Backend Express API & Microservices
│   ├── intelligenceStore.js    # Distributive IQ REST API & SSE streaming gateway
│   ├── services/
│   │   ├── multiLlmGateway.js  # Unified Multi-LLM provider gateway & domain intelligence
│   │   └── ragEngine.js        # Document chunking, hybrid search, and citation engine
│   └── routes/                 # Telematics, shipments, and orders endpoints
├── src/                        # React 18 Application Source
│   ├── components/
│   │   ├── admin/              # Admin dashboard, supply chain maps, and KPI cards
│   │   ├── common/             # Navigation sidebar, global search header, modals
│   │   ├── customer/           # Customer portal dashboard and tracking
│   │   ├── intelligence/       # Distributive IQ AI Copilot, Markdown renderer, modals
│   │   ├── mapping/            # Google Maps action tracker, roads & route overlays
│   │   ├── modals/             # Evidence inspection, driver transfer, search modals
│   │   ├── views/              # Dedicated sidebar views (Orders, Inventory, Analytics, etc.)
│   │   └── worker/             # Warehouse worker dashboard & floor controls
│   ├── context/
│   │   └── SystemStateContext.jsx # Authoritative global state, simulation, and auth
│   ├── App.jsx                 # Top-level application router and view switcher
│   └── main.jsx                # Application root entry point
├── server.js                   # Authoritative DisruptionIQ backend server (Port 5000)
├── vite.config.js              # Vite configuration & reverse proxy routing
└── package.json                # Project dependencies and npm scripts
```

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0 or higher recommended)
- [npm](https://www.npmjs.com/) (v9.0 or higher)

### 1. Clone the Repository
```bash
git clone https://github.com/doctorpraveen2011-netizen/Distributive-Covering-89.git
cd Distributive-Covering-89
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env` and provide your API keys:
```bash
cp .env.example .env
```
Key configuration parameters:
```ini
# Google Maps Integration
VITE_GOOGLE_MAPS_API_KEY=your_browser_maps_javascript_api_key
GOOGLE_MAPS_SERVER_API_KEY=your_server_roads_and_routes_api_key

# Multi-LLM Gateway Providers (Optional / Fallback to Local Adaptive Engine)
GEMINI_API_KEY=your_google_gemini_api_key
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
DEEPSEEK_API_KEY=your_deepseek_api_key

# Backend Configuration
PORT=5000
VITE_API_URL=http://localhost:5000
```

### 4. Run the Project
Start both the backend server and the frontend client:

**Terminal 1 — Backend DisruptionIQ Server:**
```bash
node server.js
```
*Backend runs on `http://localhost:5000`*

**Terminal 2 — Frontend Vite Application:**
```bash
npm run dev
```
*Frontend runs on `http://localhost:3000`*

---

## 🧪 Testing & Verification

Run automated test suites to verify backend intelligence endpoints, ML action detection, and telematics pipelines:

```bash
# Verify AI Copilot Endpoints & Memory Engine
node scratch/test_copilot_verification.cjs

# Verify Real-Time Chat SSE Stream
node scratch/test_chat_stream.cjs

# Verify Action Detection & Kinematics
node test_action_detection.js
```

---

## 🔒 Security & Data Integrity
- **Zero Raw Secret Commits:** Strict `.gitignore` rules prevent `.env`, logs, or credentials from leaking.
- **Separation of Keys:** Browser-facing Google Maps keys are referrer-restricted; server-side APIs (Roads, Routes, LLMs) remain guarded on the backend.
- **Cryptographic Evidence Sealing:** Every telematics incident and driver transfer generates a verifiable SHA-256 tamper-evident digital seal.

---

## 📄 License
This project is proprietary and confidential. Developed for Distributive Covering Enterprise Supply Chain Intelligence.
