# Multi-Agent Workflow Specification

## 1. Overview

ClaimGuard AI employs 10 specialized agent modules coordinated through a deterministic orchestrator (`ClaimProcessingOrchestrator`). Each agent has defined responsibilities, typed inputs, structured outputs, and explicit dependency checks.

---

## 2. Agent Execution Sequence

```
[Start Pipeline]
       │
       ▼
[Agent 1: Intake Agent] ───────(Incomplete documents?)──────► [Pause: request_info / intake_pending]
       │ (Ready)
       ▼
[Agent 2: Document Intelligence Agent] (Evaluate field confidence scores)
       │
       ▼
[Agent 3: Consistency Agent] (Detect temporal discrepancies & policy mismatches)
       │
       ▼
[Agent 4: Policy Validation Agent] (Check effective dates, exclusions, and limits)
       │
       ▼
[Agent 5: Evidence Agent] (Audit provenance citations for every finding)
       │
       ▼
[Agent 6: Fraud & Anomaly Agent] (Scan duplicate invoice numbers across claim history)
       │
       ▼
[Agent 7: Loss Assessment Agent] (Deterministic arithmetic: limits, deductibles, net payable)
       │
       ▼
[Agent 8: Decision Recommendation Agent] (Synthesize findings into explainable proposal)
       │
       ▼
[Agent 9: Human Review Agent] (Queue claim into review queue; require adjuster action)
       │
       ▼
[Agent 10: Audit & Notification Agent] (Persist immutable audit trail)
       │
       ▼
[Pipeline Completed]
```

---

## 3. Agent Responsibilities & Rules Applied

### Agent 1: Intake Agent (`intake_agent.py`)
* **Role:** Claim Intake & Document Completeness Gatekeeper.
* **Input:** Claim ID, database session.
* **Rules Applied:** `REQUIRED_CATEGORIES_BY_CLAIM_TYPE` (Auto requires claim form + repair estimate/invoice).
* **Behavior:** If required documents are unprocessed or missing, halts automated pipeline and flags status `missing_required_documents`.

### Agent 2: Document Intelligence Agent (`doc_intelligence_agent.py`)
* **Role:** Field Confidence & Extraction Quality Inspector.
* **Input:** Extracted fields from ingested files.
* **Rule:** Flags any field with confidence score `< 0.65` as `LOW_CONFIDENCE_FIELD` (Rule DQ-101) for adjuster inspection.

### Agent 3: Consistency Agent (`consistency_agent.py`)
* **Role:** Cross-Document Discrepancy & Contradiction Detector.
* **Rules Applied:**
  * `CR-201 (Temporal Coherence):` Flags conflicting incident dates between claim form and police report.
  * `CR-202 (Coverage Identity):` Flags conflicting policy numbers.
  * `CR-203 (Chronological Feasibility):` Flags repair/medical service occurring before incident date.

### Agent 4: Policy Validation Agent (`policy_agent.py`)
* **Role:** Contract Eligibility & Coverage Examiner.
* **Rules Applied:**
  * `PR-300 (Active Contract Requirement):` Verifies policy schedule exists in database.
  * `PR-301 (Term Validity):` Verifies incident date is between `effective_date` and `expiration_date`.
  * `PR-302 (Named Exclusions):` Identifies excluded perils in incident descriptions.
  * `PR-303 (Coverage Maximum):` Identifies when reported loss exceeds maximum policy limit.

### Agent 5: Evidence Agent (`evidence_agent.py`)
* **Role:** Provenance & Grounding Auditor.
* **Behavior:** Validates that every generated finding is tied to an existing document ID, source page, and excerpt text. Marks unsupported findings as `[Unconfirmed]`.

### Agent 6: Fraud & Anomaly Agent (`fraud_anomaly_agent.py`)
* **Role:** Pattern & Anomaly Detection Specialist.
* **Rules Applied:**
  * `FR-401 (Unique Invoice Invariant):` Flags cross-claim duplicate invoice numbers as critical risk.
  * `FR-402 (Single-Entry Accounting):` Flags redundant invoices within same claim.
  * `AR-501 (Financial Consistency):` Flags substantial numerical divergence (> $500) across documents.

### Agent 7: Loss Assessment Agent (`loss_assessment_agent.py`)
* **Role:** Quantitative Loss & Indemnity Assessor.
* **Rule:** Pure deterministic mathematical calculation:
  $$\text{Verified Loss} = \max(\text{Documented Amounts})$$
  $$\text{Capped Loss} = \min(\text{Verified Loss}, \text{Coverage Limit})$$
  $$\text{Net Payable} = \max(0.0, \text{Capped Loss} - \text{Deductible})$$

### Agent 8: Decision Recommendation Agent (`recommendation_agent.py`)
* **Role:** Adjudication Recommendation Strategist.
* **Outputs:** `ready_for_approval`, `request_info`, `escalate_investigation`, or `outside_coverage`.
* **Important:** Emphasizes that AI recommendations are decision-support outputs, not binding legal decisions.

### Agent 9: Human Review Agent (`human_review_agent.py`)
* **Role:** Review Queue & Human Authorization Controller.
* **Behavior:** Enforces that consequential claim decisions (`approved`, `rejected`, `info_requested`, `escalated`) and indemnity payouts require authorized human action with justification notes. Supports idempotency key safeguards.

### Agent 10: Notification & Audit Agent (`audit_agent.py`)
* **Role:** Immutable System Event Recorder.
* **Behavior:** Records actor ID, actor role, timestamp, action, and payload details for complete compliance traceability.
