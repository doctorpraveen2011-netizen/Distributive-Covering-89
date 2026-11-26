# DISRUPTIONIQ (DISTRIBUTIVE COVERING) — PRODUCT REQUIREMENTS DOCUMENT (PRD)

**Document Version:** 1.0.0  
**Status:** Approved & Authoritative  
**Reference Visual:** ![Reference Architecture Dashboards](assets/reference_architecture_dashboards.jpg)  
**System Brand:** DisruptionIQ / Distributive Covering  

---

## 1. Executive Summary & Product Vision

### 1.1 Vision
**DisruptionIQ** (commercially branded in client deployments as **Distributive Covering**) is an enterprise-grade Autonomous Supply Chain Intelligence, Priority Delivery Verification, Disruption Recovery, and Live Telemetry Platform. It bridges the critical divide between pre-purchase customer delivery expectations and high-stakes operational fulfillment reality.

Unlike legacy e-commerce and TMS (Transportation Management Systems) that display naive, static delivery promises, DisruptionIQ implements:
1. **Pre-Purchase Preference & Priority Intelligence:** Real-time conversational classification of customer intent and multi-factor validation against physical supply constraints.
2. **Explainable Delivery Feasibility & Probability Engine:** Real-time probabilistic ETA calculation based on real warehouse capacity, supplier PO status, road network telemetry, and historical carrier performance.
3. **Cryptographically Verifiable Customer Care Evidence:** SHA-256 hashed evidence dossiers linking customer dialogue, inventory rack reservations, care executive identity, and calibrated probability matrices with downloadable PDF & QR code verification.
4. **Autonomous Disruption Detection & Closed-Loop Recovery:** Instant identification of supply chain bottlenecks (late shipments, supplier delays, stock shortages, weather route disruptions) with automated cost/benefit/risk recovery proposals (warehouse reallocation, carrier reassignment, multi-hub split shipments).
5. **Real-Time Digital Twin & Synchronized Tri-Dashboard Ecosystem:** Seamless, live operational state synchronization across three dedicated views:
   - **Main Platform / Admin Dashboard:** Complete supply chain visibility, GIS route telemetry, disruption queue, and inventory alerts.
   - **Customer Portal:** Feasibility checking, transparent evidence dossiers, live satellite delivery tracking, and order control.
   - **Worker / Logistics Terminal:** Task orchestration (picking, packing, barcode/QR verification, dock loading) with 2D warehouse layout mapping.

---

## 2. Key Personas & Stakeholders

| Persona | Role | Key Responsibilities & Jobs to Be Done | Access Level |
| :--- | :--- | :--- | :--- |
| **Priya Sharma** | Customer / Consumer | Search products, verify delivery feasibility before purchase, negotiate delivery deadlines with AI Care Bot, view tamper-proof Evidence Reports, track shipments on live map. | Customer Role (Isolated Tenant) |
| **System Administrator** | Platform Admin / Supply Chain VP | Monitor end-to-end supply chain health, review national network maps, approve high-cost disruption recovery proposals, manage models, review audit trails. | Super Admin |
| **Rohit Kumar** | Warehouse Fulfillment Worker | Execute picking tasks from specific racks/bins, scan barcodes for verification, pack and manifest shipments, confirm vehicle dock loading, report floor stock variances. | Warehouse Worker Role |
| **Rajesh Kumar** | Logistics Carrier / Driver | Transmit live GPS telemetry, confirm checkpoint arrivals, report route bottlenecks, update package delivery status at doorstep. | Carrier / Driver Role |
| **Customer Care Exec** | Support Specialist | Review escalated orders, manage override requests for priority classification, issue verifiable evidence declarations. | Support Specialist Role |

---

## 3. End-to-End Architectural Modules & Functional Requirements

### Module 1: Customer Pre-Purchase Chat & Preference Intelligence
- **1.1 Product & SKU Discovery:**
  - Multi-attribute search across catalog (SKU, title, category, perishable tags, stock location, dimensions, weight).
  - Pre-purchase intent capture: Customer Email, Phone, Delivery Address, PIN code, verification status.
