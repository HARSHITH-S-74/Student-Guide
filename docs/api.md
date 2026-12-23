# REST API Reference (v1)

Base URL: `http://localhost:8000/api/v1`

---

## 1. System & Health

### Health Check
* `GET /api/v1/health` (or `/health`)
* Returns `200 OK` with service name, version, and status.

### Readiness Probe
* `GET /api/v1/health/ready` (or `/health/ready`)
* Returns `200 OK` with database connection state, storage directory accessibility, and fallback readiness.

### Runtime Configuration
* `GET /api/v1/settings`
* Returns current file size limits, allowed extensions, and engine provider statuses.

---

## 2. Claims Management

### Create Claim Draft
* `POST /api/v1/claims`
* Request body:
```json
{
  "claim_type": "Auto",
  "incident_date": "2026-09-14T00:00:00Z",
  "incident_location": "Seattle, WA",
  "incident_description": "Rear-end collision at intersection.",
  "reported_amount": 3450.0,
  "policy_number": "POL-AUTO-88210"
}
```
* Returns `201 Created` with generated claim ID and `CG-2026-XXXX` reference.

### List Claims
* `GET /api/v1/claims?search={query}&status={status}&claim_type={type}&limit=50&offset=0`
* Returns list of claim summaries.

### Get Claim Details
* `GET /api/v1/claims/{claim_id}`
* Returns complete claim record including policy, documents, extracted fields, findings, reviews, and settlements.

### Claim Chronological Timeline
* `GET /api/v1/claims/{claim_id}/timeline`
* Returns sorted chronological history of claim lifecycle events.

---

## 3. Documents & Ingestion

### Upload Document
* `POST /api/v1/claims/{claim_id}/documents`
* Form Data:
  * `file`: Binary file stream
  * `uploaded_by`: String (e.g. `claims_agent`)
* Returns `201 Created` with ingestion status and extracted field count.

### List Claim Documents
* `GET /api/v1/claims/{claim_id}/documents`
* Returns all documents linked to the claim.

### Get Document Status
* `GET /api/v1/documents/{document_id}/status`
* Returns ingestion status (`extracted`, `needs_review`, `rejected`) and failure codes.

### Download Document
* `GET /api/v1/documents/{document_id}/download`
* Securely streams original document bytes with `Content-Disposition`.

### Retry Document Ingestion
* `POST /api/v1/documents/{document_id}/process`
* Retries OCR and field extraction on an existing document.

---

## 4. Processing & Analysis

### Trigger Analysis Pipeline
* `POST /api/v1/claims/{claim_id}/process` (or `/analyze`)
* Executes multi-agent orchestration pipeline.

### Processing Status
* `GET /api/v1/claims/{claim_id}/processing-status`
* Returns readiness status, document counts, and whether adjudication can proceed.

### Explainable Recommendation & Findings
* `GET /api/v1/claims/{claim_id}/analysis`
* Returns Section 11 Explainable Recommendation schema with complete evidence grounding, coverage findings, consistency findings, fraud indicators, and settlement proposal.

### Grounded Evidence Citations
* `GET /api/v1/claims/{claim_id}/evidence`
* Returns all extracted field citations and finding grounding references.

---

## 5. Human Review & Settlement

### Review Queue
* `GET /api/v1/reviews/queue` (or `/reviews`)
* Returns claims awaiting adjuster intervention.

### Submit Review Decision
* `POST /api/v1/claims/{claim_id}/review-decision` (or `/review`)
* Request body:
```json
{
  "reviewer_id": "senior_adjuster",
  "reviewer_name": "Sarah Connor",
  "decision": "approved",
  "notes": "Verified all repair bills against policy terms."
}
```

### Request Information
* `POST /api/v1/claims/{claim_id}/request-information?request_details={details}`
* Moves claim into `additional_info_requested` status.

### Authorize Settlement (Simulated Payment)
* `POST /api/v1/claims/{claim_id}/settlement/authorize`
* Request body:
```json
{
  "authorized_by": "Claims Manager",
  "notes": "Approved final payout.",
  "idempotency_key": "idemp-001"
}
```
* Returns settlement voucher with `transaction_reference` (`SIM-PAY-...`) and `is_simulated: true`.

### Settlement Status
* `GET /api/v1/claims/{claim_id}/settlement/status`
* Returns settlement and disbursement status.

---

## 6. Dashboard, Audit & Demo

### Operational Metrics
* `GET /api/v1/dashboard/metrics` (or `/metrics/dashboard`)
* Live aggregate metrics calculated directly from database records.

### Audit Events Trail
* `GET /api/v1/audit/events` (or `/audit`)
* Global audit log records with actor role, action, and timestamp.

### Reset Demo Scenarios
* `POST /api/v1/demo/reset`
* Drops and re-seeds all 6 synthetic demo scenarios.
