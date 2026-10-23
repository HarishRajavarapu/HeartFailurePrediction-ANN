"""
Production-Ready Heart Failure Prediction CLI & Inference Tool.
Supports:
1. Interactive prompt with clinical range validation
2. Command-line flag inference (e.g. --age 65 --ejection-fraction 20)
3. High-throughput batch inference (--batch patients.csv --output predictions.csv)
4. JSON output mode for programmatic consumption
"""

import sys
import json
import argparse
import pandas as pd
from pathlib import Path
from typing import Dict, Any, Optional

from src.config import (
    FEATURE_NAMES,
    CLINICAL_RANGES,
    DEFAULT_THRESHOLD,
    OPTIMAL_F1_THRESHOLD
)
from src.pipeline import HeartFailureInferenceEngine

def prompt_float(prompt_text: str, field_name: str) -> float:
    """
    Prompt user for float input with clinical boundary validation.
    """
    bounds = CLINICAL_RANGES[field_name]
    while True:
        try:
            val_str = input(f"{prompt_text} (Normal: {bounds['normal']}, Default: {bounds['default']}): ").strip()
            if not val_str:
                return float(bounds['default'])
            val = float(val_str)
            if val < bounds["min"] or val > bounds["max"]:
                print(f"  [!] Warning: Value {val} outside plausible range [{bounds['min']}, {bounds['max']}]. Please re-enter.")
                continue
            return val
        except ValueError:
            print("  [!] Invalid input: please enter a valid number.")

def prompt_binary(prompt_text: str, field_name: str) -> int:
    """
    Prompt user for binary 0/1 input.
    """
    bounds = CLINICAL_RANGES[field_name]
    while True:
        val_str = input(f"{prompt_text} (0 = No, 1 = Yes, Default: {bounds['default']}): ").strip()
        if not val_str:
            return int(bounds['default'])
        if val_str in ['0', '1']:
            return int(val_str)
        print("  [!] Invalid input: please enter 0 or 1.")

def run_interactive_prediction(engine: HeartFailureInferenceEngine, threshold: float = DEFAULT_THRESHOLD) -> None:
    """
    Run interactive command line interview to evaluate a single patient.
    """
    print("\n" + "=" * 55)
    print(" HEART FAILURE CLINICAL RISK ASSESSMENT SYSTEM")
    print("=" * 55)
    print("Enter patient clinical parameters below (press Enter to accept default):")
    print("-" * 55)
    
    patient_data = {
        "age": prompt_float("Age", "age"),
        "anaemia": prompt_binary("Anaemia", "anaemia"),
        "creatinine_phosphokinase": prompt_float("Creatinine Phosphokinase (CPK)", "creatinine_phosphokinase"),
        "diabetes": prompt_binary("Diabetes", "diabetes"),
        "ejection_fraction": prompt_float("Ejection Fraction (%)", "ejection_fraction"),
        "high_blood_pressure": prompt_binary("High Blood Pressure", "high_blood_pressure"),
        "platelets": prompt_float("Platelets count", "platelets"),
        "serum_creatinine": prompt_float("Serum Creatinine", "serum_creatinine"),
        "serum_sodium": prompt_float("Serum Sodium", "serum_sodium"),
        "sex": prompt_binary("Sex (0 = Female, 1 = Male)", "sex"),
        "smoking": prompt_binary("Smoking history", "smoking"),
        "time": prompt_float("Follow-up Observation Time (days)", "time")
    }
    
    print("\nAnalyzing clinical parameters...")
    result = engine.predict_patient(patient_data, threshold=threshold)
    display_prediction_result(result)

def display_prediction_result(result: Dict[str, Any]) -> None:
    """
    Display formatted clinical prediction results.
    """
    print("\n" + "=" * 55)
    print(" CLINICAL RISK EVALUATION REPORT")
    print("=" * 55)
    print(f" Risk Classification:  {result['risk_tier'].upper()}")
    print(f" Mortality Risk:       {result['mortality_probability'] * 100:.1f}%")
    print(f" Survival Probability: {result['survival_probability'] * 100:.1f}%")
    print(f" Model Decision:       {result['prediction_label']}")
    print(f" Decision Threshold:   {result['decision_threshold']}")
    print("-" * 55)
    print(f" Clinical Guidance:")
    print(f" {result['risk_description']}")
    
    if result["key_clinical_factors"]:
        print("\n Out-of-Range Clinical Factors Identified:")
        for factor in result["key_clinical_factors"]:
            print(f"  * [{factor['severity']}] {factor['factor']}: {factor['value']} (Ref: {factor['normal']})")
            print(f"    -> {factor['explanation']}")
    else:
        print("\n [OK] All evaluated parameters fall within standard cardiac reference limits.")
    print("=" * 55 + "\n")

