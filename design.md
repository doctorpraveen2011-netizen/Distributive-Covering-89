# DISRUPTIONIQ (DISTRIBUTIVE COVERING) — DESIGN SYSTEM & UI/UX SPECIFICATIONS

**Document Version:** 1.0.0  
**Status:** Visual Design Standard  
**Reference Visual:** ![Reference Architecture Dashboards](assets/reference_architecture_dashboards.jpg)  

---

## 1. Visual Identity & Design Philosophy

The DisruptionIQ interface (branded as **Distributive Covering** in runtime views) is designed for high-density, mission-critical operational intelligence. It marries consumer-facing clarity with industrial-grade telemetry monitoring.

### Key Principles:
1. **Ultra-Legibility & Information Density:** Minimal decorative clutter; high contrast ratios; crisp borders; micro-labels with clear semantic hierarchies.
2. **Synchronized Tri-Perspective Paradigm:** A unified aesthetic language shared across Executive Admin, Customer Care / Shopper, and Warehouse Handheld terminals.
3. **Status-First Color Signifiers:** Instant chromatic feedback for health, warning, emergency, and delay states.
4. **Authenticity & Provenance Verification:** Explicit visual distinction between physical IoT telemetry and synthetic simulation models.

---

## 2. Design Tokens & Color Palette

### 2.1 Color Tokens
| Token Name | Hex Code | Semantic Role |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F8FAFC` (Slate-50) | Main application background |
| `--bg-surface` | `#FFFFFF` (White) | Card, container, and drawer surfaces |
| `--border-subtle` | `#E2E8F0` (Slate-200) | Structural card borders and dividers |
| `--border-focus` | `#3B82F6` (Blue-500) | Input and active card focus outline |
| `--brand-primary` | `#2563EB` (Blue-600) | Primary brand accent, active navigation pills, primary CTAs |
| `--brand-primary-hover` | `#1D4ED8` (Blue-700) | Hover state for primary buttons |
| `--brand-accent-light` | `#EFF6FF` (Blue-50) | Active menu background, selected table rows |
| `--text-primary` | `#0F172A` (Slate-900) | Card headings, major metrics, primary body copy |
| `--text-secondary` | `#64748B` (Slate-500) | Subheadings, table headers, metadata timestamps |
| `--text-muted` | `#94A3B8` (Slate-400) | Placeholders, inactive icons, keyboard shortcuts |

### 2.2 Semantic State Indicators
| Priority / State | Accent Color | Badge Background | Badge Text | Example Context |
| :--- | :--- | :--- | :--- | :--- |
| **Critical Emergency** | `#EF4444` (Red-500) | `#FEE2E2` (Red-100) | `#991B1B` (Red-800) | P0 Priority, Stockout Risk, Late Alert |
| **P1 Urgent / Investigating** | `#F59E0B` (Amber-500) | `#FEF3C7` (Amber-100) | `#92400E` (Amber-800) | P1 Priority, Low Stock, Active Delay |
| **P2 High-Value** | `#8B5CF6` (Purple-500) | `#EDE9FE` (Purple-100) | `#5B21B6` (Purple-800) | Electronics, Secure Freight, Active Fleet |
| **P3 Time-Sensitive** | `#06B6D4` (Cyan-500) | `#CFFAFE` (Cyan-100) | `#155E75` (Cyan-800) | Groceries, Perishables, In-Transit |
| **P4 Standard** | `#64748B` (Slate-500) | `#F1F5F9` (Slate-100) | `#334155` (Slate-700) | Routine Delivery, Completed Tasks |
| **Success / Healthy** | `#10B981` (Emerald-500)| `#D1FAE5` (Emerald-100)| `#065F46` (Emerald-800)| On-Time Rate, In-Stock, Delivered |

---

## 3. Typography & Micro-Layout

- **Primary Font:** Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif.
- **Monospace Font (Telemetry & Coordinates):** "JetBrains Mono", "SF Mono", Consolas, monospace.
- **Hierarchy:**
  - Metric Big Numbers: `text-2xl` to `text-3xl font-bold tracking-tight text-slate-900`
  - Card Titles: `text-sm font-semibold text-slate-800`
  - Table Headers: `text-xs font-semibold uppercase tracking-wider text-slate-500`
  - Badges & Pills: `text-[11px] font-medium px-2 py-0.5 rounded-full inline-flex items-center gap-1`

---

## 4. Component Architecture Breakdown (Reference Match)

