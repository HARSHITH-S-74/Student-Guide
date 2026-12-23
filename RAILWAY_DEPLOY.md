# All-in-One Railway Deployment Guide for CareerPath AI

This guide walks you through deploying both the **FastAPI Backend** and the **Next.js Frontend** together on [Railway](https://railway.app) inside a single unified project canvas.

---

## 🏗️ Architecture on Railway

```
┌────────────────────────────────────────────────────────┐
│               Railway Project Canvas                   │
│                                                        │
│   ┌───────────────────────┐   Private Network or API   │
│   │   Frontend Service    │ ────────────────────────>  │
│   │     (Next.js 14)      │    Rewrites /api/v1/*      │
│   │                       │                            │
│   │ Domain:               │                            │
│   │ careerpath.up.railway │                            │
│   └───────────────────────┘                            │
│                                                        │
│                               ┌──────────────────────┐ │
│                               │   Backend Service    │ │
│                               │   (FastAPI/Python)   │ │
│                               │                      │ │
│                               │ Domain:              │ │
│                               │ backend.up.railway   │ │
│                               └──────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

---

## 🚀 Step-by-Step Deployment Instructions

### Step 1: Push Project to GitHub

If you haven't already pushed your code to GitHub:
```bash
git init
git add .
git commit -m "feat: complete CareerPath AI portal with Railway deployment manifests"
git branch -M main
git remote add origin https://github.com/<your-username>/CareerPathGuide.git
git push -u origin main
```

---

### Step 2: Create a New Project on Railway

1. Go to [railway.app](https://railway.app) and sign in with GitHub.
2. Click **"+ New Project"**.
3. Select **"Deploy from GitHub repo"** and choose your `CareerPathGuide` repository.

---

### Step 3: Configure the Backend Service

1. Railway will create a service from the repo. Rename this service to **`backend`**:
   - Click the service -> **Settings**.
   - Change Service Name to: `backend`.
2. Under **General**:
   - Set **Root Directory**: `backend`
3. Under **Variables**:
   - `PROJECT_NAME`: `CareerPath AI`
   - `VERSION`: `1.0.0`
   - `API_V1_STR`: `/api/v1`
   - `DATABASE_URL`: `sqlite:////app/careerpath.db`
4. Under **Networking**:
   - Click **"Generate Domain"** (e.g., `careerpath-backend-production.up.railway.app`).
   - Copy this URL!

---

### Step 4: Add the Frontend Service (In the Same Project)

1. In the same project canvas, click **"+ Create"** -> **"GitHub Repo"**.
2. Select the same repository (`CareerPathGuide`).
3. Click the newly created service -> **Settings**:
   - Change Service Name to: `frontend`.
4. Under **General**:
   - Set **Root Directory**: `frontend`
5. Under **Variables**:
   - `NEXT_PUBLIC_API_URL`: `/api/v1`
   - `BACKEND_URL`: `https://careerpath-backend-production.up.railway.app` *(or `http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:8000`)*
6. Under **Networking**:
   - Click **"Generate Domain"** (e.g., `careerpath-frontend-production.up.railway.app`).

---

### Step 5: Test & Verify

1. Open your generated frontend domain (e.g., `https://careerpath-frontend-production.up.railway.app`).
2. Log in with the pre-seeded credentials:
   - **Student:** `student@careerpath.ai` / `Student@123`
   - **Admin:** `admin@careerpath.ai` / `Admin@123`
3. Verify that `/api/v1/careers`, `/scholarships`, `/aptitude`, and `/companies` load live data.

---

## 🛠️ Configuration Files Included in Repository

- **[`backend/Dockerfile`](./backend/Dockerfile)**: Multi-stage lightweight Python 3.11 container binding to dynamic `$PORT`.
- **[`backend/railway.json`](./backend/railway.json)**: Railway health check and restart policy for FastAPI.
- **[`backend/nixpacks.toml`](./backend/nixpacks.toml)**: Alternative zero-config Nixpacks builder.
- **[`frontend/Dockerfile`](./frontend/Dockerfile)**: Production Next.js 14 container with automatic `$PORT` handling.
- **[`frontend/railway.json`](./frontend/railway.json)**: Railway build and deploy specification for Next.js.
- **[`frontend/nixpacks.toml`](./frontend/nixpacks.toml)**: Nixpacks specification for Next.js.
