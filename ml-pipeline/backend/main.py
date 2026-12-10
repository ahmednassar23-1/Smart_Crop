import os
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .schemas import CropInput, CropPredictionResponse, HealthResponse, ProbabilityItem

app = FastAPI(
    title="SmartCrop API",
    description="Crop recommendation prediction service using GaussianNB Pipeline",
    version="1.0.0"
)

# Restrict CORS specifically to local development, Docker, and configured deployment origins
DEFAULT_CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
extra_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(DEFAULT_CORS_ORIGINS + extra_origins)),
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Resolve path to the approved model artifact
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "models", "crop_recommendation_pipeline.joblib")

# Load model on startup
model = None
try:
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
except Exception as e:
    model = None


@app.get("/health", response_model=HealthResponse)
def health_check():
    """Reports service health and model loading readiness."""
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model artifact is not loaded or unavailable."
        )
    return HealthResponse(
        status="healthy",
        model_loaded=True,
        model_type="GaussianNB Pipeline"
    )


@app.post("/predict", response_model=CropPredictionResponse)
def predict_crop(data: CropInput):
    """
    Accepts 7 soil and environmental features, validates them,
    and returns the predicted crop along with the top 3 class probabilities.
    """
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model is not ready for predictions."
        )

    # Order features precisely as expected by the pipeline
    feature_names = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
    input_df = pd.DataFrame([{
        'N': data.N,
        'P': data.P,
        'K': data.K,
        'temperature': data.temperature,
        'humidity': data.humidity,
        'ph': data.ph,
        'rainfall': data.rainfall
    }], columns=feature_names)

    try:
        # Predict class label
        predicted_label = model.predict(input_df)[0]

        # Extract class probability distribution
        probabilities = model.predict_proba(input_df)[0]
        classes = model.named_steps['gnb'].classes_

        # Pair classes with their probabilities and sort descending
        class_prob_pairs = sorted(
            zip(classes, probabilities),
            key=lambda x: x[1],
            reverse=True
        )

        # Take top 3 probabilities
        top_3 = [
            ProbabilityItem(
                crop=str(crop),
                probability=round(float(prob), 4)
            )
            for crop, prob in class_prob_pairs[:3]
        ]

        response = CropPredictionResponse(
            predicted_crop=str(predicted_label),
            top_probabilities=top_3
        )
        record_prediction(input_df.iloc[0].to_dict(), response.model_dump() if hasattr(response, "model_dump") else response.dict())
        return response

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred during prediction: {str(exc)}"
        )


# Optional plant disease detection module. It does not alter the crop recommender.
from .disease_routes import router as disease_router
from .training_routes import router as training_router
app.include_router(disease_router)
app.include_router(training_router)


# Persistent scenario save, history, retrieval, deletion and comparison API.
from .scenario_routes import router as scenario_router
app.include_router(scenario_router)

# Dashboard analytics, model comparison, explainability, and prediction history.
from .analytics_routes import router as analytics_router
from .history_routes import router as history_router, record_prediction
app.include_router(analytics_router)
app.include_router(history_router)
