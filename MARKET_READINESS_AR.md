# Market Readiness — SmartCrop AI

## 1. Value Proposition
SmartCrop AI gives users a fast, explainable starting point for choosing crops based on soil and climate data, alongside a research module for plant leaf image classification. Its core value is bringing prediction, explainability, model benchmarking, history, and scenario comparison into one unified web experience—without claiming to replace an agricultural expert.

## 2. Target Users
- **Primary users:** Agriculture and data science students, researchers, agricultural advisors, and small-scale farmers looking for an educational or initial screening tool.
- **Scope note:** The current version is not intended to replace an agronomist or act as an automated pesticide-prescription tool.

## 3. Comparison with Alternatives

| Alternative | Strength | What SmartCrop AI Adds |
|---|---|---|
| Human consultation only | Deep local context and experience | Fast, repeatable digital screening while keeping the expert in the loop |
| General disease apps | Broad commercial databases | Higher transparency around supported classes, metrics, and limitations |
| Standalone ML notebooks | Good for researchers | Full web UI, REST API, SQLite history, and scenario comparison |
| Static crop tables | Simple and fast | Structured input validation, top-3 results, explainability, and model comparison |

*Note: This is a general functional comparison, not a formal commercial benchmark.*

## 4. Sustainability & Business Model
- **Academic / Open Use:** Free educational and research platform for universities and students.
- **Institutional Tier (Future):** Customized deployments for agricultural extension centers and universities, including local datasets, reporting, user management, and field validation.
- **Licensing Requirement:** Any commercial deployment must verify licenses for all image datasets and model weights.

## 5. Development Roadmap

### Phase 1: Foundation (Completed)
- Unified React + FastAPI architecture under `ml-pipeline/`
- Automated smoke tests, CI workflow, Docker Compose setup, and clear documentation

### Phase 2: Scientific Improvements
- Enforce group-level splits (by plant/source/session) to prevent data leakage
- Remove exact and perceptual duplicates
- Test on independent field photos, add confidence calibration, and strengthen abstention thresholds

### Phase 3: Expanding Crop Coverage
- Collect licensed, verified images for the remaining 14 crops (currently 8/22)
- Retrain and evaluate before announcing support for any new crop

### Phase 4: Limited Field Pilot
- Run a small pilot with agricultural advisors or farms
- Measure false positives, false negatives, response time, and usability feedback

## 6. Key Risks & Mitigations
- **Tabular limits:** Soil/climate dataset does not capture all local field conditions.
- **Partial image coverage:** Disease classifier currently covers 8 of 22 crops.
- **Domain shift:** Lab/curated photos may differ from real field photos.
- **Uncalibrated scores:** Softmax scores are not calibrated probabilities; `needs_review` flags low confidence.
- **Data leakage:** Splitting at the image level without plant/session IDs can inflate metrics.
- **Treatment safety:** The system does not prescribe pesticides or treatments without verified agronomic review.

## 7. Success Metrics
- Reliable API and UI startup across local, Docker, and cloud environments
- Lower `needs_review` rate without sacrificing safety
- Improved Macro-F1 on underrepresented disease classes
- Zero known duplicate data leakage
- Positive usability feedback from students, researchers, or field advisors

## 8. Current Readiness Verdict
SmartCrop AI is ready as an **educational/research prototype and live end-to-end demo**. Before full commercial or clinical agronomic deployment, it requires local field validation, expanded crop coverage, group-level data splits, confidence calibration, and dataset license verification.