- **1.2 Delivery Speed & Deadline Preferences:**
  - Speed options: Two-Hour Hyperlocal, Scheduled Same-Day, Express Next-Day, Standard Freight.
  - Urgency reason capture (e.g., medical emergency, factory line down, birthday, perishable consumption).
- **1.3 Customer Intent Classification:**
  - **Critical Emergency (P0):** Verified life-critical medical, emergency disaster relief, factory-critical parts.
  - **P1 Urgent:** Verified time-sensitive essential goods (baby care, urgent pharmaceuticals, mission-critical equipment).
  - **P2 High-Value:** High-dollar consumer electronics, luxury jewelry, sensitive fragile equipment requiring secure, insured transport.
  - **P3 Time-Sensitive:** Perishable groceries, fresh produce, cold-chain items, party supplies.
  - **P4 Standard:** Routine non-urgent apparel, books, standard household merchandise.
- **1.4 Operational Urgency Validation:**
  - Explicit rule: *Customer preference does not automatically equate to operational priority.*
  - Policy enforcement rules: Automated cross-reference against required document verification, payment authorization, and inventory eligibility.

---

### Module 2: Delivery Feasibility, Priority & Probability Engine
- **2.1 Inputs Analyzed:**
  - Physical inventory levels at primary and regional fulfillment centers.
  - Supplier Purchase Order status (transit time, lead-time variance).
  - Carrier lane performance (historical SLA adherence, current fleet capacity).
  - Live environmental factors (weather alerts, road congestion, route elevation).
  - Warehouse cut-off times and labor shift schedules.
- **2.2 Feasibility Engine:**
  - Strict gating: `Is Stock Available?` $\rightarrow$ `Is Warehouse Ready?` $\rightarrow$ `Is Supplier Confirmed?` $\rightarrow$ `Is Carrier Capacity Open?` $\rightarrow$ `Is Deadline Mathematically Achievable?`
- **2.3 Calibrated On-Time Delivery Prediction:**
  - Outputs: Baseline Estimated ETA, Revised Dynamic ETA, Probability Score ($0.0\% - 100.0\%$), Confidence Interval (e.g. $\pm 30\text{ mins}$), Deadline Risk Index.
  - Strict requirement: *Never invent an arbitrary probability; use validated calibrated scoring or explicitly label as "Rule-Based Estimate / Simulation Mode" if uncalibrated.*
- **2.4 Explainability Engine:**
  - Top 3 positive factors (e.g., "Origin warehouse 12 km from PIN code", "Express carrier FastLogix on-time rate 98.4%").
  - Top 3 risk factors (e.g., "Heavy monsoon rainfall on NH-48", "Picking shift ends in 35 mins").

---

### Module 3: Linked Supply Chain Data & Warehouse Inventory Intelligence
- **3.1 Linked Entity Hierarchy:**
  - Supplier $\rightarrow$ Purchase Order $\rightarrow$ SKU / Batch $\rightarrow$ Warehouse $\rightarrow$ Zone $\rightarrow$ Rack $\rightarrow$ Shelf / Bin.
  - Customer $\rightarrow$ Order $\rightarrow$ Order Item $\rightarrow$ Shipment $\rightarrow$ Package $\rightarrow$ Vehicle / Carrier.
- **3.2 Eligible Stock Formula:**
  $$\text{Eligible Available Stock} = \text{Total Physical Stock} - \text{Reserved Stock} - (\text{Damaged} + \text{On-Hold} + \text{Expired} + \text{Quarantine})$$
- **3.3 Atomic & Transaction-Safe Inventory Operations:**
  - ACID-compliant reservations with row-level locks to prevent double allocation.
  - Lot and Expiry Date tracking with FEFO (First-Expired, First-Out) picking logic for perishables.
  - Real-time stockout risk alerts and replenishment trigger thresholds.

---

### Module 4: Customer Care Evidence & Verifiable Report Generator
- **4.1 Customer Care Executive Profile:**
  - Name, verified photo, Employee ID, designation, office branch, official email/phone.
- **4.2 Conversation Evidence Record:**
  - Exact verbatim chat transcripts with microsecond timestamps, speaker tags, product discussed, customer consent acknowledgments.
