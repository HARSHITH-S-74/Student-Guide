# Hosting CareerPath AI on Streamlit (Local & Streamlit Community Cloud)

CareerPath AI now includes a full **Streamlit edition** ([`streamlit_app.py`](./streamlit_app.py)) powered directly by the existing FastAPI/SQLAlchemy database and logic in `backend/app/`.

---

## 1. Run Locally with Streamlit

Double-click [`run_streamlit.bat`](./run_streamlit.bat) or run:

```powershell
.\run_streamlit.ps1
```

Or manually:
```powershell
tools\python\tools\python.exe -m streamlit run streamlit_app.py --server.port 8501
```

Open **http://localhost:8501** in your browser.

---

## 2. Deploy Free on Streamlit Community Cloud (Permanent Public URL)

1. Sign in to [share.streamlit.io](https://share.streamlit.io) with your **GitHub** account.
2. Click **"Create app"** → **"Yup, I have an app"** (Deploy from GitHub).
3. Fill in:
   - **Repository:** `HARSHITH-S-74/Student-Guide`
   - **Branch:** `main`
   - **Main file path:** `streamlit_app.py`
4. *(Optional)* Click **Advanced settings** → **Secrets** to add live Gemini AI:
   ```toml
   GEMINI_API_KEY = "your-google-gemini-api-key"
   ```
   *(Without a key, the built-in grounded Indian career knowledge engine automatically handles all AI queries.)*
5. Click **"Deploy!"** — Streamlit will install packages from [`requirements.txt`](./requirements.txt), apply the theme in [`.streamlit/config.toml`](./.streamlit/config.toml), seed SQLite automatically, and publish your permanent `https://*.streamlit.app` link!

---

## Demo Login Credentials
- **Student:** `student@careerpath.ai` / `Student@123`
- **Admin:** `admin@careerpath.ai` / `Admin@123`
*(Or click **Switch to Admin / Switch to Student** in the sidebar.)*
