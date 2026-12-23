# Frontend Setup & Configuration Guide

## 1. Prerequisites

* **Node.js:** Node.js v18.x or v20.x.
* **npm:** npm v9+ or v10+.
* *(Included)*: Portable Node.js v20.18.0 and npm v10.8.2 in `tools\node\`.

---

## 2. Windows Quick Start (PowerShell)

### Option A: Using the Launcher Script
```powershell
.\run_frontend.ps1
```

### Option B: Direct Execution
```powershell
# Set Node into PATH
$env:PATH = "$((Get-Item .).FullName)\tools\node;" + $env:PATH

# Navigate to frontend and start dev server
cd frontend
npm run dev
```

---

## 3. macOS / Linux Setup

```bash
cd frontend
npm install
npm run dev
```

---

## 4. Production Build

To test production bundling and type checks:
```powershell
$env:PATH = "$((Get-Item .).FullName)\tools\node;" + $env:PATH
cd frontend
npm run build
npm run start
```

---

## 5. Environment Variables (`frontend/.env.local`)

```ini
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1
```

Access the frontend dashboard at `http://localhost:3000`.
