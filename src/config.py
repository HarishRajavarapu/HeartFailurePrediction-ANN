"""
Configuration module for the Heart Failure Prediction system.
Defines constants, clinical ranges, file paths, model hyperparameters, and risk tiers.
"""

from pathlib import Path

# Base Paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "dataset"
MODELS_DIR = BASE_DIR / "models"
PLOTS_DIR = MODELS_DIR / "evaluation_plots"

# Data paths
DATASET_PATH = DATASET_DIR / "heart_failure.csv"

# Saved Model Artifacts
PRODUCTION_PIPELINE_PATH = MODELS_DIR / "heart_failure_production_pipeline.pkl"
ANN_MODEL_PATH = MODELS_DIR / "heart_failure_ann.pkl"
SCALER_PATH = MODELS_DIR / "scaler.pkl"
RANDOM_FOREST_PATH = MODELS_DIR / "random_forest.pkl"
LIGHTGBM_PATH = MODELS_DIR / "lightgbm.pkl"
XGBOOST_PATH = MODELS_DIR / "xgboost.pkl"
METRICS_JSON_PATH = MODELS_DIR / "model_metrics.json"

# Feature Names & Clinical Definitions
FEATURE_NAMES = [
    "age",
    "anaemia",
    "creatinine_phosphokinase",
    "diabetes",
    "ejection_fraction",
    "high_blood_pressure",
    "platelets",
    "serum_creatinine",
    "serum_sodium",
    "sex",
    "smoking",
    "time"
]

TARGET_NAME = "DEATH_EVENT"

# Clinical Normal & Plausible Input Ranges
CLINICAL_RANGES = {
    "age": {"min": 18.0, "max": 110.0, "default": 60.0, "unit": "years", "normal": "18 - 65"},
    "anaemia": {"min": 0, "max": 1, "default": 0, "unit": "binary", "normal": "0 (No)"},
    "creatinine_phosphokinase": {"min": 10.0, "max": 10000.0, "default": 250.0, "unit": "mcg/L", "normal": "10 - 120"},
    "diabetes": {"min": 0, "max": 1, "default": 0, "unit": "binary", "normal": "0 (No)"},
    "ejection_fraction": {"min": 10.0, "max": 80.0, "default": 38.0, "unit": "%", "normal": "55 - 70%"},
    "high_blood_pressure": {"min": 0, "max": 1, "default": 0, "unit": "binary", "normal": "0 (No)"},
    "platelets": {"min": 25000.0, "max": 1000000.0, "default": 260000.0, "unit": "kiloplatelets/mL", "normal": "150,000 - 450,000"},
    "serum_creatinine": {"min": 0.4, "max": 15.0, "default": 1.1, "unit": "mg/dL", "normal": "0.6 - 1.2"},
    "serum_sodium": {"min": 100.0, "max": 160.0, "default": 137.0, "unit": "mEq/L", "normal": "135 - 145"},
    "sex": {"min": 0, "max": 1, "default": 1, "unit": "0=Female, 1=Male", "normal": "0 or 1"},
    "smoking": {"min": 0, "max": 1, "default": 0, "unit": "binary", "normal": "0 (No)"},
    "time": {"min": 1.0, "max": 365.0, "default": 120.0, "unit": "days", "normal": "Follow-up period"}
}

# Clinical Risk Tiers based on predicted mortality probability
RISK_TIERS = [
    {
        "tier": "Low Risk",
        "min_prob": 0.0,
        "max_prob": 0.25,
        "color": "#10B981", # Green
        "description": "Patient has favorable clinical indicators. Standard outpatient cardiology follow-up and lifestyle maintenance advised."
    },
    {
        "tier": "Moderate Risk",
        "min_prob": 0.25,
        "max_prob": 0.50,
        "color": "#F59E0B", # Amber
        "description": "Elevated vulnerability. Optimize Guideline-Directed Medical Therapy (GDMT) and schedule closer monitoring."
    },
    {
        "tier": "High Risk",
        "min_prob": 0.50,
        "max_prob": 0.75,
        "color": "#EF4444", # Red
        "description": "High likelihood of adverse cardiovascular event. Immediate specialist consultation and consideration of intensified therapy."
    },
    {
        "tier": "Critical Risk",
        "min_prob": 0.75,
        "max_prob": 1.00,
        "color": "#991B1B", # Dark Red
        "description": "Severe acute risk. Urgent clinical evaluation, inpatient monitoring, or advanced hemodynamic stabilization required."
    }
]

# Random state for reproducible training & splitting
RANDOM_STATE = 42
TEST_SIZE = 0.20
CV_SPLITS = 5
DEFAULT_THRESHOLD = 0.50
OPTIMAL_F1_THRESHOLD = 0.42
