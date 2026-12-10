from typing import List
from pydantic import BaseModel, Field


class CropInput(BaseModel):
    """
    Input schema for crop recommendation features.
    Enforces strictly finite numbers and defensible physical constraints:
    - N, P, K >= 0 (nutrient quantities cannot be negative)
    - humidity in [0, 100] (percentage)
    - ph in [0, 14] (standard chemical pH scale)
    - rainfall >= 0 (precipitation cannot be negative)
    - temperature is finite
    """
    N: float = Field(
        ...,
        allow_inf_nan=False,
        ge=0.0,
        description="Nitrogen content in soil (non-negative, mg/kg or ratio)"
    )
    P: float = Field(
        ...,
        allow_inf_nan=False,
        ge=0.0,
        description="Phosphorus content in soil (non-negative, mg/kg or ratio)"
    )
    K: float = Field(
        ...,
        allow_inf_nan=False,
        ge=0.0,
        description="Potassium content in soil (non-negative, mg/kg or ratio)"
    )
    temperature: float = Field(
        ...,
        allow_inf_nan=False,
        description="Ambient temperature in degrees Celsius (finite value)"
    )
    humidity: float = Field(
        ...,
        allow_inf_nan=False,
        ge=0.0,
        le=100.0,
        description="Relative humidity percentage (physically bounded between 0% and 100%)"
    )
    ph: float = Field(
        ...,
        allow_inf_nan=False,
        ge=0.0,
        le=14.0,
        description="Soil pH value (standard scale bounded between 0 and 14)"
    )
    rainfall: float = Field(
        ...,
        allow_inf_nan=False,
        ge=0.0,
        description="Rainfall depth in millimeters (non-negative)"
    )


class ProbabilityItem(BaseModel):
    crop: str
    probability: float


class CropPredictionResponse(BaseModel):
    predicted_crop: str
    top_probabilities: List[ProbabilityItem]
    disclaimer: str = (
        "Model probabilities represent statistical confidence of the GaussianNB classifier "
        "on the benchmark dataset and are not empirical guarantees of agricultural success."
    )


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    model_type: str
