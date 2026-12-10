# System Architecture — SmartCrop AI

## 1. Official Full-Stack Path (`ml-pipeline/`)
SmartCrop AI uses a decoupled two-tier architecture served natively or via Docker Compose:

```mermaid
flowchart LR
    U[User Browser] -->|HTTP :8080 or :5173| FE[React + Vite Frontend]
    FE -->|/api/* via Nginx or http://127.0.0.1:8000| API[FastAPI Backend :8000]
    API --> CROP[GaussianNB Pipeline<br/>crop_recommendation_pipeline.joblib]
    API --> DIS[EfficientNet-B0 Classifier<br/>plant_disease_efficientnet_b0.pth]
    API --> KB[Disease Knowledge Cards<br/>all_cards.jsonl]
    API --> DATA[Crop Dataset<br/>Crop_recommendation.csv]
    API --> DB[(SQLite Storage<br/>smartcrop_history.db)]
```

> **Legacy Prototype Note:** The root `src/` and `server/` directories hold an earlier Node.js/Express + browser-only GaussianNB prototype on ports `3000`/`3100`. The official evaluation and deployment target is `ml-pipeline/backend` + `ml-pipeline/frontend`.

## 2. Backend Modules (`ml-pipeline/backend/`)
| File | Responsibility |
|---|---|
| `main.py` | FastAPI app initialization, CORS middleware (`CORS_ORIGINS`), `/health`, `/predict`, and router registration |
| `schemas.py` | Pydantic validation schemas and bounds for 7 soil/climate inputs |
| `analytics_routes.py` | `/dashboard/summary`, `/models/compare` (5 classifiers + 5-fold CV), `/explain` (GaussianNB log-likelihood contributions) |
| `disease_routes.py` | `/disease/status`, `/disease/predict` (MIME type + 12 MB image upload validation) |
| `disease_service.py` | PyTorch EfficientNet-B0 inference, `needs_review` confidence threshold, and PlantExpertVQA knowledge card lookup |
| `training_routes.py` | `/training/status` reporting split readiness, 22-crop coverage, and `disease_test_report.json` metrics |
| `scenario_routes.py` | CRUD & side-by-side comparison for saved soil/climate scenarios in SQLite |
| `history_routes.py` | Persistent SQLite log of executed `/predict` calls |

## 3. Frontend Modules (`ml-pipeline/frontend/src/`)
- `App.jsx` — Main navigation shell across 7 views: Dashboard, Crop Recommendation, Disease Detection, Model Comparison, Training Lab, Scenario Lab, Prediction History.
- `services/api.js` — Typed API client configured via `VITE_API_BASE_URL` (defaults to `http://127.0.0.1:8000` locally, `/api` in Docker).
- `components/` — Modular UI views (`CropForm`, `ResultCard`, `Explainability`, `DiseaseDetection`, `AnalyticsDashboard`, `ModelComparison`, `TrainingLab`, `ScenarioManagement`, `PredictionHistory`).

## 4. Machine Learning Pipelines (`ml-pipeline/scripts/` & `notebooks/`)
1. **Tabular Crop Recommendation (`train_crop_model.py`):** Trains a `scikit-learn` `GaussianNB` pipeline on `Crop_recommendation.csv` (2,200 rows, 22 crops, 7 features). Benchmarked against KNN, Decision Tree, Random Forest, and RBF SVM in `/models/compare`.
2. **Plant Leaf Disease Detection (`train_disease_model.py`, `run_disease_experiments.py`):** Transfer learning with EfficientNet-B0 / MobileNetV3-Small on PlantExpertVQA (`disease_coverage_audit.csv` tracks overlap with the 22 SmartCrop target crops).
