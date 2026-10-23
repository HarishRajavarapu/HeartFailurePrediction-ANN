"""
Production FastAPI REST Service for Heart Failure Prediction.
Provides endpoints for single and batch inference, health checks, model metrics,
and clinical parameter schema discovery.
"""

import json
from pathlib import Path
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from src.config import (
    CLINICAL_RANGES,
    DEFAULT_THRESHOLD,
    METRICS_JSON_PATH,
    PRODUCTION_PIPELINE_PATH
)
from src.pipeline import HeartFailureInferenceEngine

app = FastAPI(
    title="Heart Failure Risk Prediction API",
    description=(
        "Production-grade Clinical Machine Learning Service for Heart Failure "
        "Mortality Risk Stratification. Grounded in clinical evidence from the "
        "UCI Machine Learning Repository / BMC Medical Informatics research."
    ),
    version="2.0.0"
)

# Enable CORS for cross-origin frontend apps
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Schemas with strict clinical validation
class PatientRecord(BaseModel):
    age: float = Field(..., ge=18.0, le=110.0, description="Patient age in years (18 - 110)", examples=[65.0])
    anaemia: int = Field(..., ge=0, le=1, description="0 = No anaemia, 1 = Anaemia present", examples=[0])
    creatinine_phosphokinase: float = Field(..., ge=10.0, le=10000.0, description="CPK enzyme in mcg/L (10 - 10000)", examples=[146.0])
    diabetes: int = Field(..., ge=0, le=1, description="0 = Non-diabetic, 1 = Diabetic", examples=[0])
    ejection_fraction: float = Field(..., ge=10.0, le=80.0, description="Ejection fraction percentage (10 - 80%)", examples=[20.0])
    high_blood_pressure: int = Field(..., ge=0, le=1, description="0 = Normotensive, 1 = Hypertensive", examples=[0])
    platelets: float = Field(..., ge=25000.0, le=1000000.0, description="Platelets count in k/mL (25,000 - 1,000,000)", examples=[162000.0])
    serum_creatinine: float = Field(..., ge=0.4, le=15.0, description="Serum creatinine in mg/dL (0.4 - 15.0)", examples=[1.3])
    serum_sodium: float = Field(..., ge=100.0, le=160.0, description="Serum sodium in mEq/L (100 - 160)", examples=[129.0])
    sex: int = Field(..., ge=0, le=1, description="0 = Female, 1 = Male", examples=[1])
    smoking: int = Field(..., ge=0, le=1, description="0 = Non-smoker, 1 = Smoker", examples=[1])
    time: float = Field(..., ge=1.0, le=365.0, description="Follow-up observation period in days (1 - 365)", examples=[7.0])

class PredictionResponse(BaseModel):
    prediction: int
    prediction_label: str
    mortality_probability: float
    survival_probability: float
    confidence: float
    decision_threshold: float
    risk_tier: str
    risk_color: str
    risk_description: str
    key_clinical_factors: List[Dict[str, Any]]
    input_features: Dict[str, float]

class BatchPredictionRequest(BaseModel):
    patients: List[PatientRecord]
    threshold: Optional[float] = DEFAULT_THRESHOLD

# Initialize inference engine
try:
    inference_engine = HeartFailureInferenceEngine()
except Exception as e:
    inference_engine = None

@app.get("/", tags=["General"])
def root():
    return {
        "service": "Heart Failure Risk Prediction API",
        "version": "2.0.0",
        "status": "online",
        "docs_url": "/docs",
        "model_loaded": inference_engine is not None
    }

@app.get("/health", tags=["Monitoring"])
def health_check():
    if inference_engine is None or inference_engine.pipeline is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model pipeline is not loaded or missing."
        )
    return {
        "status": "healthy",
        "model_artifact": str(PRODUCTION_PIPELINE_PATH.name),
        "engine_ready": True
    }

@app.get("/features", tags=["Metadata"])
def get_feature_metadata():
    """
    Returns clinical ranges, units, and descriptions for all features.
    """
    return {
        "feature_count": len(CLINICAL_RANGES),
        "features": CLINICAL_RANGES
    }

@app.get("/metrics", tags=["Metadata"])
def get_model_metrics():
    """
    Returns verified model evaluation metrics and cross-validation benchmarks.
    """
    if not METRICS_JSON_PATH.exists():
        raise HTTPException(status_code=404, detail="Model metrics JSON not found. Run training first.")
    with open(METRICS_JSON_PATH, "r", encoding="utf-8") as f:
        metrics = json.load(f)
    return metrics

@app.post("/predict", response_model=PredictionResponse, tags=["Inference"])
def predict_patient(
    patient: PatientRecord,
    threshold: Optional[float] = DEFAULT_THRESHOLD
):
    """
    Predict heart failure mortality risk for a single patient record.
    """
    if inference_engine is None:
        raise HTTPException(status_code=503, detail="Inference engine not initialized.")
    try:
        patient_dict = patient.model_dump()
        result = inference_engine.predict_patient(patient_dict, threshold=threshold)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/predict-batch", tags=["Inference"])
def predict_batch(request: BatchPredictionRequest):
    """
    Predict heart failure mortality risk for a batch of patient records.
    """
    if inference_engine is None:
        raise HTTPException(status_code=503, detail="Inference engine not initialized.")
    try:
        results = []
        for p in request.patients:
            res = inference_engine.predict_patient(p.model_dump(), threshold=request.threshold)
            results.append(res)
        return {
            "total_evaluated": len(results),
            "threshold": request.threshold,
            "predictions": results
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