- **4.3 Supply Chain & Inventory Snapshot:**
  - Real-time snapshot of the exact warehouse rack location, eligible stock count, and carrier reservation ID at moment of promise.
- **4.4 Report Integrity & Downloadable PDF:**
  - Unique Report ID (e.g., `REP-2026-X89B4`).
  - Cryptographic SHA-256 integrity hash sealing the document content.
  - Dynamic QR Code pointing to an authenticated public/client verification endpoint.
  - Automatic download and display of professional PDF document.

---

### Module 5: Customer Purchase Decision & Order Management
- **5.1 Order Lifecycle State Machine:**
  `Pending` $\rightarrow$ `Confirmed` $\rightarrow$ `Reserved` $\rightarrow$ `Picking` $\rightarrow$ `Packed` $\rightarrow$ `Dispatched` $\rightarrow$ `In Transit` $\rightarrow$ `Out for Delivery` $\rightarrow$ `Delivered`.
  - Exception paths: `Backordered`, `Split Shipment`, `Exception / Disrupted`, `Canceled`, `Returned`.
- **5.2 Atomic Fulfillment Activation:**
  - Order confirmation triggers immediate inventory transition from `Available` to `Reserved`.
  - Automated generation of warehouse picking tasks with optimized routing through warehouse racks.

---

### Module 6: Disruption Detection, Impact Analysis & Autonomous Recovery
- **6.1 Disruption Taxonomy:**
  - `Late Shipment` (carrier stuck or behind ETA threshold).
  - `Supplier Delay` (supplier PO delayed beyond safety stock cushion).
  - `Stock Shortage / Variance` (cycle count discrepancy or damaged items).
  - `Route Deviation / Road Block` (telemetry shows unexpected GPS diversion or road closure).
  - `Carrier Capacity Failure` (scheduled vehicle unable to accept load).
- **6.2 Automated Impact Calculation:**
  - Identifies all affected Order IDs, customers, revenue at risk, and SLA penalty liabilities.
- **6.3 Recovery Strategy Generator:**
  - **Option A: Regional Stock Reallocation** (fulfill from alternate warehouse hub).
  - **Option B: Alternative Supplier Sourcing** (emergency local distributor dispatch).
  - **Option C: Expedited Carrier Reassignment** (switch from ground freight to air/express).
  - **Option D: Dynamic Route Optimization** (reroute vehicle around traffic bottlenecks).
- **6.4 Decision & Approval Matrix:**
  - Evaluates Cost Delta vs Time Saved vs Customer Priority Tier.
  - Admin one-click Approval, Modification, or Rejection.
  - Automated task generation upon approval and live notification dispatch.

---

### Module 7: Persistent Storage, Security, Integration & Audit
- **7.1 Authoritative Relational Schema:**
  - High-integrity SQL storage with relational integrity and cascade rules.
  - Immutable audit logs capturing every state transition, operator ID, and IP address.
- **7.2 Role-Based Access Control (RBAC):**
  - Roles: `Admin`, `Customer Care`, `Warehouse Worker`, `Logistics Carrier`, `Customer`.
  - Least-privilege isolation preventing customers from accessing internal supply chain telemetry of other clients.

---

### Module 8: Live Shipment Digital Twin & GIS Telemetry Tracking
- **8.1 Shipping ID Resolution:**
  - Unified resolution engine mapping Shipping ID $\rightarrow$ Packages $\rightarrow$ Order Items $\rightarrow$ Vehicle $\rightarrow$ Carrier.
- **8.2 Map & Route Visualization:**
  - Origin warehouse location, destination customer address, planned path, completed path, current live coordinates, and intermediate checkpoints.
- **8.3 Terminal-Style Event Timeline:**
  - Micro-timestamped, color-coded audit trail: `ORDER CREATED` $\rightarrow$ `STOCK RESERVED` $\rightarrow$ `PICKED [A1-02-03]` $\rightarrow$ `BARCODE VERIFIED` $\rightarrow$ `LOADED [DOCK 1]` $\rightarrow$ `DISPATCHED [TRK-4587]` $\rightarrow$ `GPS CHECKPOINT PUNE` $\rightarrow$ `ETA REVISED` $\rightarrow$ `OUT FOR DELIVERY` $\rightarrow$ `DELIVERED`.
