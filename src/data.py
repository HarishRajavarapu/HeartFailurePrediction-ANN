"""
Data module for Heart Failure Prediction.
Handles data loading, validation, clinical range checking, and reproducible splitting.
"""

import pandas as pd
import numpy as np
from pathlib import Path
from typing import Tuple, Dict, Any, Optional
from sklearn.model_selection import train_test_split, StratifiedKFold
from src.config import (
    DATASET_PATH,
    FEATURE_NAMES,
    TARGET_NAME,
    CLINICAL_RANGES,
    RANDOM_STATE,
    TEST_SIZE,
    CV_SPLITS
)

def load_data(filepath: Optional[Path] = None) -> pd.DataFrame:
    """
    Load heart failure dataset from CSV.
    """
    path = filepath or DATASET_PATH
    if not Path(path).exists():
        raise FileNotFoundError(f"Dataset file not found at: {path}")
    
    df = pd.read_csv(path)
    validate_dataset_schema(df)
    return df

def validate_dataset_schema(df: pd.DataFrame) -> None:
    """
    Validates that the dataframe conforms to the expected clinical schema.
    """
    missing_cols = [col for col in FEATURE_NAMES if col not in df.columns]
    if missing_cols:
        raise ValueError(f"Dataset is missing required feature columns: {missing_cols}")
    
    if TARGET_NAME in df.columns:
        unique_targets = set(df[TARGET_NAME].dropna().unique())
        if not unique_targets.issubset({0, 1}):
            raise ValueError(f"Target column '{TARGET_NAME}' contains invalid values: {unique_targets}. Expected subset of {{0, 1}}.")

def get_data_summary(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Generate comprehensive statistical summary of the dataset.
    """
    summary = {
        "total_records": len(df),
        "total_features": len(FEATURE_NAMES),
        "missing_values": int(df.isnull().sum().sum()),
        "target_distribution": df[TARGET_NAME].value_counts().to_dict() if TARGET_NAME in df.columns else {},
        "target_proportions": df[TARGET_NAME].value_counts(normalize=True).to_dict() if TARGET_NAME in df.columns else {},
        "numeric_stats": df.describe().to_dict()
    }
    return summary

def validate_patient_dict(patient: Dict[str, Any]) -> Dict[str, float]:
    """
    Validate a single patient input dictionary against clinical rules.
    Converts and sanitizes values, checking for plausible medical boundaries.
    """
    sanitized = {}
    errors = []
    
    for feat in FEATURE_NAMES:
        if feat not in patient:
            errors.append(f"Missing required clinical parameter: '{feat}'")
            continue
        
        val = patient[feat]
        try:
            val_float = float(val)
        except (ValueError, TypeError):
            errors.append(f"Invalid value for '{feat}': '{val}'. Must be numeric.")
            continue
        
        bounds = CLINICAL_RANGES.get(feat)
        if bounds:
            if val_float < bounds["min"] or val_float > bounds["max"]:
                errors.append(
                    f"'{feat}' value {val_float} is outside plausible clinical range "
                    f"[{bounds['min']}, {bounds['max']}] {bounds['unit']}."
                )
        
        # Enforce binary constraint
        if feat in ["anaemia", "diabetes", "high_blood_pressure", "sex", "smoking"]:
            if val_float not in [0.0, 1.0]:
                errors.append(f"'{feat}' must be binary 0 or 1 (got {val_float}).")
        
        sanitized[feat] = val_float
    
    if errors:
        raise ValueError("; ".join(errors))
    
    return sanitized

def split_data(
    df: pd.DataFrame,
    test_size: float = TEST_SIZE,
    random_state: int = RANDOM_STATE
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series]:
    """
    Strict stratified split to prevent data leakage.
    Splits features and target into train and holdout test sets.
    """
    X = df[FEATURE_NAMES].copy()
    y = df[TARGET_NAME].copy()
    
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=test_size,
        random_state=random_state,
        stratify=y
    )
    return X_train, X_test, y_train, y_test

def get_stratified_cv(n_splits: int = CV_SPLITS, random_state: int = RANDOM_STATE) -> StratifiedKFold:
    """
    Returns a configured StratifiedKFold cross-validator.
    """
    return StratifiedKFold(n_splits=n_splits, shuffle=True, random_state=random_state)