### 4.1 Main Platform / Admin Dashboard
```
+----------------------------------------------------------------------------------------------------+
| [Logo] Distributive Covering   [Search: Ctrl+K]            [● System Online]  [Bell: 4]  [Admin Avatar] |
+---------------+------------------------------------------------------------------------------------+
| [Sidebar]     | [KPI 1: 1,248 Orders] [KPI 2: 92.4% On-Time] [KPI 3: 842 Active] [KPI 4: 96.7% Health]  |
| - Dashboard * |------------------------------------------------------------------------------------|
| - Orders      | [Supply Chain Network Map - GIS]            | [Shipment Details: Truck #TRK-4587] |
| - Shipments   | - Tabs: Live | Simulated                    | - Driver: Rajesh Kumar (Delayed)    |
| - Inventory   | - Delhi, Mumbai, Pune, Bengaluru nodes      | - ETA: 2h 15m | Progress: 45%       |
| - Warehouses  |---------------------------------------------+--------------------------------------|
| - Suppliers   | [Order Priority Donut Chart]                | [Delivery Performance Trend Chart]  |
| - Customers   | - Critical (2%), P1 (8%), P2 (15%)...       | - On-Time vs Late Rate (Apr 20-26)  |
| - Digital Twin|---------------------------------------------+--------------------------------------|
| - Disruptions | [Recent Disruptions Table]                  | [Top Inventory Alerts] [Recent Orders]|
| - Analytics   | - DIS-001 Late Shipment (Pune, MH)          | - Paracetamol 2,340    - #ORD-7842   |
| - Reports     | - DIS-002 Supplier Delay (Delhi, DL)        | - Fresh Tomatoes 48    - #ORD-7841   |
| - Settings    | - DIS-003 Stock Shortage (Bengaluru)        | - Rice 5kg 412         - #ORD-7840   |
|               +------------------------------------------------------------------------------------+
|               | [Toggle: Live Data  <========o>  Simulation Mode]                                  |
+---------------+------------------------------------------------------------------------------------+
```

### 4.2 Customer Dashboard
```
+----------------------------------------------------------------------------------------------------+
| [Logo] Distributive Covering   [Search Products / Tracking...]              [Bell] [Priya Sharma]  |
+---------------+------------------------------------------------------------------------------------+
| [Sidebar]     | Hello, Priya! Find the best products and track your orders.                        |
| - Home *      | [ Search for products, SKUs or ask our AI assistant...                  [Search] ] |
| - Shop        |------------------------------------------------------------------------------------|
| - My Orders   | [Delivery Feasibility] [AI Assistant]      [Track Shipment]      [My Orders]       |
| - Track Ship  | Check before you buy   Chat with our AI    Live updates          View order history|
| - Preferences |------------------------------------------------------------------------------------|
| - Evidence    | Featured Products:                                 | Your Order Summary:           |
| - Support     | [Laptop 15" - ₹53,990] [Headphones - ₹4,599]       | - #ORD-7842 In Transit        |
| - Settings    | [Smart Watch - ₹12,999] [Air Purifier - ₹8,999]    | - #ORD-7819 Delivered         |
|               |----------------------------------------------------+-------------------------------|
|               | Recent Notifications:                              | [Ask Our AI Assistant Widget] |
|               | "Your order #ORD-7842 is now out for delivery"     | #ORD-7842 ETA 12:30           |
+---------------+------------------------------------------------------------------------------------+
```

### 4.3 Worker / Logistics Handheld Dashboard
```
+----------------------------------------------------------------------------------------------------+
| [Logo] Distributive Covering   [Search tasks, shipments, scan barcode...]   [● Online] [Rohit Kumar]|
+---------------+------------------------------------------------------------------------------------+
| [Sidebar]     | [Assigned: 12]       [In Progress: 5]       [Completed: 8]       [Pending Issues: 1] |
| - My Tasks *  |------------------------------------------------------------------------------------|
| - Picking     | Today's Tasks:                                     | Scan Product / Package:       |
| - Packing     | - TK-001 | Picking | A1-02-03 | High | In Prog     | [Barcode / QR Graphic]        |
| - Loading     | - TK-002 | Packing | B2-01-01 | Med  | Pending     | [ Open Scanner Button ]       |
| - Shipments   | - TK-003 | Loading | Dock 1   | High | Assigned    |-------------------------------|
| - Scan & Ver  | - TK-004 | Picking | A3-01-02 | Med  | In Prog     | Current Shipment: #SHP-1025   |
| - Updates     |----------------------------------------------------+ Truck @TRK-4587 | ETA 2h 15m   |
| - Reports     | Warehouse Map (Interactive 2D Floorplan):          | Quick Actions:                |
| - Help        | [Aisle A1-A3] [Aisle B1-B3] [Packing] [Dock 1-3]   | [Report Issue] [Request Assist]|
+---------------+------------------------------------------------------------------------------------+
```

---

## 5. Verifiable Evidence Report Layout (PDF & Modal)

1. **Header Banner:**
   - Organization Title: `DISRUPTIONIQ AUTONOMOUS FULFILLMENT VERIFICATION DOSSIER`
   - Certified Document Seal & Confidential Watermark.
2. **Customer Care Executive Verification:**
   - Official Photo, Full Name, Designation, ID (`EMP-9402`), Regional Branch (`Pune Fulfillment Center`).
3. **Chat Dialogue Verbatim Transcript:**
   - Microsecond timestamps, customer statements, bot feasibility assurances.
4. **Physical Supply Chain Provenance:**
   - Warehouse location (`Pune Hub - Zone A, Rack 02, Shelf 03`), verified available quantity, reserved batch lot number, Carrier manifest assignment (`FastLogix MH-12-AB-4587`).
5. **Cryptographic Guarantee Box:**
   - Document Integrity Hash: `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
   - Dynamic QR Code linking to verification endpoint `https://disruptioniq.internal/verify/REP-7842`.

