# CareerPath AI – Publishing & Production Deployment Guide

This guide provides step-by-step instructions for publishing **CareerPath AI** to various production and cloud hosting environments, sharing public access URLs, and deploying with Docker.

---

## 📋 Table of Contents
1. [Option 1: Deploying with Docker & Docker Compose (Recommended)](#option-1-docker--docker-compose)
2. [Option 2: Cloud Deployment (Vercel + Render)](#option-2-cloud-deployment-vercel--render)
3. [Option 3: Deploying on a VPS (AWS EC2, DigitalOcean, Hetzner, Linode)](#option-3-vps-deployment)
4. [Option 4: Publishing to a Remote Git Repository (GitHub / GitLab)](#option-4-git-repository-publishing)
5. [Environment Variables Reference](#environment-variables-reference)

---

## Option 1: Docker & Docker Compose

Deploy both the FastAPI backend and Next.js frontend with a single command using Docker Compose:

### Prerequisites:
- [Docker Engine & Docker Compose](https://docs.docker.com/get-docker/) installed.

### Commands:
```bash
# 1. Build and start both containers in detached mode
docker compose up --build -d

# 2. Verify containers are healthy
docker compose ps

# 3. View live application logs
docker compose logs -f
```

### URLs after launch:
- **Frontend Portal:** `http://localhost:3000`
- **Backend API:** `http://localhost:8000/api/v1`
- **API Swagger Documentation:** `http://localhost:8000/docs`

---

## Option 2: Cloud Deployment (Vercel + Render)

Deploy the frontend serverlessly on **Vercel** and the backend API on **Render** (free/starter tiers available).

### Step 2.1: Deploy Backend to Render
1. Push your repository to GitHub (see Option 4 below).
2. Sign in to [Render](https://render.com) and click **New +** -> **Blueprint**.
3. Connect your GitHub repository.
4. Render will automatically detect [`render.yaml`](./render.yaml) and configure:
   - Service name: `careerpath-backend`
   - Runtime: Python 3.11
   - Root Directory: `backend`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Click **Apply**. Once deployed, copy your Render backend URL (e.g., `https://careerpath-backend.onrender.com`).

### Step 2.2: Deploy Frontend to Vercel
1. Sign in to [Vercel](https://vercel.com) and click **Add New** -> **Project**.
2. Select your GitHub repository.
3. In **Project Settings**:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
4. Add the Environment Variable:
   - `NEXT_PUBLIC_API_URL` = `https://careerpath-backend.onrender.com/api/v1`
   - `BACKEND_URL` = `https://careerpath-backend.onrender.com`
5. Click **Deploy**. Vercel will build and assign a production URL (e.g., `https://careerpath-ai.vercel.app`).

---

## Option 3: VPS Deployment (Ubuntu / Debian / AWS EC2)

Deploy directly on any Linux virtual machine with Nginx and Systemd.

### 1. Clone & Set Up Python Backend:
```bash
cd /var/www/careerpath-ai/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Create systemd service (/etc/systemd/system/careerpath-backend.service)
[Unit]
Description=CareerPath AI Backend Service
After=network.target

[Service]
User=www-data
WorkingDirectory=/var/www/careerpath-ai/backend
ExecStart=/var/www/careerpath-ai/backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
```
Start service:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now careerpath-backend
```

### 2. Set Up Next.js Frontend:
```bash
cd /var/www/careerpath-ai/frontend
npm ci
npm run build

# Create systemd service (/etc/systemd/system/careerpath-frontend.service)
[Unit]
Description=CareerPath AI Frontend Service
After=network.target

[Service]
User=www-data
WorkingDirectory=/var/www/careerpath-ai/frontend
ExecStart=/usr/bin/npm run start
Restart=always
Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
```
Start service:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now careerpath-frontend
```

### 3. Nginx Reverse Proxy Configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api/v1/ {
        proxy_pass http://127.0.0.1:8000/api/v1/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Option 4: Git Repository Publishing (GitHub)

To publish this codebase to your GitHub account:

```bash
# 1. Initialize git
git init

# 2. Add files (respects .gitignore)
git add .

# 3. Create initial commit
git commit -m "feat: complete CareerPath AI portal with 8 core modules, admin center, and verification suite"

# 4. Set default branch to main
git branch -M main

# 5. Connect your GitHub remote repository
git remote add origin https://github.com/<your-username>/careerpath-ai.git

# 6. Push to GitHub
git push -u origin main
```

---

## 🔐 Environment Variables Reference

### Backend (`backend/.env`):
| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `PROJECT_NAME` | `CareerPath AI` | Application title |
| `VERSION` | `1.0.0` | API version |
| `API_V1_STR` | `/api/v1` | Base API route prefix |
| `DATABASE_URL` | `sqlite:///careerpath.db` | SQLAlchemy connection string (SQLite or PostgreSQL) |
| `GEMINI_API_KEY` | *(optional)* | Google Gemini API key for dynamic AI chat responses |

### Frontend (`frontend/.env`):
| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `/api/v1` (client) | Full URL or relative path to backend API |
| `BACKEND_URL` | `http://127.0.0.1:8000` | Backend proxy destination for Next.js rewrites |
