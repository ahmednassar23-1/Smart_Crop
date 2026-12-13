# Final Demo & Q&A Guide — SmartCrop AI

## Suggested 10-Minute Demo Flow
1. **Member 5 (0:45):** Problem statement and project goal.
2. **Member 1 (1:00):** System architecture, FastAPI backend, and `/docs`.
3. **Member 3 (2:00):** Crop Recommendation, top-3 results, explainability, and model comparison.
4. **Member 4 (2:00):** Plant Disease Detection, 8/22 crop coverage, and limitations.
5. **Member 2 (1:30):** Frontend UI/UX, validation, responsive design, and history/scenarios.
6. **Member 5 (1:30):** Testing, Docker/deployment, Market Readiness, and closing.

---

## Expected Questions & Short Answers

### 1. Why did you choose GaussianNB for crop recommendation?
It is a fast, simple, interpretable baseline for numerical features, and we benchmarked it against KNN, Decision Tree, Random Forest, and RBF SVM using 5-fold cross-validation and Macro-F1.

### 2. Does the recommendation guarantee crop success?
No. It is a statistical recommendation based on a 2,200-sample benchmark dataset. Real-world farming requires local soil testing and expert validation.

### 3. Does the disease model support all 22 crops?
No. The current EfficientNet-B0 checkpoint covers **8 of the 22** target crops (52 classes). We state this limitation clearly and flag low-confidence predictions (`confidence < 0.55`) with `needs_review`.

### 4. Why doesn't the app prescribe chemical treatments?
Image classification alone does not confirm the root cause or safe treatment. Prescribing treatments requires a verified local agronomy knowledge base and specialist review.

### 5. How do you handle data leakage?
We audit duplicates and recommend group-level splits (by plant, source, or capture session). When group IDs are missing in the source manifest, we document that explicitly as a limitation.

### 6. What happens if the backend stops or fails?
The frontend shows a clear connection/error state instead of inventing or faking a prediction.

### 7. Why are there two folders (`src/` at root and `ml-pipeline/`)?
The root `src/` and `server/` files were an earlier lightweight prototype. All active full-stack development, ML models, Docker setup, and live deployment run from `ml-pipeline/`.

### 8. What is the difference between Accuracy and Macro-F1?
Accuracy measures overall correctness, while Macro-F1 gives equal weight to every class—exposing weak performance on rare classes even when overall Accuracy looks high.

### 9. What is needed to make this a full commercial product?
Field validation, local data, coverage for the remaining 14 crops, group-level splits, probability calibration, full dataset licensing review, and expert agronomic sign-off.

---

## Live Demo Fallback Plan (If Internet or Model Fails)
- Run the app locally via `docker compose up` or local Python + Vite servers.
- Demonstrate a saved crop profile, prediction history, and `disease_test_report.json` metrics.
- Open Swagger UI at `http://localhost:8000/docs`.
- Explain limitations transparently without claiming an unavailable feature is working.
