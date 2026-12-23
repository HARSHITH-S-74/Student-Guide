# Testing Guide & Quality Assurance

## 1. Overview

ClaimGuard AI includes automated test suites covering:
* Multimodal Ingestion & Security Validation (`test_ingestion.py`)
* End-to-End Claim Adjudication & Synthetic Scenarios (`test_claim_processing.py`)
* Decoupled Deterministic Business Rules (`test_deterministic_rules.py`)
* REST API Endpoints, Section 11 Analysis Schema & Idempotency (`test_api_v1_endpoints.py`)
* External Providers & Fallback Integrations (`test_integrations.py`)

---

## 2. Running Backend Tests

### Windows PowerShell
```powershell
.\run_tests.ps1
```
Or directly:
```powershell
$env:PYTHONPATH = "backend"
tools\python\tools\python.exe -m pytest backend\tests -v
```

### macOS / Linux
```bash
export PYTHONPATH="backend"
pytest backend/tests -v
```

---

## 3. Test Coverage Highlights

### Ingestion Tests (`test_ingestion.py`)
* File name sanitization against path traversal (`../../../etc/passwd` -> `passwd`).
* Magic byte signature verification for PDF, PNG, JPG, JPEG, and DOCX formats.
* Immediate rejection of 0-byte empty files (`EMPTY_FILE`).
* Rejection of unsupported extensions (`.exe`, `.sh`).
* Detection of signature-spoofed files (e.g. `.exe` renamed to `.pdf`).
* Rejection of duplicate files within the same claim (`DUPLICATE_DOCUMENT`).

### Deterministic Rule Tests (`test_deterministic_rules.py`)
* Policy effective date validation: within window, before effective date, after expiration date.
* Excluded peril scanning: detection of named exclusion (e.g. `racing`), unexcluded events.
* Coverage limit evaluation and capping.
* Claim metadata validation (rejection of negative amounts, future dates).
* Required document category completeness check by claim type (`Auto`, `Property`, `Health`).
* Cross-document incident date conflict detection (Rule CR-201).
* Mismatched policy number detection across files (Rule CR-202).
* Anachronous service date detection (service date preceding incident date, Rule CR-203).
* Amount divergence detection across bills (Rule AR-501).
* Transparent settlement calculation steps with deductible and limit capping.

### API & Workflow Tests (`test_api_v1_endpoints.py`)
* `GET /api/v1/health` and `GET /api/v1/health/ready`.
* `GET /api/v1/claims/{id}/processing-status` and `POST /api/v1/claims/{id}/process`.
* Section 11 Explainable Recommendation schema validation (`GET /api/v1/claims/{id}/analysis`).
* Grounded evidence citation endpoint (`GET /api/v1/claims/{id}/evidence`).
* Chronological timeline retrieval (`GET /api/v1/claims/{id}/timeline`).
* Settlement authorization with idempotency protection.
* Human review queue filtering and reviewer decision logging.
* Dashboard operational metrics and immutable audit event retrieval.

### Integration Tests (`test_integrations.py`)
* `DeterministicLLMProvider`: verified synthesis of explainable recommendations without paid API tokens.
* `SimulatedPaymentProvider`: verified generation of mock transaction references (`SIM-PAY-...`), simulation flags, and disclaimers.
* `MockVerificationProvider`: simulated external DMV/police registry checks.
* `MockNotificationProvider`: sanitized dispatch logging without PII leakage.
* `OCRProvider`: Tesseract detection and graceful fallback handling.

---

## 4. Frontend Type Checking & Production Build

```powershell
$env:PATH = "$((Get-Item .).FullName)\tools\node;" + $env:PATH
cd frontend
npm run build
```
Verifies zero TypeScript errors, valid routing, and static page generation.
