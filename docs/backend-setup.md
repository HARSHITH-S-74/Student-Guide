# Backend Setup & Configuration Guide

## 1. Prerequisites

* **Operating System:** Windows 10/11, macOS, or Linux.
* **Python Version:** Python 3.11 or Python 3.12.
* *(Included)*: Portable Python 3.11 runtime available in `tools\python\tools\python.exe`.

---

## 2. Windows Quick Start (PowerShell)

### Option A: Using the Launcher Script
```powershell
.\run_backend.ps1
```

### Option B: Direct Execution
```powershell
# Set Python path to backend directory
$env:PYTHONPATH = "backend"

# Start Uvicorn server with hot reload
tools\python\tools\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

---

## 3. macOS / Linux Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
export PYTHONPATH="backend"
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

---

## 4. Environment Variables (`.env`)

Create a `.env` file in `backend/` (or copy from `.env.example`):

```ini
PROJECT_NAME="ClaimGuard AI"
VERSION="1.0.0"
API_V1_STR="/api/v1"
SECRET_KEY="claimguard-ai-development-secret-key-32bytes-min"
MAX_FILE_SIZE_BYTES=26214400
OCR_FALLBACK_ON_ERROR=True
TESSERACT_CMD="tesseract"
```

---

## 5. Verification

Open `http://127.0.0.1:8000/docs` in your browser to verify Swagger interactive OpenAPI documentation.
Test health probe:
```bash
curl http://127.0.0.1:8000/api/v1/health
```
Expected response:
```json
{"status": "healthy", "service": "ClaimGuard AI", "version": "1.0.0"}
```
