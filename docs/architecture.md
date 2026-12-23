# ClaimGuard AI — System Architecture

## 1. Executive Summary

ClaimGuard AI is an enterprise-grade multimodal AI-assisted insurance claim processing and fraud-anomaly detection platform. The system operates on the core principle that **document ingestion is the foundation of claim adjudication**: no automated policy evaluation or loss assessment can proceed until uploaded evidence passes strict signature validation, classification, text extraction/OCR, and provenance tracking.

---

## 2. Architectural Blueprint

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      Next.js 14 Frontend (App Router)                   │
│    Dashboard  │  Claims Wizard  │  Workbench  │  Review Queue  │ Ledger │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ JSON / Multipart HTTP REST
┌────────────────────────────────────▼────────────────────────────────────┐
│                       FastAPI Application Server                        │
│   /health  │  /claims  │  /documents  │  /reviews  │  /settlement  │    │
└──────────────┬──────────────────────────────────────────┬───────────────┘
               │                                          │
┌──────────────▼──────────────────────────┐ ┌─────────────▼───────────────┐
│       Multimodal Ingestion Engine       │ │   Multi-Agent Adjudication  │
│  - File Validator (Magic Bytes/SHA-256) │ │   Agent 1: Intake Readiness │
│  - Storage Engine (Private UUID paths)  │ │   Agent 2: Doc Intelligence │
│  - PyMuPDF Embedded Text Extractor      │ │   Agent 3: Consistency     │
│  - Pillow Preprocessor & Tesseract OCR  │ │   Agent 4: Policy Validator │
│  - Rule-Based Structured Normalizer     │ │   Agent 5: Evidence Audit   │
│  - Provenance & Field Citation Mapper   │ │   Agent 6: Fraud & Anomaly  │
└─────────────────────────────────────────┘ │   Agent 7: Loss Assessment  │
                                            │   Agent 8: Decision Rec.    │
                                            │   Agent 9: Human Review     │
                                            │   Agent 10: Immutable Audit │
                                            └─────────────────────────────┘
                                                          │
┌─────────────────────────────────────────────────────────▼───────────────┐
│            Decoupled Deterministic Rule & Integration Layer             │
│   Coverage Rules │ Eligibility Rules │ Consistency Rules │ Settlement   │
│   Deterministic LLM │ Simulated Payment │ Mock Verification Provider   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Core Architectural Subsystems

### 3.1 Frontend Web Application
* **Framework:** Next.js 14 App Router, React 18, TypeScript (strict mode).
* **Styling & UI:** Tailwind CSS, Lucide React, semantic status badge primitives.
* **State Management:** Reactive hooks with centralized typed API client (`api.ts`).
* **Design Philosophy:** Clean enterprise dashboard aesthetic, high data density, clear separation between AI recommendations and authorized human decisions.

### 3.2 Backend REST Service
* **Framework:** FastAPI with Python 3.11+.
* **Validation & Serialization:** Pydantic v2 schemas (`ConfigDict(from_attributes=True)`).
* **Persistence:** SQLAlchemy 2.x ORM over SQLite with PostgreSQL-compatible schema.
* **Logging & Audit:** Immutable audit logging for every upload, parsing run, override, and supervisor authorization.

### 3.3 Multimodal Document Ingestion Pipeline
* **Security Validation:** Magic byte signature inspection (`%PDF-`, `\x89PNG`, `\xff\xd8\xff`, `PK\x03\x04`), SHA-256 hash duplication checking, file path traversal protection.
* **Extraction:** PyMuPDF (`pymupdf`) for digital PDFs, Pillow image pre-processing (grayscale, contrast boost), Tesseract OCR with automatic fallback handling.
* **Normalization:** Deterministic regex engines normalizing dates (`YYYY-MM-DD`), currency amounts (`float`), invoice numbers, and policy numbers.
* **Field Provenance:** Every extracted key-value stores its original text, normalized value, source page, document ID, confidence metric, and bounding coordinates when available.

### 3.4 Decoupled Deterministic Business Rules
* `coverage_rules.py`: Validates term effective dates, named exclusions, covered perils, and policy limits.
* `eligibility_rules.py`: Validates claim metadata and required document category presence by claim type.
* `consistency_rules.py`: Cross-compares dates, policy numbers, and chronological feasibility.
* `settlement_rules.py`: Authoritative financial arithmetic for loss capping, deductibles, and itemized calculation breakdowns.

### 3.5 10 Specialized Adjudication Agents
1. **Intake Agent:** Assesses document completeness; enforces ingestion gates before analysis.
2. **Document Intelligence Agent:** Evaluates extraction confidence and flags low-confidence reads.
3. **Consistency Agent:** Cross-references dates, policy numbers, and service chronology.
4. **Policy Validation Agent:** Applies active policy terms, perils, exclusions, and limits.
5. **Evidence Agent:** Audits provenance and ensures every finding cites source evidence.
6. **Fraud & Anomaly Agent:** Detects duplicate invoice numbers, repeated hashes, and mathematical variances.
7. **Loss Assessment Agent:** Computes eligible net loss, applies deductible, and caps payouts.
8. **Decision Recommendation Agent:** Synthesizes explainable recommendations (`ready_for_approval`, `request_info`, `escalate_investigation`, `outside_coverage`).
9. **Human Review Agent:** Manages reviewer intervention, authorization controls, and prevents AI impersonation.
10. **Audit & Notification Agent:** Writes immutable chronological audit trails and simulated alerts.
