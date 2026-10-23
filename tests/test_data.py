"""
Unit tests for data validation, schema enforcement, and stratified splitting.
"""

import pytest
import pandas as pd
from src.data import load_data, validate_patient_dict, split_data, get_data_summary
from src.config import FEATURE_NAMES, TARGET_NAME

@pytest.fixture
def valid_patient():
    return {
        "age": 60.0,
        "anaemia": 0,
        "creatinine_phosphokinase": 250.0,
        "diabetes": 0,
        "ejection_fraction": 38.0,
        "high_blood_pressure": 0,
        "platelets": 260000.0,
        "serum_creatinine": 1.1,
        "serum_sodium": 137.0,
        "sex": 1,
        "smoking": 0,
        "time": 120.0
    }

def test_load_dataset():
    df = load_data()
    assert isinstance(df, pd.DataFrame)
    assert len(df) == 299
    for col in FEATURE_NAMES:
        assert col in df.columns
    assert TARGET_NAME in df.columns

def test_data_summary():
    df = load_data()
    summary = get_data_summary(df)
    assert summary["total_records"] == 299
    assert summary["missing_values"] == 0
    assert summary["total_features"] == 12

def test_validate_patient_dict_success(valid_patient):
    sanitized = validate_patient_dict(valid_patient)
    assert isinstance(sanitized, dict)
    assert len(sanitized) == 12
    assert sanitized["age"] == 60.0

def test_validate_patient_dict_missing_feature(valid_patient):
    del valid_patient["age"]
    with pytest.raises(ValueError, match="Missing required clinical parameter: 'age'"):
        validate_patient_dict(valid_patient)

def test_validate_patient_dict_out_of_range(valid_patient):
    valid_patient["age"] = 150.0 # Out of plausible range
    with pytest.raises(ValueError, match="outside plausible clinical range"):
        validate_patient_dict(valid_patient)

def test_validate_patient_dict_invalid_binary(valid_patient):
    valid_patient["diabetes"] = 2
    with pytest.raises(ValueError, match="'diabetes' must be binary 0 or 1"):
        validate_patient_dict(valid_patient)

def test_stratified_split():
    df = load_data()
    X_train, X_test, y_train, y_test = split_data(df, test_size=0.2, random_state=42)
    assert len(X_train) == 239
    assert len(X_test) == 60
    assert len(y_train) == 239
    assert len(y_test) == 60
    
    # Verify stratification preservation
    train_ratio = y_train.mean()
    test_ratio = y_test.mean()
    assert abs(train_ratio - test_ratio) < 0.05