def run_batch_prediction(
    engine: HeartFailureInferenceEngine,
    input_path: str,
    output_path: str,
    threshold: float = DEFAULT_THRESHOLD
) -> None:
    """
    Execute batch prediction on a CSV file.
    """
    in_file = Path(input_path)
    if not in_file.exists():
        print(f"[Error] Batch input file not found: {input_path}", file=sys.stderr)
        sys.exit(1)
        
    print(f"Loading batch dataset from {input_path}...")
    df = pd.read_csv(in_file)
    print(f"Predicting risk for {len(df)} patients with threshold {threshold}...")
    results_df = engine.predict_batch(df, threshold=threshold)
    
    out_file = Path(output_path)
    results_df.to_csv(out_file, index=False)
    print(f"[Success] Predictions saved to: {output_path}")
    
    # Summary of batch results
    counts = results_df["risk_tier"].value_counts().to_dict()
    print("Batch Risk Stratification Summary:")
    for tier, cnt in counts.items():
        print(f"  * {tier}: {cnt} patients ({cnt / len(results_df) * 100:.1f}%)")

def main():
    parser = argparse.ArgumentParser(
        description="Production Heart Failure Prediction Tool",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter
    )
    # Mode flags
    parser.add_argument("--batch", type=str, help="Path to input CSV for batch prediction")
    parser.add_argument("--output", type=str, default="predictions.csv", help="Path to save batch predictions CSV")
    parser.add_argument("--json", action="store_true", help="Output results in JSON format")
    parser.add_argument("--threshold", type=float, default=DEFAULT_THRESHOLD, help="Classification probability threshold")
    
    # Individual clinical arguments
    parser.add_argument("--age", type=float, help="Patient age in years")
    parser.add_argument("--anaemia", type=int, choices=[0, 1], help="0: No anaemia, 1: Anaemia present")
    parser.add_argument("--creatinine-phosphokinase", type=float, help="CPK enzyme level in mcg/L")
    parser.add_argument("--diabetes", type=int, choices=[0, 1], help="0: No diabetes, 1: Diabetes present")
    parser.add_argument("--ejection-fraction", type=float, help="Ejection fraction percentage (e.g. 38)")
    parser.add_argument("--high-blood-pressure", type=int, choices=[0, 1], help="0: Normal, 1: Hypertension")
    parser.add_argument("--platelets", type=float, help="Platelets count in kiloplatelets/mL")
    parser.add_argument("--serum-creatinine", type=float, help="Serum creatinine in mg/dL")
    parser.add_argument("--serum-sodium", type=float, help="Serum sodium in mEq/L")
    parser.add_argument("--sex", type=int, choices=[0, 1], help="0: Female, 1: Male")
    parser.add_argument("--smoking", type=int, choices=[0, 1], help="0: Non-smoker, 1: Smoker")
    parser.add_argument("--time", type=float, help="Follow-up observation period in days")

    args = parser.parse_args()
    engine = HeartFailureInferenceEngine()

    # Case 1: Batch Prediction
    if args.batch:
        run_batch_prediction(engine, args.batch, args.output, threshold=args.threshold)
        return

    # Case 2: CLI Arguments provided for single patient
    cli_fields = [
        args.age, args.anaemia, args.creatinine_phosphokinase, args.diabetes,
        args.ejection_fraction, args.high_blood_pressure, args.platelets,
        args.serum_creatinine, args.serum_sodium, args.sex, args.smoking, args.time
    ]
    
    if any(f is not None for f in cli_fields):
        # Validate that all required features are provided
        missing = []
        patient = {}
        mapping = {
            "age": args.age,
            "anaemia": args.anaemia,
            "creatinine_phosphokinase": args.creatinine_phosphokinase,
            "diabetes": args.diabetes,
            "ejection_fraction": args.ejection_fraction,
            "high_blood_pressure": args.high_blood_pressure,
            "platelets": args.platelets,
            "serum_creatinine": args.serum_creatinine,
            "serum_sodium": args.serum_sodium,
            "sex": args.sex,
            "smoking": args.smoking,
            "time": args.time
        }
        for k, v in mapping.items():
            if v is None:
                missing.append(k)
            else:
                patient[k] = v
                
        if missing:
            print(f"[Error] Incomplete clinical parameters provided via CLI flags. Missing: {missing}", file=sys.stderr)
            sys.exit(1)
            
        result = engine.predict_patient(patient, threshold=args.threshold)
        if args.json:
            print(json.dumps(result, indent=2))
        else:
            display_prediction_result(result)
        return

    # Case 3: Interactive CLI Interview Mode
    run_interactive_prediction(engine, threshold=args.threshold)

if __name__ == "__main__":
    main()