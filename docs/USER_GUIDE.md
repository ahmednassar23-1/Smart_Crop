# User Guide — SmartCrop AI

## 1. Dashboard
Displays an overview of `Crop_recommendation.csv` (2,200 samples across 22 crops), feature ranges, class balance, and total logged predictions.

## 2. Crop Recommendation & Explainability
1. Open **Crop Recommendation** from the left sidebar.
2. Enter the 7 measurements: Nitrogen (`N`), Phosphorus (`P`), Potassium (`K`), `temperature` (°C), `humidity` (%), soil `ph`, and `rainfall` (mm) — or choose a sample preset.
3. Click **Predict Crop** to view the top recommendation and top-3 probability scores.
4. Inspect **Explainability** to see which soil/climate features pushed the GaussianNB model toward the recommended crop vs. the runner-up, plus any out-of-range warnings.
5. Save interesting runs via **Save Scenario** for later comparison.

> **Important:** Crop recommendations reflect statistical patterns in the benchmark dataset and must be validated against local soil tests and agronomy expertise.

## 3. Plant Leaf Disease Detection
1. Open **Disease Detection** from the sidebar.
2. Upload a `.jpg`, `.png`, or `.webp` leaf photo (max **12 MB**).
3. Review the top-3 predicted crop/condition classes, model confidence score, and structured knowledge card (symptoms, cause, prevention).
4. If **`needs_review`** is shown (confidence < `0.55`) or the crop is outside the **8 supported crops** (`apple`, `cotton`, `grapes`, `maize`, `mango`, `orange`, `papaya`, `rice`), treat the output as unverified and consult an agronomist.

## 4. Model Comparison & Training Lab
- **Model Comparison:** Benchmarks 5 ML classifiers on the crop dataset using stratified holdout metrics and 5-fold cross-validation Macro-F1.
- **Training Lab:** Displays PlantExpertVQA coverage across all 22 target crops (`8/22`), training curves, and per-class test precision/recall/F1 (`82.18%` accuracy, `64.45%` macro-F1 across 505 test images).

## 5. Scenario Lab & Prediction History
- **Scenario Lab:** Compare 2 to 5 saved soil/climate snapshots side by side.
- **Prediction History:** View or clear past prediction runs persisted in SQLite (`smartcrop_history.db`).
