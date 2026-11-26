# DISRUPTIONIQ (DISTRIBUTIVE COVERING) — SYSTEM ARCHITECTURE SPECIFICATION

**Document Version:** 1.0.0  
**Status:** Authoritative Architecture Reference  
**Reference Visual:** ![Reference Architecture Dashboards](assets/reference_architecture_dashboards.jpg)  

---

## 1. High-Level Architecture (C4 Model)

```mermaid
graph TD
    subgraph ClientLayer ["Client Presentation Layer (Dashboards)"]
        AdminUI["Main Platform / Admin Dashboard\n(React + Tailwind + GIS Map + Charts)"]
        CustomerUI["Customer Portal\n(Pre-Purchase Chat, Feasibility, Tracking, PDF)"]
        WorkerUI["Worker & Logistics Dashboard\n(Tasks, 2D Floorplan, QR Scanner, Telemetry)"]
    end

    subgraph APILayer ["API & Real-Time Gateway (Node.js / Express)"]
        Gateway["REST API Gateway + WebSocket Real-Time Bus"]
        AuthRBAC["RBAC & Security Guard\n(JWT / Role Isolation: Admin, Worker, Customer)"]
        EventBus["Internal Event Dispatcher & State Sync"]
    end

    subgraph CoreEngines ["Core Domain Intelligence Engines"]
        IntentEngine["1. Customer Intent & Preference Engine\n(P0-P4 Classification + Policy Rules)"]
        FeasibilityEngine["2. Delivery Feasibility & ETA Predictor\n(Probabilistic Scoring + Explainability)"]
        InventoryEngine["3. Linked Inventory & Stock Ledger Engine\n(ACID Stock Reservation + FEFO/Batch)"]
        EvidenceEngine["4. Cryptographic Evidence & PDF Generator\n(SHA-256 Hashing + QR Code + Signature)"]
        OrderEngine["5. Order State Machine & Fulfillment Engine\n(Order-to-Package-to-Carrier Orchestrator)"]
        DisruptionEngine["6. Disruption Detection & Recovery Optimizer\n(Impact Analysis + Recovery Solver)"]
        DigitalTwinEngine["8. Digital Twin & Telemetry Engine\n(GPS Tracking + Route Deviation + Terminal Timeline)"]
    end

    subgraph DataLayer ["Data & Storage Layer"]
        RelationalDB[("Authoritative Relational Store\n(Orders, Inventory, Telemetry, Audits)")]
        DocStore[("Evidence Dossiers & PDF Cache\n(Cryptographic Snapshots & Receipts)")]
        AuditLedger[("Immutable Event & Transition Log")]
    end

    ClientLayer <--> Gateway
    Gateway --> AuthRBAC
    AuthRBAC --> EventBus
    EventBus <--> CoreEngines
    CoreEngines <--> DataLayer
```

---

