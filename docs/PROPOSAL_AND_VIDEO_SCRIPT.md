# Project Proposal & 5-Minute Video Script — SmartCrop AI

> **Proposal & 5-Minute Video Link (Google Drive):** https://drive.google.com/drive/folders/15FbOXD_-X8PY-2OkW71v-H0UarJB4fwG

---

## Part 1: Short Proposal

### Project Name
**SmartCrop AI** — An intelligent decision-support platform to help farmers, students, and researchers choose suitable crops and analyze plant leaf images.

### Problem
Choosing the right crop requires reading multiple soil and climate factors, and identifying plant diseases from leaf photos in the field can be slow and difficult. Many users do not have a single, easy-to-use tool that brings tabular crop recommendation and leaf image analysis together clearly.

### Solution
SmartCrop AI provides one clean web interface with two main modules:
1. **Crop Recommendation:** Users enter `N`, `P`, `K`, `temperature`, `humidity`, `pH`, and `rainfall` to get a crop recommendation from a `GaussianNB` model, along with top-3 scores and feature-level explanations.
2. **Plant Disease Research:** Users upload a plant leaf photo (`JPG`, `PNG`, `WEBP`). An `EfficientNet-B0` model classifies the image across its trained classes and shows top-3 predictions, model confidence scores, and a `needs_review` warning when confidence is low.

### Target Users
- Agriculture and AI students and researchers.
- Farmers and agricultural advisors who want a quick initial screening tool.
- Data science teams comparing models and reviewing prediction history.

### Value
SmartCrop AI combines crop recommendation, leaf image analysis, explainability, prediction history, and scenario comparison in one place. It provides an explainable initial indicator—not a replacement for an agricultural specialist.

### Tech Stack
- **Frontend:** React + Vite
- **Backend:** FastAPI (Python)
- **Crop ML:** scikit-learn (`GaussianNB` + model comparison benchmarks)
- **Image ML:** PyTorch / TorchVision (`EfficientNet-B0`)
- **Database:** SQLite (prediction history and scenarios)
- **Deployment:** Docker Compose, Vercel (Frontend), Railway (Backend)

### Team Plan
- **Member 1:** Backend API, validation, SQLite history, and integration
- **Member 2:** Frontend UI/UX, responsive views, and charts
- **Member 3:** Crop ML pipeline, model benchmarking, and explainability
- **Member 4:** Plant disease image classification, dataset audit, and training
- **Member 5:** QA, Docker setup, GitHub organization, and documentation

### Limitations
- The crop recommendation model is trained on a benchmark dataset (2,200 rows) and does not guarantee field yield on a specific farm.
- The current disease classifier covers **8 out of 22** target crops (52 classes), and its output is not a confirmed diagnosis or treatment prescription.

---

## Part 2: 5-Minute Video Script

### 0:00–0:35 — The Problem
Hello, we are the SmartCrop AI team. Choosing the right crop and understanding plant leaf conditions often require scattered data and expert knowledge. Our goal is to build an educational and research tool that gives farmers, students, and researchers a fast, clear starting point.

### 0:35–1:10 — Solution & Target Users
SmartCrop AI is designed for students, researchers, farmers, and agricultural advisors. The app combines soil-and-climate crop recommendation with a plant leaf image classification module. We always make it clear to the user that the result is an assistive indicator, not a final agricultural decision.

### 1:10–1:55 — System Architecture
We use one unified full-stack path: React in `ml-pipeline/frontend` and FastAPI in `ml-pipeline/backend`. The frontend sends requests to the API, the backend validates inputs, runs the appropriate ML model, and returns structured results. SQLite stores prediction history and saved scenarios.

Show a simple flow diagram:
```text
Browser -> React -> FastAPI -> ML Model / SQLite -> Result
```

### 1:55–2:45 — Crop Recommendation
In the Crop Recommendation module, the user enters 7 features: `N`, `P`, `K`, `temperature`, `humidity`, `pH`, and `rainfall`. The backend validates the ranges and runs the `GaussianNB` pipeline to return the top crop and top-3 scores across 22 crops, plus feature-level explanations. We also note that these scores are statistical indicators, not calibrated field probabilities.

*(Show a sample crop profile, its result, and the explainability card.)*

### 2:45–3:35 — Plant Disease Image Classification
In the Disease Detection module, the user uploads a `JPG`, `PNG`, or `WEBP` leaf image. The backend checks file type and size, preprocesses the image, and runs `EfficientNet-B0`. The current model covers 52 classes across 8 of the 22 crops. The UI displays the top-3 predictions, model score, and a `needs_review` alert when confidence is low—without inventing treatments.

### 3:35–4:15 — Evaluation & Quality
We evaluate models using **Accuracy**, **Macro-F1**, and per-class classification reports, because Accuracy alone can hide poor performance on rare classes. We also check for potential image data leakage and recommend group-level splits when plant or session IDs are available. We tested missing inputs, invalid files, and backend offline states.

### 4:15–4:45 — Value & Market Readiness
SmartCrop AI brings recommendation, image analysis, analytics, and history into one interface. Future steps include local field data, group splits, confidence calibration, and expanding crop coverage. Today it is ready as an educational and research prototype; commercial use requires field validation and expert review.

### 4:45–5:00 — Closing
SmartCrop AI demonstrates a complete end-to-end cycle: data, ML models, API, UI, and evaluation. Our core principle is transparency—clearly showing what the model supports, what it does not, and when to consult a specialist. Thank you.

### Video Shot List
1. Research Dashboard screen
2. Entering a crop profile
3. Top-3 crop result and explainability card
4. Disease Detection upload and result screen
5. Model coverage status (`8/22` crops)
6. Swagger API docs (`/docs`) or architecture diagram
7. Scenario Lab & Prediction History
8. `README.md` and Limitations section
