# Deployment Guide — Docker & Cloud (Live URL)

## 1. Local Reproducible Deployment (Docker Compose)
Prerequisites: **Docker Desktop** (or Docker Engine + Docker Compose v2+).

From the project root (`SmartCrop_AI_Project/`):
```powershell
docker compose up --build
```
Services started:
- **Frontend (Nginx + React):** `http://localhost:8080`
- **Backend (FastAPI + Uvicorn):** `http://localhost:8000`
- **Swagger API Docs:** `http://localhost:8000/docs`

How networking works in Docker:
- The React bundle is built with `VITE_API_BASE_URL=/api`.
- Nginx (`ml-pipeline/frontend/nginx.conf`) proxies `/api/*` directly to `http://backend:8000/*` with `client_max_body_size 15M` (supporting 12 MB image uploads) and handles SPA fallback routing.
- SQLite data (`smartcrop_history.db`) is persisted in the `smartcrop_storage` Docker volume mounted at `/app/storage`.

Verify health and run the smoke test:
```powershell
docker compose ps
python ml-pipeline/smoke_test.py
```

Stop containers:
```powershell
docker compose down
```

---

## 2. Cloud Deployment for a Live Working URL (Render Blueprint)
This repository includes [`render.yaml`](../render.yaml) for one-click deployment on **Render**:
1. Push this repository to GitHub.
2. In Render Dashboard, choose **New -> Blueprint** and select your repository.
3. Render provisions:
   - `smartcrop-ai-backend` (Docker web service built from `ml-pipeline/Dockerfile.backend`, health check `/health`).
   - `smartcrop-ai-frontend` (Static React site built from `ml-pipeline/frontend`).
4. After Render assigns the final URLs, verify:
   - `VITE_API_BASE_URL` on the frontend service points to your backend URL (e.g., `https://smartcrop-ai-backend.onrender.com`).
   - `CORS_ORIGINS` on the backend service includes your frontend URL (e.g., `https://smartcrop-ai-frontend.onrender.com`).

> **Note on Render Free Tier:** Ephemeral storage resets on redeploy (`/tmp/smartcrop_history.db`). Attach a persistent disk or external database for production persistence.

---

## 3. Environment Variables Reference
See [`.env.example`](../.env.example):
- `PORT` — Backend listening port (default `8000`).
- `CORS_ORIGINS` — Comma-separated allowed origins for FastAPI CORS.
- `DISEASE_MIN_CONFIDENCE` — Threshold below which `needs_review` is set (default `0.55`).
- `SMARTCROP_DB_PATH` — Path to SQLite history/scenarios database.
- `VITE_API_BASE_URL` — Frontend API base URL at build time.
