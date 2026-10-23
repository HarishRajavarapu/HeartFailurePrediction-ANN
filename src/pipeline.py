"""
Unified Production Inference Engine for Heart Failure Risk Assessment.
Handles model loading, input sanitation, single and batch prediction,
risk tier assignment, and patient-specific explainability.
"""

import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from typing import Dict, Any, List, Optional, Union
from src.config import (
    PRODUCTION_PIPELINE_PATH,
    ANN_MODEL_PATH,
    SCALER_PATH,
    FEATURE_NAMES,
    CLINICAL_RANGES,
    RISK_TIERS,
    DEFAULT_THRESHOLD,
    OPTIMAL_F1_THRESHOLD
)
from src.data import validate_patient_dict

class HeartFailureInferenceEngine:
    """
    Production-ready inference engine for predicting heart failure mortality risk.
    """
    def __init__(self, model_path: Optional[Path] = None):
        self.model_path = model_path or PRODUCTION_PIPELINE_PATH
        self.pipeline = None
        self._load_pipeline()
    
    def _load_pipeline(self) -> None:
        """
        Loads the trained model pipeline from disk.
        """
        if Path(self.model_path).exists():
            self.pipeline = joblib.load(self.model_path)
        else:
            # Fallback to ANN and scaler if pipeline not yet created
            if Path(ANN_MODEL_PATH).exists() and Path(SCALER_PATH).exists():
                ann = joblib.load(ANN_MODEL_PATH)
                scaler = joblib.load(SCALER_PATH)
                from sklearn.pipeline import Pipeline
                self.pipeline = Pipeline([('scaler', scaler), ('clf', ann)])
            else:
                raise FileNotFoundError(
                    f"Model artifact not found at {self.model_path}. "
                    "Please run train.py first to build model artifacts."
                )
    
    def assign_risk_tier(self, probability: float) -> Dict[str, Any]:
        """
        Assigns structured clinical risk tier based on mortality probability.
        """
        prob_clamped = max(0.0, min(1.0, float(probability)))
        for tier in RISK_TIERS:
            if tier["min_prob"] <= prob_clamped <= tier["max_prob"]:
                return {
                    "tier": tier["tier"],
                    "color": tier["color"],
                    "description": tier["description"]
                }
        # Fallback to critical if probability = 1.0
        return RISK_TIERS[-1]
    
    def explain_patient(self, patient_dict: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Produces clinically grounded explainability factors for a patient.
        Identifies out-of-range clinical biomarkers and explains their significance.
        """
        factors = []
        
        # Ejection Fraction analysis
        ef = float(patient_dict.get("ejection_fraction", 40))
        if ef < 30:
            factors.append({
                "factor": "Severe Ejection Fraction Reduction",
                "value": f"{ef}%",
                "normal": "55 - 70%",
                "severity": "CRITICAL",
                "explanation": "Significantly depressed left ventricular systolic function (<30%), strongly associated with pump failure."
            })
        elif ef < 40:
            factors.append({
                "factor": "Reduced Ejection Fraction (HFrEF)",
                "value": f"{ef}%",
                "normal": "55 - 70%",
                "severity": "HIGH",
                "explanation": "Heart failure with reduced ejection fraction (<40%) impairs cardiac output."
            })
            
        # Serum Creatinine & Renal function
        creat = float(patient_dict.get("serum_creatinine", 1.0))
        if creat > 2.0:
            factors.append({
                "factor": "Severe Renal Impairment / Creatinine Elevation",
                "value": f"{creat} mg/dL",
                "normal": "0.6 - 1.2 mg/dL",
                "severity": "CRITICAL",
                "explanation": "Severe renal dysfunction indicates advanced cardio-renal syndrome."
            })
        elif creat > 1.3:
            factors.append({
                "factor": "Elevated Serum Creatinine",
                "value": f"{creat} mg/dL",
                "normal": "0.6 - 1.2 mg/dL",
                "severity": "HIGH",
                "explanation": "Impaired glomerular filtration and renal clearance exacerbate heart failure."
            })
            
        # Serum Sodium (Hyponatremia)
        sod = float(patient_dict.get("serum_sodium", 137))
        if sod < 130:
            factors.append({
                "factor": "Severe Hyponatremia",
                "value": f"{sod} mEq/L",
                "normal": "135 - 145 mEq/L",
                "severity": "CRITICAL",
                "explanation": "Severe water retention and neurohormonal activation; major prognostic mortality marker."
            })
        elif sod < 135:
            factors.append({
                "factor": "Mild Hyponatremia",
                "value": f"{sod} mEq/L",
                "normal": "135 - 145 mEq/L",
                "severity": "MODERATE",
                "explanation": "Suboptimal serum sodium levels indicate hypervolemia or neurohormonal dysregulation."
            })
            
        # Age
        age = float(patient_dict.get("age", 60))
        if age >= 75:
            factors.append({
                "factor": "Advanced Age",
                "value": f"{int(age)} years",
                "normal": "< 65 years",
                "severity": "MODERATE",
                "explanation": "Advanced age increases cardiovascular vulnerability and multi-organ frailty."
            })
            
        # Follow-up time
        time = float(patient_dict.get("time", 120))
        if time < 30:
            factors.append({
                "factor": "Early Acute Phase (Short Follow-Up)",
                "value": f"{int(time)} days",
                "normal": "> 90 days",
                "severity": "HIGH",
                "explanation": "Highest event rates cluster in the initial 30 days following decompensation or hospital discharge."
            })
            
        # High Blood Pressure
        hbp = int(patient_dict.get("high_blood_pressure", 0))
        if hbp == 1:
            factors.append({
                "factor": "Hypertension History",
                "value": "Yes",
                "normal": "No",
                "severity": "MODERATE",
                "explanation": "Chronic pressure overload accelerates myocardial remodeling."
            })
            
        # CPK elevation
        cpk = float(patient_dict.get("creatinine_phosphokinase", 200))
        if cpk > 500:
            factors.append({
                "factor": "Markedly Elevated CPK",
                "value": f"{int(cpk)} mcg/L",
                "normal": "10 - 120 mcg/L",
                "severity": "MODERATE",
                "explanation": "Elevated creatine phosphokinase indicates muscle or myocardial stress/injury."
            })
            
        return factors

    def predict_patient(
        self,
        patient_dict: Dict[str, Any],
        threshold: float = DEFAULT_THRESHOLD
    ) -> Dict[str, Any]:
        """
        Predict heart failure mortality for a single patient record.
        """
        sanitized = validate_patient_dict(patient_dict)
        df_input = pd.DataFrame([sanitized])[FEATURE_NAMES]
        
        # Inference
        probabilities = self.pipeline.predict_proba(df_input)[0]
        prob_survival = float(probabilities[0])
        prob_mortality = float(probabilities[1])
        
        prediction = 1 if prob_mortality >= threshold else 0
        risk_tier = self.assign_risk_tier(prob_mortality)
        explanations = self.explain_patient(sanitized)
        
        return {
            "prediction": prediction,
            "prediction_label": "High Risk / Mortality Expected" if prediction == 1 else "Low Risk / Survival Expected",
            "mortality_probability": round(prob_mortality, 4),
            "survival_probability": round(prob_survival, 4),
            "confidence": round(max(prob_mortality, prob_survival), 4),
            "decision_threshold": threshold,
            "risk_tier": risk_tier["tier"],
            "risk_color": risk_tier["color"],
            "risk_description": risk_tier["description"],
            "key_clinical_factors": explanations,
            "input_features": sanitized
        }
    
    def predict_batch(
        self,
        df: pd.DataFrame,
        threshold: float = DEFAULT_THRESHOLD
    ) -> pd.DataFrame:
        """
        Predict heart failure mortality for a batch of patients.
        Returns the original dataframe with appended prediction columns.
        """
        for feat in FEATURE_NAMES:
            if feat not in df.columns:
                raise ValueError(f"Batch dataset missing required feature: '{feat}'")
                
        X = df[FEATURE_NAMES].copy()
        probs = self.pipeline.predict_proba(X)
        
        result_df = df.copy()
        result_df["mortality_probability"] = np.round(probs[:, 1], 4)
        result_df["survival_probability"] = np.round(probs[:, 0], 4)
        result_df["predicted_death_event"] = (result_df["mortality_probability"] >= threshold).astype(int)
        result_df["risk_tier"] = [self.assign_risk_tier(p)["tier"] for p in result_df["mortality_probability"]]
        return result_df
