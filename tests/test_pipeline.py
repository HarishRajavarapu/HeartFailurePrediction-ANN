"""
Unit tests for the HeartFailureInferenceEngine, prediction logic, risk tiers, and explainability.
"""

import pytest
import pandas as pd
from src.pipeline import HeartFailureInferenceEngine
from src.data import load_data

@pytest.fixture
def engine():
    return HeartFailureInferenceEngine()

@pytest.fixture
def low_risk_patient():
    return {
        "age": 45.0,
        "anaemia": 0,
        "creatinine_phosphokinase": 100.0,
        "diabetes": 0,
        "ejection_fraction": 60.0,
        "high_blood_pressure": 0,
        "platelets": 250000.0,
        "serum_creatinine": 0.8,
        "serum_sodium": 140.0,
        "sex": 1,
        "smoking": 0,
        "time": 250.0
    }

@pytest.fixture
def high_risk_patient():
    return {
        "age": 75.0,
        "anaemia": 1,
        "creatinine_phosphokinase": 582.0,
        "diabetes": 1,
        "ejection_fraction": 20.0,
        "high_blood_pressure": 1,
        "platelets": 265000.0,
        "serum_creatinine": 2.5,
        "serum_sodium": 128.0,
        "sex": 1,
        "smoking": 0,
        "time": 7.0
    }

def test_engine_initialization(engine):
    assert engine.pipeline is not None

def test_single_patient_prediction_low_risk(engine, low_risk_patient):
    result = engine.predict_patient(low_risk_patient)
    assert result["prediction"] == 0
    assert result["mortality_probability"] < 0.25
    assert result["risk_tier"] == "Low Risk"
    assert abs((result["mortality_probability"] + result["survival_probability"]) - 1.0) < 1e-4

def test_single_patient_prediction_high_risk(engine, high_risk_patient):
    result = engine.predict_patient(high_risk_patient)
    assert result["prediction"] == 1
    assert result["mortality_probability"] > 0.50
    assert result["risk_tier"] in ["High Risk", "Critical Risk"]
    assert len(result["key_clinical_factors"]) >= 2

def test_explain_patient_factors(engine, high_risk_patient):
    factors = engine.explain_patient(high_risk_patient)
    factor_names = [f["factor"] for f in factors]
    assert any("Ejection Fraction" in name for name in factor_names)
    assert any("Creatinine" in name for name in factor_names)
    assert any("Hyponatremia" in name for name in factor_names)

def test_batch_prediction(engine):
    df = load_data().head(10)
    res_df = engine.predict_batch(df)
    assert "mortality_probability" in res_df.columns
    assert "survival_probability" in res_df.columns
    assert "predicted_death_event" in res_df.columns
    assert "risk_tier" in res_df.columns
    assert len(res_df) == 10