## 2. Relational Entity-Relationship Model (Authoritative Schema)

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    CUSTOMER {
        string customer_id PK
        string full_name
        string email
        string phone
        string delivery_address
        string pin_code
        string verification_status
    }

    PRODUCT ||--o{ INVENTORY_RECORD : tracked_in
    PRODUCT ||--o{ ORDER_ITEM : ordered_as
    PRODUCT {
        string product_id PK
        string sku UK
        string name
        string category
        decimal price
        boolean is_perishable
        string special_handling
        integer safety_stock_threshold
    }

    WAREHOUSE ||--o{ INVENTORY_RECORD : stores
    WAREHOUSE ||--o{ WAREHOUSE_ZONE : partitioned_into
    WAREHOUSE {
        string warehouse_id PK
        string code UK
        string name
        string city
        float latitude
        float longitude
        integer daily_capacity
    }

    WAREHOUSE_ZONE ||--o{ STORAGE_BIN : contains
    WAREHOUSE_ZONE {
        string zone_id PK
        string warehouse_id FK
        string zone_name
        string zone_type
    }

    STORAGE_BIN ||--o{ INVENTORY_RECORD : holds
    STORAGE_BIN {
        string bin_id PK
        string zone_id FK
        string rack_code
        string shelf_bin
    }

    INVENTORY_RECORD {
        string inventory_id PK
        string product_id FK
        string warehouse_id FK
        string bin_id FK
        string batch_number
        date expiry_date
        integer total_stock
        integer reserved_stock
        integer damaged_stock
        integer on_hold_stock
        integer expired_stock
        integer eligible_available_stock
        timestamp last_updated
    }

    ORDER ||--o{ ORDER_ITEM : includes
    ORDER ||--|| PRIORITY_DECISION : evaluated_by
    ORDER ||--o| EVIDENCE_REPORT : certified_by
    ORDER ||--o{ SHIPMENT : fulfilled_via
    ORDER {
        string order_id PK
        string customer_id FK
        string requested_priority
        string approved_priority
        timestamp requested_deadline
        string delivery_speed
        string order_status
        decimal total_value
        timestamp created_at
    }

    PRIORITY_DECISION {
        string decision_id PK
        string order_id FK
        string intent_category
        float feasibility_score
        float on_time_probability
        timestamp calculated_eta
        json explainability_factors
        string rule_version
        timestamp evaluated_at
    }

    EVIDENCE_REPORT {
        string report_id PK
        string order_id FK
        string executive_id
        string executive_name
        string integrity_hash
        string qr_verification_url
        json conversation_snapshot
        json supply_chain_snapshot
        timestamp generated_at
    }

    SHIPMENT ||--o{ PACKAGE : aggregates
    SHIPMENT ||--|| VEHICLE : loaded_onto
    SHIPMENT {
        string shipment_id PK
        string order_id FK
        string carrier_name
        string origin_warehouse_id FK
        string destination_city
        string shipment_status
        float route_progress_pct
        timestamp baseline_eta
        timestamp revised_eta
    }

    VEHICLE ||--o{ GPS_TELEMETRY : transmits
    VEHICLE {
        string vehicle_id PK
        string license_plate
        string driver_name
        string driver_phone
        float current_lat
        float current_lng
        string vehicle_status
        timestamp last_telemetry_at
    }

    DISRUPTION ||--o{ RECOVERY_PROPOSAL : triggers
    DISRUPTION {
        string disruption_id PK
        string disruption_type
        string severity
        string location
        string status
        string affected_entity_type
        string affected_entity_id
        timestamp detected_at
    }

    RECOVERY_PROPOSAL {
        string proposal_id PK
        string disruption_id FK
        string strategy_type
        decimal cost_delta
        integer time_saved_mins
        float new_on_time_probability
        string approval_status
        string approved_by
    }

    WORKER_TASK {
        string task_id PK
        string worker_id
        string task_type
        string location_bin
        string priority
        string task_status
        string associated_order_id FK
    }
```

---

## 3. Core Engine Mathematical Formulations & Algorithms

### 3.1 Eligible Available Stock Formula
For any SKU $s$ at Warehouse $w$ in Bin $b$:
$$\text{EligibleAvailableStock}(s, w, b) = \text{TotalStock} - \text{ReservedStock} - (\text{Damaged} + \text{OnHold} + \text{Expired})$$

### 3.2 Probabilistic On-Time Delivery Model (Calibrated Bayesian Heuristic)
The Probability of On-Time Delivery $P(\text{OnTime})$ is computed as:
$$P(\text{OnTime}) = \sigma \left( \beta_0 + \beta_{\text{stock}} \cdot S_{\text{avail}} + \beta_{\text{dist}} \cdot D_{\text{route}} + \beta_{\text{carrier}} \cdot C_{\text{hist}} - \beta_{\text{weather}} \cdot W_{\text{risk}} - \beta_{\text{traffic}} \cdot T_{\text{risk}} \right)$$

Where:
- $\sigma(z) = \frac{1}{1 + e^{-z}}$ (Sigmoid logistic calibration).
- $S_{\text{avail}} \in \{0, 1\}$: Binary or ratio stock availability metric.
- $D_{\text{route}}$: Route distance ratio $\frac{\text{Distance}}{\text{SpeedLimit} \times \text{RemainingTime}}$.
- $C_{\text{hist}}$: Historical carrier on-time delivery rate (e.g., $98.4\% \implies 0.984$).
- $W_{\text{risk}} \in [0, 1]$: Weather disruption severity coefficient.
- $T_{\text{risk}} \in [0, 1]$: Real-time traffic congestion factor.

### 3.3 Disruption Recovery Cost-Benefit Scoring
For candidate recovery action $r \in \mathcal{R}$:
$$\text{Utility}(r) = w_1 \cdot \Delta P(\text{OnTime})_r + w_2 \cdot \frac{\text{MinutesSaved}_r}{60} - w_3 \cdot \frac{\text{CostDelta}_r}{\text{OrderValue}} \times \text{PriorityWeight}(P)$$

Priority Weights:
- Critical Emergency (P0): $w_1 = 0.50, w_2 = 0.45, w_3 = 0.05$ (Cost is negligible; survival/speed is paramount).
- P1 Urgent: $w_1 = 0.40, w_2 = 0.40, w_3 = 0.20$.
- P2 High-Value: $w_1 = 0.35, w_2 = 0.25, w_3 = 0.40$ (Security & damage avoidance emphasized).
- P3 Time-Sensitive: $w_1 = 0.45, w_2 = 0.35, w_3 = 0.20$.
- P4 Standard: $w_1 = 0.20, w_2 = 0.20, w_3 = 0.60$ (Cost minimization prioritized).

---

## 4. Cryptographic Evidence Hashing & Verification Protocol

```mermaid
sequenceDiagram
    participant Customer as Customer Browser
    participant API as Backend Server
    participant Engine as Evidence Engine
    participant Hash as SHA-256 Hasher
    participant PDF as PDF Renderer

    Customer->>API: Request Verifiable Evidence Dossier
    API->>Engine: Assemble Order + Intent + Inventory Rack Snapshot + Exec Profile
    Engine->>Hash: Compute Canonical JSON String Digest
    Note over Hash: Hash = SHA256(CanonicalPayload)
    Hash-->>Engine: Hex Digest (e.g. 7f83b165...904b)
    Engine->>PDF: Generate PDF with Embedded QR Code & Hash Watermark
    PDF-->>API: Stream Document Binary
    API-->>Customer: Render & Download Evidence Report (PDF)
    Customer->>API: Scan QR Code / Verify URL (GET /verify/:reportId)
    API-->>Customer: Return Validated Cryptographic Integrity Affirmation
```

---

## 5. Order Fulfillment State Machine

```mermaid
stateDiagram-v2
    [*] --> Pending: Customer Initiates Intent
    Pending --> Confirmed: Pre-Purchase Feasibility Accepted
    Confirmed --> Reserved: Atomic Stock Reservation
    Reserved --> Picking: Warehouse Worker Assigned (Aisle/Rack)
    Picking --> Packed: Barcode/QR Verified by Scanner
    Packed --> Dispatched: Manifested & Loaded at Dock Bay
    Dispatched --> InTransit: Vehicle Departs Origin Hub
    InTransit --> OutForDelivery: Destination Hub Checkpoint Cleared
    OutForDelivery --> Delivered: Final Customer Sign-Off / Handover
    Delivered --> [*]

    InTransit --> Disrupted: Delay / Road Deviation / Breakdown
    Disrupted --> InTransit: Disruption Recovery Action Executed
    Pending --> Canceled: User Aborts
    Reserved --> Backordered: Inventory Cycle Variance
```

---

## 6. Real-Time Synchronization Bus (Tri-Dashboard Flow)

To ensure that the **Admin Platform**, **Customer Portal**, and **Worker Handheld** never drift out of sync:
1. **Single Source of Truth (SSOT):** The relational state machine is authoritative.
2. **Event Pub/Sub:** Every worker barcode scan, admin recovery approval, or driver GPS update fires an internal domain event.
3. **WebSocket Push:** Subscribers receive differential delta frames:
   - Worker marks task `TK-001` completed $\implies$ Order `#ORD-7842` updates to `Packed`.
   - Admin sees live KPI counter `Active Shipments` increment.
   - Customer Priya Sharma receives live alert: *"Your order is packed at Pune Hub and assigned to FastLogix Truck #TRK-4587"*.

---

## 7. Security, RBAC & Isolation
- **Role Isolation:**
  - `Admin`: Full access to all suppliers, national network maps, recovery overrides, audit logs.
  - `Customer`: Scoped strictly to session `customer_id` (only sees own orders, feasibility queries, and tracking).
  - `Warehouse Worker`: Scoped to active warehouse location and assigned task queues (`picking`, `packing`, `loading`).
  - `Driver / Carrier`: Scoped to assigned vehicle and manifests.
- **Sensitive Data Redaction:** Customer PII (phone number, card info) is masked in warehouse worker manifests to comply with data privacy policies.