- **8.4 Live vs Simulated Data Labeling:**
  - Clear UI indicators distinguishing authentic physical vehicle telemetry from synthetic simulation runs.

---

### Module 9: Three Connected Dashboards (Synchronized Real-Time Ecosystem)
- **9.1 Main Platform / Admin Dashboard:**
  - Exact fidelity to reference mockup: KPI metrics, GIS Supply Chain Network Map, Shipment Details card, Donut Chart for Priority Distribution, Delivery Trend Line Chart, Disruption Management, Inventory Alerts, and Orders Table.
- **9.2 Customer Dashboard:**
  - Personalized greeting, pre-purchase feasibility analyzer, interactive AI Care Assistant, Order Summary, one-click Verifiable Evidence Report PDF download, and live satellite tracking.
- **9.3 Worker / Logistics Dashboard:**
  - Worker KPI summary (Assigned, In Progress, Completed, Pending Issues), Interactive 2D Warehouse floor layout map (picking aisles, packing tables, docks), Barcode/QR Scanner, and Task Execution Drawer.
- **9.4 Shared Real-Time Bus:**
  - Real-time updates: When a worker scans a package or marks it packed, the Admin map and Customer tracking timeline update instantaneously without page reloads.

---

### Module 10: Alerts, Multi-Channel Notifications & Escalations
- **10.1 Trigger Conditions:**
  - Critical priority violations, deadline risk breach $> 30\%$, shipment delay $> 15\text{ mins}$, warehouse inventory stockout risk.
- **10.2 Notification Delivery Tracking:**
  - States: `Queued` $\rightarrow$ `Sent` $\rightarrow$ `Delivered` $\rightarrow$ `Read`.
  - Simulated multi-channel dispatch: In-App, Email, SMS.

---

### Module 11: Analytics, Model Monitoring & Continuous Calibration
- **11.1 Metrics Tracked:**
  - On-Time Delivery Rate (OTD), Mean Absolute ETA Error, Brier Score (probability accuracy), Supplier Lead Time Reliability, Inventory Turnover Ratio, Warehouse Pick Cycle Time.
- **11.2 Continuous Learning:**
  - System logs actual vs predicted arrival times to continuously refine route transit coefficient heuristics.

---

## 4. UI/UX Specifications (Based on Reference Design)

1. **Design System & Palette:**
   - Background: Clean, crisp enterprise light background (`#F8FAFC` to `#FFFFFF`) with subtle border lines (`#E2E8F0`).
   - Primary Accent: Royal Electric Blue (`#2563EB` / `#1D4ED8`).
   - Status Accents:
     - Emergency / Disrupted / Danger: Crimson Red (`#EF4444`).
     - Urgent / Investigating / Warning: Amber / Orange (`#F59E0B`).
     - Success / Healthy / Delivered: Emerald Green (`#10B981`).
     - Time-Sensitive / In-Transit: Indigo / Teal (`#06B6D4` / `#6366F1`).
2. **Top Navigation Bar:**
   - Universal search (`Ctrl + K`), real-time System Online badge, notification count badge, and User Persona Switcher (to test all 3 dashboards seamlessly).
3. **Responsive & Modular:**
   - Fully optimized for desktop workstations, warehouse rugged handheld tablets, and customer mobile viewports.

---

## 5. Acceptance Criteria
- [x] All 11 architectural modules fully modeled and implemented.
- [x] Three interactive dashboards (Admin, Customer, Worker) functioning synchronously.
- [x] Verifiable Evidence Report Generator with SHA-256 hash and PDF generation.
- [x] Live GPS Digital Twin with route visualization and terminal event history.
- [x] Disruption Recovery Engine with impact assessment and one-click execution.
- [x] Warehouse Barcode/QR scan-and-verify workflow with 2D floorplan visualization.
- [x] Strict state machine enforcement and transaction-safe inventory reservations.

