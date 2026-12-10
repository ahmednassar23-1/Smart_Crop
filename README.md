# SmartCrop AI

[![SmartCrop AI CI](https://github.com/ahmednassar23-1/Smart_Crop/actions/workflows/ci.yml/badge.svg)](https://github.com/ahmednassar23-1/Smart_Crop/actions/workflows/ci.yml)

An end-to-end agricultural decision-support & ML research platform combining **soil-and-climate crop recommendation** (tabular ML with statistical explainability) and **plant leaf disease classification** (EfficientNet-B0 deep learning with structured agronomy knowledge cards).

- **GitHub Repository:** https://github.com/ahmednassar23-1/Smart_Crop

> **Official Full-Stack Path:** `ml-pipeline/backend` (FastAPI) + `ml-pipeline/frontend` (React/Vite).  
> *(Note: Root `src/` and `server/` contain an earlier standalone Node/browser prototype retained for reference.)*

---

## Key Features

1. **Crop Recommendation & Explainability (`/predict`, `/explain`)**
   - Predicts from **22 crops** using 7 soil and climate inputs (`N`, `P`, `K`, `temperature`, `humidity`, `ph`, `rainfall`) via a `scikit-learn` `GaussianNB` pipeline trained on `Crop_recommendation.csv` (2,200 samples).
   - Displays top-3 class probabilities, per-feature GaussianNB log-likelihood contributions against the runner-up crop, and out-of-training-range warnings.
2. **Plant Leaf Disease Detection (`/disease/predict`)**
   - Uses a trained **EfficientNet-B0** PyTorch checkpoint (`plant_disease_efficientnet_b0.pth`) covering **52 disease classes across 8 crops** (`apple`, `cotton`, `grapes`, `maize`, `mango`, `orange`, `papaya`, `rice`).
   - Enforces file type (`JPG`, `PNG`, `WEBP`) and size (`<= 12 MB`) validation, attaches matched PlantExpertVQA knowledge cards (`all_cards.jsonl`), and flags low-confidence predictions (`confidence < 0.55`) with `needs_review`.
3. **Research Dashboard & Classifier Benchmark (`/dashboard/summary`, `/models/compare`)**
   - Compares **KNN**, **Decision Tree**, **Random Forest**, **Gaussian Naive Bayes**, and **RBF SVM** using an 80/20 stratified split and 5-fold cross-validation Macro-F1.
4. **Training & Experiment Lab (`/training/status`)**
   - Surfaces 22-crop coverage (`8/22`), epoch learning curves, and per-class test precision, recall, and F1 from `disease_test_report.json` (**82.18% test accuracy**, **64.45% macro-F1** on 505 test images).
5. **Scenario Lab & Prediction History (`/scenarios`, `/history`)**
   - Persists prediction logs and immutable scenario snapshots in SQLite (`smartcrop_history.db`) for side-by-side comparison.

---

## Quick Start (Docker — Recommended)

Prerequisites: **Docker Desktop** (or Docker Engine + Docker Compose v2).

From the repository root:
```powershell
docker compose up --build
```

Once healthy:
- **Frontend UI:** http://localhost:8080
- **Backend API Docs (Swagger):** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/health

Run the automated API smoke test:
```powershell
python ml-pipeline/smoke_test.py
```

Stop containers:
```powershell
docker compose down
```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [ml-pipeline/DOCKER_QUICKSTART_AR.md](ml-pipeline/DOCKER_QUICKSTART_AR.md) for Docker volume details and Render cloud deployment (`render.yaml`).

---

## Manual Local Setup (Without Docker)

### 1. Backend (FastAPI)
```powershell
cd ml-pipeline
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
# Optional for plant disease inference/training (CPU or GPU build from pytorch.org):
pip install -r requirements-disease.txt
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Frontend (React + Vite)
In a second terminal:
```powershell
cd ml-pipeline/frontend
npm ci
npm run dev
```
Open http://localhost:5173.

---

## Demo & Live URL

- **Live Web App (Vercel):** https://smart-crop-peach.vercel.app
- **Live Backend API (Railway):** https://smartcrop-ai-backend-production.up.railway.app
- **Interactive Swagger API Docs:** https://smartcrop-ai-backend-production.up.railway.app/docs

### Demo Screenshots

| Research Dashboard | Crop Recommendation |
|---|---|
| ![Research Dashboard](docs/screenshots/Dashboard.png) | ![Crop Recommendation](docs/screenshots/Crop%20Recommendation.png) |

| Crop Result & Explainability | Model Comparison |
|---|---|
| ![Crop Result](docs/screenshots/Result.png) | ![Model Comparison](docs/screenshots/Model%20Comparison.png) |

| Disease Detection (Upload) | Disease Detection (Result) |
|---|---|
| ![Disease Detection Before](docs/screenshots/Disease%20Detection%20Before.png) | ![Disease Detection After](docs/screenshots/Disease%20Detection%20After.png) |

| Training Lab & Evaluation | Prediction History |
|---|---|
| ![Evaluation](docs/screenshots/Evaluation.png) | ![Prediction History](docs/screenshots/Prediction%20History.png) |

---

## Scientific Scope & Limitations

- **Crop Recommendation:** Statistical predictions are derived from the 2,200-row benchmark dataset and are not a guarantee of field yield or local suitability.
- **Disease Image Classifier:** Covers **8 of the 22** SmartCrop target crops (52 classes). Macro-F1 (**64.45%**) lags overall accuracy (**82.18%**) due to class imbalance and rare conditions.
- **Data Leakage & Domain Shift:** Because PlantExpertVQA lacks full plant/session group identifiers in the CSV manifests, independent field photos and group-level splits are still required before clinical or agronomic deployment.
- **Safety:** Softmax scores are uncalibrated; outputs flagged `needs_review` or outside supported crops must be verified by an agricultural specialist.

---

## Project Documentation

### English Documentation
- [System Architecture](docs/ARCHITECTURE.md)
- [REST API Reference](docs/API.md)
- [User Guide](docs/USER_GUIDE.md)
- [Docker & Cloud Deployment Guide](docs/DEPLOYMENT.md)
- [Dataset Research & Licensing](DATASET-RESEARCH.md)
- [Contributing & Git Workflow](CONTRIBUTING.md)

### Arabic Reports & Presentation Docs
- [Proposal & 5-Minute Video Script](PROPOSAL_AND_VIDEO_SCRIPT_AR.md)
- [Market Readiness Analysis](MARKET_READINESS_AR.md)
- [Architecture, API & User Guide (AR)](ARCHITECTURE_API_USER_GUIDE_AR.md)
- [Final Demo & Q&A Script](FINAL_DEMO_QA_AR.md)
- [Team Roles & Full Project Report](PROJECT_TEAM_REPORT_AR.md)
- [GitHub Submission Guide (AR)](GITHUB_SUBMISSION_GUIDE_AR.md)

---

## Team Roles

| Role | Responsibility | Detailed Guide |
|---|---|---|
| Member 1 | Backend API & Integration (FastAPI, SQLite, Validation) | [PERSON_1_BACKEND_INTEGRATION_AR.md](PERSON_1_BACKEND_INTEGRATION_AR.md) |
| Member 2 | Frontend & UX (React, Responsive Views, Visualizations) | [PERSON_2_FRONTEND_UX_AR.md](PERSON_2_FRONTEND_UX_AR.md) |
| Member 3 | Crop ML & Analytics (GaussianNB, Benchmarking, XAI) | [PERSON_3_CROP_ML_ANALYTICS_AR.md](PERSON_3_CROP_ML_ANALYTICS_AR.md) |
| Member 4 | Image Classification & Datasets (EfficientNet-B0, Coverage Audit) | [PERSON_4_IMAGE_CLASSIFICATION_AR.md](PERSON_4_IMAGE_CLASSIFICATION_AR.md) |
| Member 5 | QA, Docker, GitHub & Documentation | [PERSON_5_QA_DOCUMENTATION_AR.md](PERSON_5_QA_DOCUMENTATION_AR.md) |
