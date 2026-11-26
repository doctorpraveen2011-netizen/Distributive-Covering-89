# DISRUPTIONIQ (DISTRIBUTIVE COVERING) — SYSTEM MEMORY & STATE CONTEXT

**Document Version:** 1.1.0  
**Status:** Living System Memory (Full Feature Endpoints & Google Maps Engine Active)  
**Reference Visual:** ![Reference Architecture Dashboards](assets/reference_architecture_dashboards.jpg)  

---

## 1. Project Context & Environment
- **Project Name:** DisruptionIQ (Runtime Brand: *Distributive Covering*)
- **Repository Root:** `c:\Users\PRAVEEN\OneDrive\Desktop\praveen hash`
- **Frontend URL:** `http://localhost:3000` (Vite + React + Tailwind + Google Maps Tile Engine)
- **Backend API URL:** `http://localhost:5000` (Node.js / Express Authoritative Server)
- **Proxy Configuration:** `http://localhost:3000/api/*` $\rightarrow$ `http://localhost:5000/api/*`

---

## 2. Feature Views & Synthetic REST Endpoints

| Sidebar Feature | URL / Tab | REST API Endpoint | Purpose & Capabilities |
| :--- | :--- | :--- | :--- |
| **Dashboard** | `Dashboard` | `GET /api/metrics`, `/api/map-nodes` | High-level supply chain executive KPIs, interactive Google Map, live vehicle tracking, donut chart, trend charts. |
| **Orders** | `Orders` | `GET /api/orders`, `POST /api/orders` | Multi-tier priority orders (`Critical Emergency` to `P4 Standard`), status filtering, atomic stock reservation, evidence links. |
| **Shipments** | `Shipments` | `GET /api/shipments`, `GET /api/shipments/:id`, `POST /api/shipments/:id/gps-update`, `POST /api/shipments/:id/telemetry-tick`, `GET/POST /api/gps/config` | 12 active multi-modal freight corridors across India, real-time GPS updating with API keys, HTML5 hardware device GPS sync, auto-tracking simulator, 3-panel UI layout. |
| **Inventory** | `Inventory` | `GET /api/inventory`, `POST /api/inventory/reorder` | Multi-hub stock ledger (`Total - Reserved - Damaged`), reorder thresholds, one-click replenishment PO generation. |
| **Warehouses** | `Warehouses` | `GET /api/warehouses` | 5 regional fulfillment hubs (Delhi, Mumbai, Pune, Bengaluru, Hyderabad), capacity, dock bays, 2D floorplan viewer. |
| **Suppliers** | `Suppliers` | `GET /api/suppliers`, `POST /api/suppliers/reorder` | Upstream vendor monitoring (Gujarat Chem, Chennai Components, Bengaluru Agri), active purchase orders (POs), emergency PO issuance. |
| **Customers** | `Customers` | `GET /api/customers` | Customer profiles (Priya Sharma, Amit Patel, Neha Gupta, etc.), lifetime value, PIN code, verification tiers, preference records. |
| **Digital Twin** | `Digital Twin` | `GET /api/digital-twin` | Live IoT telematics (Speed, RPM, Fuel, Tire PSI, Cargo temp), GPS accuracy, Google Map corridor, terminal-style micro-event log. |
| **Disruptions** | `Disruptions & Recovery` | `GET /api/disruptions`, `POST /api/disruptions/:id/recover`, `POST /api/disruptions/inject` | Autonomous disruption detection, financial risk modeling, multi-strategy recovery optimizer, simulation triggers. |
| **Analytics** | `Analytics` | `GET /api/analytics` | Brier score calibration (0.042), mean ETA error (±14.2m), carrier partner scorecard (FastLogix, BlueDart, Delhivery), SLA breakdown. |
| **Reports** | `Reports` | `GET /api/reports` | Cryptographic evidence archive, SHA-256 digests, tamper-proof verification badges, printable PDF dossiers. |
| **Notifications**| `Notifications` | `GET /api/notifications` | Multi-channel dispatch log (In-App, SMS, Email, Webhook), priority escalation, read/unread states. |
| **Settings** | `Settings` | `GET /api/settings`, `POST /api/settings` | Policy thresholds, max auto-approval cost delta, GIS and Doppler radar integration switches. |

---

## 3. Google Maps Integration Architecture
- **Engine:** Leaflet 1.9.4 with authenticated Google Maps tile layers (`mt0` - `mt3`).
- **Layer Types:**
  - `roadmap`: Google Maps vector roads, highways, and transit arteries.
  - `satellite`: High-resolution photorealistic satellite imagery.
  - `hybrid`: Satellite photography with road overlays and boundaries.
  - `terrain`: Topographic elevation and terrain contours.
- **Dynamic Entities Rendered:**
  - **Warehouses:** 3D blue circular pins with pulse rings and stock health popups.
  - **Suppliers:** Teal factory markers with lead time and reliability ratings.
  - **Live Vehicles:** Truck `#TRK-4587` with real-time GPS pulsating marker moving along the Mumbai-Pune corridor.
  - **Disruptions:** Hazard beacons with animated radar ping shockwaves.
  - **Transit Polylines:** Real highway corridors connecting hubs.

---

