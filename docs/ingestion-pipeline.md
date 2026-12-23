# Ingestion Pipeline Specification

## 1. Core Ingestion Mandate

In ClaimGuard AI, **document ingestion is the foundational gate of the system**. Automated claim analysis, fraud screening, and settlement proposal generation are blocked until all uploaded files have passed through security validation, classification, text extraction, field normalization, and provenance indexing.

---

## 2. Ingestion Step-by-Step Flow

```
1. Receive Multipart File Upload
   ├── Safe Filename Sanitization (strip directory traversal, special characters)
   ├── File Signature Verification (Magic byte inspection)
   ├── Empty File & File Size Limit Check (< 25 MB)
   └── SHA-256 Hash Computation & Duplicate Check
2. Secure Storage Persist
   └── Stored in private directory using internal UUID key (outside web root)
3. Multimodal Content Extraction
   ├── Digital PDF: PyMuPDF embedded text stream extraction
   ├── Scanned PDF: Render page raster images to memory
   ├── Image (PNG, JPG, JPEG): Pillow grayscale + contrast normalization
   ├── OCR Processing: Tesseract OCR (or graceful fallback warning mode)
   ├── DOCX: python-docx paragraph and table extraction
   └── TXT: UTF-8 / Latin-1 decoded stream extraction
4. Heuristic & Keyword Document Classification
   └── Classify into: claim_form, repair_estimate, invoice, accident_report, medical_report, or other_unknown
5. Structured Field Normalization
   ├── Incident Date: YYYY-MM-DD
   ├── Policy Number: Standardized uppercase alphanumeric
   ├── Total Amount / Line Items: Float currency values
   └── Invoice Number: Alphanumeric identifier
6. Field Provenance & Grounding
   └── Store original text, normalized value, source page, bounding box, confidence score
7. Status Assignment
   └── 'extracted' (ready) OR 'needs_review' (degraded/blurry scan) OR 'rejected'
```

---

## 3. Supported File Formats and Signatures

| Format | Extension | Magic Bytes | Primary Extraction Handler |
| :--- | :--- | :--- | :--- |
| **PDF** | `.pdf` | `%PDF-` (`25 50 44 46`) | PyMuPDF text parser + OCR fallback |
| **PNG** | `.png` | `\x89PNG\r\n\x1a\n` | Pillow image processor + Tesseract OCR |
| **JPEG** | `.jpg`, `.jpeg` | `\xff\xd8\xff` | Pillow image processor + Tesseract OCR |
| **Word** | `.docx` | `PK\x03\x04` (`50 4B 03 04`) | python-docx XML parser |
| **Text** | `.txt` | Plaintext UTF-8 / ASCII | Direct stream decoder |

---

## 4. Error Handling and Degradation Resilience

1. **OCR Engine Unavailable:**
   When Tesseract is not installed in the operating environment, ClaimGuard AI switches into `fallback_active` mode. Digital PDFs and text files continue extraction with 0.98 confidence. Degraded scanned documents are assigned `needs_review` status with an explicit warning code (`LOW_CONFIDENCE_OCR`), preventing pipeline crashes while alerting human reviewers.
2. **Duplicate Uploads:**
   Uploading an identical file (matching SHA-256 hash) to the same claim returns a descriptive `400 Bad Request` with code `DUPLICATE_DOCUMENT`.
3. **MIME / Extension Spoofing:**
   Renaming an executable (`.exe`) to `.pdf` fails magic byte validation immediately with `INVALID_FILE_SIGNATURE`.
