# Contributing to SmartCrop AI

## Official Development Path
All active full-stack development lives under **`ml-pipeline/`**:
- **Backend (FastAPI):** `ml-pipeline/backend/`
- **Frontend (React + Vite):** `ml-pipeline/frontend/`
- **ML Scripts & Notebooks:** `ml-pipeline/scripts/`, `ml-pipeline/notebooks/`

> Note: Root `src/` and `server/` contain an earlier standalone Node/browser prototype. Keep new feature work in `ml-pipeline/`.

## Team Branch & Commit Workflow
To ensure clear GitHub attribution and regular commits from every team member:

1. Configure your local Git identity once:
   ```powershell
   git config user.name "Your Full Name"
   git config user.email "your-github-email@example.com"
   ```
2. Create a feature branch for your role:
   - `feat/backend-api` (Backend & Integration)
   - `feat/frontend-ui` (Frontend & UX)
   - `feat/crop-ml-analytics` (Crop ML & Explainability)
   - `feat/disease-vision` (Plant Disease DL & Dataset Audit)
   - `docs/qa-deployment` (QA, Docker & Documentation)
3. Make small, descriptive commits:
   ```powershell
   git add <files>
   git commit -m "feat(backend): add configurable CORS origins for deployment"
   ```
4. Verify before pushing:
   - Run `python ml-pipeline/smoke_test.py` with the backend running.
   - Run `npm run build` inside `ml-pipeline/frontend`.
   - Never commit `.venv/`, `node_modules/`, `.env`, `hf_cache/`, `data/plant_expert/images/`, or `data/plant_expert/data/*.csv`.
