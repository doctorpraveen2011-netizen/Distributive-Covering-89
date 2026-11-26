# DISRUPTIONIQ (DISTRIBUTIVE COVERING) — OPERATIONAL, BUSINESS & ALGORITHMIC RULES

**Document Version:** 1.0.0  
**Status:** Authoritative Rule Engine Specification  
**Reference Visual:** ![Reference Architecture Dashboards](assets/reference_architecture_dashboards.jpg)  

---

## 1. Customer Intent & Priority Classification Rules

### 1.1 Intent Classification Hierarchy
Every incoming customer pre-purchase inquiry or order request MUST be classified into exactly one of five operational priority tiers:

| Tier Code | Priority Label | Qualification Criteria | Verification Requirement | Fulfilment SLA Standard |
| :--- | :--- | :--- | :--- | :--- |
| **P0** | **Critical Emergency** | Life-saving pharmaceuticals, emergency oxygen/blood supplies, critical surgical equipment, immediate disaster relief goods. | Strict verification: Doctor prescription / Hospital registration number / Emergency authority ID. | Immediate dispatcher override; top-of-queue priority; expedited dedicated vehicle. |
| **P1** | **P1 Urgent** | Essential infant nutrition, urgent medical supplies (e.g. Paracetamol, insulin), emergency residential repairs (water leaks, electrical outage parts). | Verified customer contact & address, valid urgent reason code. | Next available dispatch cycle; guaranteed dispatch within 45 minutes of order. |
| **P2** | **P2 High-Value** | Luxury goods, laptops, premium smartphones, precision instruments ($>\$500$ or $>\text{₹}25,000$). | High-value authorization, anti-fraud review, identity verification. | Secure tamper-evident packaging, insured courier, two-factor OTP handover at doorstep. |
| **P3** | **P3 Time-Sensitive** | Fresh perishables, dairy, produce, chilled goods, scheduled event merchandise. | Verification of customer delivery window adherence and cold-chain capacity. | 2-Hour or Same-Day slot; FEFO inventory batch selection; insulated packaging. |
| **P4** | **P4 Standard** | General merchandise, apparel, hardware, books, standard domestic articles. | Standard address validation and payment clearance. | Standard batch picking and scheduled consolidation freight. |

### 1.2 Core Principle: Urgency Validation vs. Operational Priority
> **MANDATORY POLICY RULE:**  
> *A customer's self-selected preference or urgency declaration does NOT automatically grant operational priority.*
> 
> 1. The Pre-Purchase Engine evaluates the stated reason against policy criteria.
> 2. If a customer selects "Emergency" for non-qualifying merchandise (e.g. video game console), the system automatically downgrades the operational classification to **P4 Standard** while politely explaining policy boundaries in the chat transcript.
> 3. Priority overrides may only be authorized by an authenticated Customer Care Supervisor or Admin, and MUST be logged in the immutable audit trail with an authorized employee ID.

---

## 2. Inventory & Stock Allocation Rules

### 2.1 The Eligible Stock Invariant
No fulfillment task or promise may be made against ineligible physical units.
$$\text{Eligible Available Stock} = \text{Total Physical Stock} - \text{Reserved Stock} - (\text{Damaged} + \text{On-Hold} + \text{Expired} + \text{Ineligible})$$

### 2.2 Atomic Reservation Rule
1. Stock reservations MUST be executed within an ACID database transaction.
2. Under no circumstances may the same physical or virtual unit be reserved for more than one active order simultaneously.
3. If concurrent orders compete for limited stock:
   - Requests are sorted strictly by `Approved Priority Tier` ($\text{P0} > \text{P1} > \text{P2} > \text{P3} > \text{P4}$).
   - Ties are broken by `Requested Deadline` timestamp (earliest deadline first).
4. If reservation fails due to stockout, the order transitions to `Backordered` and triggers a Supplier Replenishment Alert.

### 2.3 FEFO (First-Expired, First-Out) Rule
For perishable and pharmaceutical products (e.g. Fresh Tomatoes, Paracetamol 500mg):
1. The picking engine MUST select batches with the nearest expiry date that still satisfies the customer's minimum shelf-life threshold.
2. Batches with expiry $< 7\text{ days}$ are automatically flagged as `Expired / Ineligible` and quarantined.

---

## 3. Delivery Feasibility & Probability Calculation Rules

