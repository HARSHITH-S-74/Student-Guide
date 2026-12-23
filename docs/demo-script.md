# ClaimGuard AI — Demonstration Script (Hackathon Presentation)

This script provides a reproducible, step-by-step walkthrough to demonstrate the complete multimodal claim processing and fraud-flagging capabilities of ClaimGuard AI.

---

## Preparation (2 Minutes)

1. **Launch Backend:**
   ```powershell
   .\run_backend.ps1
   ```
   Confirm backend starts at `http://127.0.0.1:8000`.

2. **Launch Frontend:**
   ```powershell
   .\run_frontend.ps1
   ```
   Open `http://localhost:3000` in your web browser.

3. **Reset Synthetic Scenarios:**
   * In the top-right navbar or in **Settings**, click **"Re-seed 6 Synthetic Scenarios"**.
   * This provides a clean demonstration state with 6 reproducible claim edge cases.

---

## Demonstration Flow (5-7 Minutes)

### Step 1: Operations Dashboard (`/`)
* **Show:** Operational metrics cards computed from real database state:
  * Total Claims in Registry
  * Claims Awaiting Adjuster Review
  * Potential Anomaly Flags
  * Pending Settlement Disbursements
  * Live Activity Feed of immutable audit events.
* **Key Point:** All metrics are live database aggregations, not hardcoded mock numbers.

### Step 2: Consistent Claim Flow (Scenario 1)
* **Navigate to:** `Claims` -> Click on **CG-DEMO-001** (`scenario_1_consistent`).
* **Show:**
  * **Overview:** Claim type Auto, reported amount $3,450.
  * **Documents:** 3 ingested files (`Claim_Form_FNOL.txt`, `Apex_Repair_Estimate.txt`, `Final_Repair_Invoice.txt`) with status `extracted` and verified SHA-256 hashes.
  * **Extracted Fields:** Incident date `2026-09-14`, policy `POL-AUTO-88210`, invoice `#INV-90412`, total `$3,450.00` with 0.95+ confidence.
  * **Loss Assessment:** Clean mathematical breakdown:
    * Step 1: Documented Loss = $3,450.00
    * Step 2: Coverage Limit Check = within $50,000 limit
    * Step 3: Deductible Deduction = -$500.00
    * **Net Payable Indemnity = $2,950.00**
  * **Recommendation Banner:** `ready_for_approval` with full evidence grounding.

### Step 3: Incomplete Intake Prevention (Scenario 2)
* **Navigate to:** **CG-DEMO-002** (`scenario_2_missing_invoice`).
* **Show:**
  * Only the claim form was submitted; no itemized bill was uploaded.
  * **Intake Agent Enforcement:** Pipeline paused automated analysis; recommendation is `request_info`.
  * **Key Point:** Prevents premature or inaccurate claim payouts by enforcing ingestion readiness as a prerequisite.

### Step 4: Temporal Discrepancy Flagging (Scenario 3)
* **Navigate to:** **CG-DEMO-003** (`scenario_3_conflicting_dates`).
* **Show:**
  * **Cross-Verification Tab:**
    * Flag: `CONFLICT_INCIDENT_DATE` (Rule CR-201).
    * Claim form claims incident on `2026-09-12`.
    * Police accident report records incident on `2026-09-18`.
  * **Recommendation:** Escalated to Senior Adjuster / SIU investigation with citations to both source files and page numbers.

### Step 5: Duplicate Billing Detection (Scenario 4)
* **Navigate to:** **CG-DEMO-004** (`scenario_4_duplicate_invoice`).
* **Show:**
  * **Fraud & Anomalies Tab:**
    * Flag: `CROSS_CLAIM_DUPLICATE_INVOICE` (Rule FR-401, Critical Severity).
    * Invoice `#INV-90412` was already submitted and settled in Scenario 1.
  * **Evidence Grounding:** Shows exact historical claim and source document reference.

### Step 6: Coverage Limit Capping (Scenario 6)
* **Navigate to:** **CG-DEMO-006** (`scenario_6_exceeding_limit`).
* **Show:**
  * Reported loss is $28,500.00.
  * Policy `POL-AUTO-55104` has a maximum coverage limit of $15,000.00 and a $1,000.00 deductible.
  * **Loss Assessment Tab:**
    * Documented loss: $28,500.00
    * Policy limit cap applied: -$13,500.00 deduction
    * Deductible applied: -$1,000.00
    * **Net Payable: Capped at exactly $14,000.00**.

### Step 7: Human Review & Settlement Authorization
* **Navigate to:** **Review Queue** (`/review`).
* **Action:**
  * Inspect the claim awaiting decision.
  * Select **Approve Claim for Indemnity Settlement**.
  * Enter adjuster notes: *"Policy schedule verified; repair bills certified."*
  * Click **Submit Reviewer Decision**.
* **Navigate to:** **Settlement** (`/settlement` or claim voucher).
* **Action:**
  * Click **Authorize Settlement Disbursement**.
  * Confirm supervisor credentials.
  * Observe the voucher update to **Authorized**, displaying the generated **Simulated Transaction Reference** (`SIM-PAY-YYYYMMDD-...`) and the **Simulation Mode Badge**.
  * Re-clicking the authorization button demonstrates **Idempotency Protection** (returns existing voucher without creating duplicate payouts).

### Step 8: Immutable Audit Trail (`/audit`)
* **Navigate to:** **Audit Timeline** (`/audit`).
* **Show:**
  * Chronological record of claim creation, document uploads, parsing runs, reviewer decisions, and disbursement authorization.
  * Complete audit integrity with actor IDs and timestamp verification.
