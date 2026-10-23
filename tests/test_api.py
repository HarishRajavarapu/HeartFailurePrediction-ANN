"""
Integration tests for FastAPI REST API endpoints.
"""

import pytest
from starlette.testclient import TestClient
from app.api import app

@pytest.fixture
def client():
    return TestClient(app)

@pytest.fixture
def sample_patient_payload():
    return {
        "age": 65.0,
        "anaemia": 0,
        "creatinine_phosphokinase": 146.0,
        "diabetes": 0,
        "ejection_fraction": 20.0,
        "high_blood_pressure": 0,
        "platelets": 162000.0,
        "serum_creatinine": 1.3,
        "serum_sodium": 129.0,
        "sex": 1,
        "smoking": 1,
        "time": 7.0
    }

def test_api_root(client):
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert data["model_loaded"] is True

def test_api_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["engine_ready"] is True

def test_api_features(client):
    response = client.get("/features")
    assert response.status_code == 200
    data = response.json()
    assert data["feature_count"] == 12
    assert "ejection_fraction" in data["features"]

def test_api_metrics(client):
    response = client.get("/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "Voting Ensemble (Champion)" in data

def test_api_predict_single_patient(client, sample_patient_payload):
    response = client.post("/predict", json=sample_patient_payload)
    assert response.status_code == 200
    data = response.json()
    assert "prediction" in data
    assert "mortality_probability" in data
    assert "risk_tier" in data
    assert data["prediction"] == 1
    assert data["mortality_probability"] > 0.5

def test_api_predict_invalid_patient(client, sample_patient_payload):
    sample_patient_payload["age"] = -10.0 # Invalid age
    response = client.post("/predict", json=sample_patient_payload)
    assert response.status_code == 422 # Pydantic validation error

def test_api_predict_batch(client, sample_patient_payload):
    payload = {
        "patients": [sample_patient_payload, sample_patient_payload],
        "threshold": 0.50
    }
    response = client.post("/predict-batch", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["total_evaluated"] == 2
    assert len(data["predictions"]) == 2