### 3.1 Five-Gate Feasibility Verification
An order is marked **Feasible** if and only if all five boolean gates evaluate to `TRUE`:
1. `Gate 1 (Stock)`: $\text{Eligible Available Stock} \ge \text{Requested Quantity}$.
2. `Gate 2 (Warehouse)`: Origin fulfillment center is operational, not under lockdown, and within daily shift cut-off time.
3. `Gate 3 (Supplier)`: If fulfilled via direct vendor drop-ship or cross-dock, supplier Purchase Order is confirmed.
4. `Gate 4 (Carrier)`: Carrier lane has available volumetric and weight capacity for the assigned dispatch window.
5. `Gate 5 (Deadline)`: $\text{Calculated ETA} \le \text{Requested Deadline} - \text{Safety Buffer (15 mins)}$.

### 3.2 Probability Estimation & Calibration
1. When predicting On-Time Probability $P(\text{OnTime})$:
   - If historical carrier sample size $N \ge 100$, use the calibrated logistic scoring model.
   - If historical sample size $N < 100$, output the rule-based estimate and append the explicit badge: `[Simulated / Rule-Based Estimate]`.
2. Negative factors reducing probability:
   - High traffic congestion index on transit corridor ($-12\%$ to $-25\%$).
   - Adverse weather warnings (monsoon, cyclone, severe fog) ($-18\%$ to $-35\%$).
   - Current warehouse picking queue backlog $> 50\text{ tasks}$ ($-10\%$).

---

## 4. Disruption Detection & Recovery Rules

### 4.1 Disruption Detection Thresholds
A disruption event is automatically triggered when any of the following conditions are met:
- **Late Shipment:** Current vehicle position and road velocity project an ETA delay $> 15\text{ minutes}$ past scheduled delivery window.
- **Supplier Delay:** Supplier Advanced Shipping Notice (ASN) is delayed by $> 4\text{ hours}$ for items with stock below safety threshold.
- **Stock Shortage:** Worker cycle count discovers a physical variance where physical count $<$ recorded system count.
- **Route Deviation:** GPS telemetry indicates vehicle has deviated $> 5\text{ kilometers}$ from the planned corridor for $> 10\text{ consecutive minutes}$.
- **Carrier Vehicle Failure:** Telemetry indicates 0 km/h velocity on highway for $> 20\text{ minutes}$ with engine fault or SOS signal.

### 4.2 Recovery Optimization Rules
When a disruption is detected, the Recovery Optimizer generates up to three viable recovery strategies:

1. **Strategy 1: Regional Reallocation (Alternate Warehouse)**
   - Qualified if an alternate regional hub has eligible stock and transit time to destination is shorter than resolving the current bottleneck.
2. **Strategy 2: Carrier Expedite / Reassignment**
   - Qualified if a nearby available vehicle or express carrier partner (e.g. FastLogix Express) has available capacity.
3. **Strategy 3: Dynamic Route Recalculation**
   - Qualified if alternative road corridors bypass the congested or flooded zone with an estimated time savings $> 30\text{ minutes}$.

### 4.3 Approval Rules:
- If affected order is **P0 Critical Emergency**: Recovery action is auto-escalated to the Emergency Operations Queue and can be auto-approved if cost delta $<\$100$.
- If cost delta $>\$250$: Requires manual one-click sign-off from Platform Administrator.

---

## 5. Cryptographic Evidence Dossier & Tamper-Proofing Rules

1. **Canonical JSON Serialization:**
   - Every evidence report dossier is formatted into a standardized canonical JSON structure with keys sorted alphabetically to eliminate whitespace/formatting ambiguity.
2. **SHA-256 Digest Calculation:**
   $$\text{Integrity Hash} = \text{SHA256}(\text{CanonicalDossierJSON})$$
3. **Immutability:**
   - Once generated, an evidence report record is strictly read-only.
   - Any post-order updates (e.g. carrier checkpoints, driver signatures) create an append-only timeline event referencing the original Report ID.
4. **QR Code Verification URL:**
   - Formatted as `https://disruptioniq.internal/verify/:reportId?hash=:hashPrefix`.

---

## 6. Role-Based Access Control (RBAC) Matrix

| Operation / Capability | Platform Admin | Customer Care Exec | Warehouse Worker | Carrier / Driver | Customer (Priya) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| View National Supply Chain Map | Yes | Read-Only | No | No | No |
| Approve Disruption Recovery Plan | Yes | Escalated Only | No | No | No |
| Adjust Warehouse Stock Count | Yes | No | Yes (Scan Variance)| No | No |
| Execute Picking / Packing Tasks | Yes | No | Yes | No | No |
| Transmit Vehicle GPS Telemetry | Yes | No | No | Yes | No |
| Generate Verifiable Evidence PDF| Yes | Yes | Read-Only | No | Yes (Own Orders)|
| Check Pre-Purchase Feasibility | Yes | Yes | No | No | Yes |
| Override Priority Classification| Yes | Supervisor Only| No | No | No |
| View Customer PII (Phone/Email) | Yes | Yes | Redacted/Masked | Handover Masked | Yes (Self) |