## 4. Expanded Synthetic Fleet & Real-Time GPS Telematics (v1.2.0)
- **12 Real-World Corridors Supported:**
  1. `TRK-2940 / SHP-1026`: Surat $\rightarrow$ Mumbai Corridor (BlueDart Logistics, Mahesh Verma, 4.2°C Cold Chain, 72% done).
  2. `TRK-4587 / SHP-1025`: Mumbai Port $\rightarrow$ Pune Viman Nagar (FastLogix Express, Rajesh Kumar, 21.4°C, 45% done, Delayed).
  3. `TRK-8812 / SHP-1027`: Delhi Fulfillment $\rightarrow$ Noida Sector 62 (Delhivery Secure, Sunil Yadav, High-Value Smart Watch Vault, 60% done).
  4. `TRK-9901 / SHP-1028`: Delhi Hub $\rightarrow$ Mohali Sector 71 (FastLogix Critical Ambulance Corridor, Harpreet Singh, 100% Delivered).
  5. `TRK-5521 / SHP-1029`: Bengaluru Peenya $\rightarrow$ Chennai Guindy Depot (Ecom Express, S. Karthik, Electronics Micro-Controllers, 38% done).
  6. `TRK-3109 / SHP-1030`: Hyderabad Aero Hub $\rightarrow$ Pune Chakan MIDC (BlueDart Heavy Haul, Praveen Rao, CNC Castings, 54% done).
  7. `TRK-7744 / SHP-1031`: Ahmedabad GIDC $\rightarrow$ Jaipur Civil Lines (FastLogix Express, Ramesh Patel, 5.8°C Cold Chain Vaccines, 81% done).
  8. `TRK-6610 / SHP-1032`: Kolkata Dankuni $\rightarrow$ Bhubaneswar Master Canteen (Delhivery Freight, Amitava Roy, 22.0°C Diagnostic Reagents, 28% done).
  9. `TRK-1145 / SHP-1033`: Lucknow Transport Nagar $\rightarrow$ Varanasi Cantt (SafeXpress Linehaul, Akhilesh Tiwari, Textile Spares, 65% done).
  10. `TRK-8290 / SHP-1034`: Kochi Vallarpadam $\rightarrow$ Coimbatore SIDCO (Kerala Cargo Line Reefer, Manoj Nair, -18.5°C Deep Freeze, 42% done).
  11. `TRK-4322 / SHP-1035`: Guwahati ISBT $\rightarrow$ Shillong Police Bazar (Northeast Highline, Biren Barua, 3.9°C Antivenoms & Vaccines, 78% done).
  12. `TRK-9150 / SHP-1036`: Indore Pithampur SEZ $\rightarrow$ Bhopal MP Nagar (Central Transit, Devendra Bundela, 22.9°C EV Battery Modules, 50% done).
- **GPS & API Key Capabilities:**
  - **Google Maps API Key:** Can be entered & stored in LocalStorage/backend config to authenticate vector client SDKs.
  - **IoT Ingestion API Key:** `IQ_GPS_LIVE_2026_K8X91` for authenticating telemetry webhook posts via `POST /api/shipments/:id/gps-update`.
  - **Cryptographic Evidence Hashing:** Every incoming GPS coordinate fix computes a SHA-256 tamper-evident digest.
  - **HTML5 Real Device GPS Sync:** `navigator.geolocation.watchPosition` pins the vehicle directly to the user's real physical coordinates with real-time latitude, longitude, and accuracy ($\pm$Xm).
  - **Auto-Tracking Simulator:** 2-second streaming ticker interpolating vehicles along their real highway coordinates.

---

## 5. Inventory Intelligence & Replenishment Dispatch (v1.3.0)
- **Reference Image:** `assets/inventory_intelligence_replenishment_reference.jpg`
- **Default Focus Item:** `#SKU-004 • Fresh Tomatoes (Grade A)`
- **Stock Math Invariant:** $\text{Eligible Available} = \text{Total Physical} - \text{Reserved} - (\text{Damaged} + \text{On-Hold} + \text{Expired})$.
  - Verified for SKU-004: $393 - 35 - 10 = 348$.
- **3-Panel Architecture:**
  - **Left Panel:** SKU Meta (`#SKU-004`, `FEFO Batch Control`), Stock Formula Invariant card, and 5-batch detail list (`SKU-0011` to `SKU-0065`).
  - **Central Workspace:** Warehouse & Rack Assignment (`Bengaluru Hub Bin: C2-01-01`), SVG Warehouse Pallet Rack Schema, 3 KPI metric cards, Inspection & Packing checklist, and Video/Camera Inspection with live camera feed image & SHA-256 batch validation badge.
  - **Right Panel:** Warehouse Rack Metrics, Automated RESTOCK trigger levels stepper with `+ Reorder 100` action, Atomic Row Locks Enforced alert cards, and Primary Action Buttons (`+ Reorder 100`, `+ Force Recalibrate`, `Report Stock Discrepancy`).
- **REST Endpoints:** `GET /api/inventory`, `GET /api/inventory/:sku`, `POST /api/inventory/reorder`, `POST /api/inventory/recalibrate`, `POST /api/inventory/discrepancy`.
- **Multi-SKU Coverage:** 12 synthetic SKUs spanning Perishables, Pharmaceuticals, High-Value Electronics, Groceries, Medical Kits, Semiconductors, Heavy Castings, and Bio Vaccines.
