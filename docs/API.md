# REST API Documentation — SmartCrop AI

Base URL:
- **Local FastAPI:** `http://127.0.0.1:8000`
- **Docker Frontend Proxy:** `http://localhost:8080/api`
- **Interactive Swagger UI:** `http://127.0.0.1:8000/docs`

---

## Health & System

### `GET /health`
Returns service readiness and whether the GaussianNB crop model is loaded.
- **200 OK:**
  ```json
  {
    "status": "healthy",
    "model_loaded": true,
    "model_type": "GaussianNB Pipeline"
  }
  ```
- **503 Service Unavailable:** Crop model artifact missing or failed to load.

---

## Crop Recommendation & Explainability

### `POST /predict`
Predicts the best matching crop from 7 soil and climate measurements and logs the run to SQLite history.
- **Request Body (`application/json`):**
  ```json
  {
    "N": 90,
    "P": 42,
    "K": 43,
    "temperature": 20.8,
    "humidity": 82.0,
    "ph": 6.5,
    "rainfall": 202.9
  }
  ```
- **200 OK:**
  ```json
  {
    "predicted_crop": "rice",
    "top_probabilities": [
      { "crop": "rice", "probability": 0.9999 },
      { "crop": "jute", "probability": 0.0001 },
      { "crop": "papaya", "probability": 0.0 }
    ],
    "disclaimer": "..."
  }
  ```
- **422 Unprocessable Entity:** Invalid types or out-of-range fields.

### `POST /explain`
Computes per-feature GaussianNB log-likelihood differences against the runner-up crop and checks whether inputs fall outside training ranges.

---

## Plant Leaf Disease Detection

### `GET /disease/status`
Reports whether the PyTorch EfficientNet-B0 checkpoint (`plant_disease_efficientnet_b0.pth`) is loaded, class count (`52`), and covered crops (`8`).

### `POST /disease/predict`
Classifies an uploaded leaf image (`multipart/form-data`, field `file`).
- **Validation:** Accepts `image/jpeg`, `image/png`, `image/webp` up to **12 MB**.
- **200 OK:** Returns `crop`, `condition`, `confidence`, `needs_review` (true when confidence `< DISEASE_MIN_CONFIDENCE`, default `0.55`), `top_predictions` (top 3), `knowledge` card (if matched), and a clinical disclaimer.
- **415 / 413 / 400:** Unsupported MIME type, >12 MB file, or invalid image.
- **503:** Disease checkpoint or PyTorch dependencies unavailable.

---

## Analytics, Training Lab, History & Scenarios

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/dashboard/summary` | Dataset row count (2,200), class count (22), feature min/max/mean, prediction count |
| `GET` | `/models/compare` | Benchmarks KNN, Decision Tree, Random Forest, GaussianNB, and SVM (80/20 split + 5-fold CV macro-F1 + confusion matrices) |
| `GET` | `/training/status` | Dataset split availability, 22-crop coverage (`8/22`), and `disease_test_report.json` metrics |
| `GET` | `/history` | Lists recorded predictions (`limit`, `offset`) |
| `DELETE` | `/history` | Clears prediction history table |
| `GET` | `/scenarios` | Lists saved soil-climate scenarios |
| `POST` | `/scenarios` | Saves a named scenario snapshot (`name`, `notes`, `inputs`, `prediction`) |
| `POST` | `/scenarios/compare` | Side-by-side comparison of 2–5 scenario IDs |
| `DELETE` | `/scenarios/{id}` | Deletes a saved scenario |
