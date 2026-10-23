"""
Production Training Pipeline for Heart Failure Prediction.
Performs 5-Fold Stratified Cross-Validation across multiple state-of-the-art models,
evaluates on holdout test set with 95% bootstrapped confidence intervals,
generates clinical evaluation plots, and exports production model artifacts.
"""

import sys
import json
import argparse
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.model_selection import cross_validate

from src.config import (
    DATASET_PATH,
    MODELS_DIR,
    PLOTS_DIR,
    PRODUCTION_PIPELINE_PATH,
    ANN_MODEL_PATH,
    SCALER_PATH,
    RANDOM_FOREST_PATH,
    LIGHTGBM_PATH,
    XGBOOST_PATH,
    METRICS_JSON_PATH,
    RANDOM_STATE,
    TEST_SIZE,
    CV_SPLITS,
    FEATURE_NAMES
)
from src.data import load_data, split_data, get_stratified_cv, get_data_summary
from src.models import (
    get_candidate_models,
    build_voting_ensemble,
    build_tuned_ann,
    build_random_forest,
    build_lightgbm,
    build_xgboost
)
from src.evaluate import (
    evaluate_predictions,
    bootstrap_confidence_intervals,
    plot_and_save_roc_curves,
    plot_and_save_confusion_matrix,
    plot_and_save_feature_importances,
    plot_and_save_precision_recall
)

def run_training_pipeline(export_plots: bool = True) -> None:
    """
    Executes the full end-to-end model training, benchmarking, and export pipeline.
    """
    print("=" * 70)
    print(" HEART FAILURE PREDICTION: PRODUCTION TRAINING & BENCHMARKING")
    print("=" * 70)
    
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    PLOTS_DIR.mkdir(parents=True, exist_ok=True)
    
    # 1. Load and inspect dataset
    print(f"\n[1/5] Loading clinical records dataset from {DATASET_PATH}...")
    df = load_data()
    summary = get_data_summary(df)
    print(f"      Total patients: {summary['total_records']}")
    print(f"      Features: {summary['total_features']}")
    print(f"      Survival (0): {summary['target_distribution'].get(0, 0)} ({summary['target_proportions'].get(0, 0)*100:.1f}%)")
    print(f"      Mortality (1): {summary['target_distribution'].get(1, 0)} ({summary['target_proportions'].get(1, 0)*100:.1f}%)")
    
    # 2. Strict Stratified Split
    print(f"\n[2/5] Performing stratified holdout split ({int((1-TEST_SIZE)*100)}% Train / {int(TEST_SIZE*100)}% Test)...")
    X_train, X_test, y_train, y_test = split_data(df, test_size=TEST_SIZE, random_state=RANDOM_STATE)
    cv = get_stratified_cv(n_splits=CV_SPLITS, random_state=RANDOM_STATE)
    print(f"      Training set: {len(X_train)} samples")
    print(f"      Holdout test set: {len(X_test)} samples")
    
    # 3. Model Benchmark via 5-Fold Stratified Cross-Validation
    print(f"\n[3/5] Evaluating candidate models using {CV_SPLITS}-Fold Stratified Cross-Validation...")
    candidates = get_candidate_models(random_state=RANDOM_STATE)
    
    benchmark_results = {}
    test_predictions = {}
    
    for name, model in candidates.items():
        print(f"      Training and cross-validating: {name}...")
        cv_scores = cross_validate(
            model,
            X_train,
            y_train,
            cv=cv,
            scoring=['accuracy', 'roc_auc', 'f1', 'recall', 'precision'],
            n_jobs=1
        )
        
        # Fit on full training set and evaluate on test set
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        
        if hasattr(model, "predict_proba"):
            y_prob = model.predict_proba(X_test)[:, 1]
        else:
            y_prob = model.decision_function(X_test)
            
        test_metrics = evaluate_predictions(y_test.values, y_pred, y_prob)
        ci_metrics = bootstrap_confidence_intervals(y_test.values, y_pred, y_prob)
        
        benchmark_results[name] = {
            "cv_accuracy_mean": float(cv_scores['test_accuracy'].mean()),
            "cv_accuracy_std": float(cv_scores['test_accuracy'].std()),
            "cv_roc_auc_mean": float(cv_scores['test_roc_auc'].mean()),
            "cv_roc_auc_std": float(cv_scores['test_roc_auc'].std()),
            "cv_f1_mean": float(cv_scores['test_f1'].mean()),
            "cv_recall_mean": float(cv_scores['test_recall'].mean()),
            "test_metrics": test_metrics,
            "test_confidence_intervals_95": ci_metrics
        }
        test_predictions[name] = (y_pred, y_prob)
        
        print(f"      -> 5-Fold CV: Acc={cv_scores['test_accuracy'].mean()*100:.2f}% | AUC={cv_scores['test_roc_auc'].mean():.4f}")
        print(f"      -> Test Set:  Acc={test_metrics['accuracy']*100:.2f}% | AUC={test_metrics['roc_auc']:.4f} | Recall={test_metrics['sensitivity']*100:.2f}% | Specificity={test_metrics['specificity']*100:.2f}%")
    
    # 4. Generate & Save Evaluation Plots
    if export_plots:
        print(f"\n[4/5] Generating publication-grade evaluation charts in {PLOTS_DIR}...")
        roc_file = plot_and_save_roc_curves(test_predictions, y_test.values, PLOTS_DIR)
        print(f"      Exported ROC Curves: {roc_file.name}")
        
        champion_preds, champion_probs = test_predictions["Voting Ensemble (Champion)"]
        cm_file = plot_and_save_confusion_matrix(y_test.values, champion_preds, "Voting Ensemble (Champion)", PLOTS_DIR)
        print(f"      Exported Confusion Matrix: {cm_file.name}")
        
        pr_file = plot_and_save_precision_recall(y_test.values, champion_probs, PLOTS_DIR)
        print(f"      Exported Precision-Recall Curve: {pr_file.name}")
        
        # Calculate feature importances from Random Forest & LightGBM
        rf_fitted = candidates["Random Forest"]
        lgbm_fitted = candidates["LightGBM"]
        rf_imp = rf_fitted.feature_importances_
        lgbm_imp = lgbm_fitted.feature_importances_ / lgbm_fitted.feature_importances_.sum()
        ensemble_imp = (rf_imp + lgbm_imp) / 2.0
        
        feat_file = plot_and_save_feature_importances(FEATURE_NAMES, ensemble_imp, PLOTS_DIR)
        print(f"      Exported Feature Importance Plot: {feat_file.name}")
    
    # 5. Export Production Models and Metadata
    print("\n[5/5] Exporting serialized production artifacts...")
    
    # Champion Voting Pipeline
    champion_pipeline = candidates["Voting Ensemble (Champion)"]
    joblib.dump(champion_pipeline, PRODUCTION_PIPELINE_PATH)
    print(f"      Saved Champion Production Pipeline: {PRODUCTION_PIPELINE_PATH.name}")
    
    # Individual models
    joblib.dump(candidates["Random Forest"], RANDOM_FOREST_PATH)
    joblib.dump(candidates["LightGBM"], LIGHTGBM_PATH)
    joblib.dump(candidates["XGBoost"], XGBOOST_PATH)
    
    # Backwards compatibility: fitted ANN and scaler
    ann_pipeline = candidates["Tuned ANN (MLP)"]
    ann_model = ann_pipeline.named_steps['mlp']
    scaler = ann_pipeline.named_steps['scaler']
    joblib.dump(ann_model, ANN_MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)
    print(f"      Saved Backwards-Compatible ANN: {ANN_MODEL_PATH.name}")
    print(f"      Saved Fitted Scaler: {SCALER_PATH.name}")
    
    # Save metrics JSON
    with open(METRICS_JSON_PATH, 'w', encoding='utf-8') as f:
        json.dump(benchmark_results, f, indent=2)
    print(f"      Saved Benchmark Metrics JSON: {METRICS_JSON_PATH.name}")
    
    print("\n" + "=" * 70)
    print(" TRAINING COMPLETE: ALL ARTIFACTS SUCCESSFULLY PRODUCED")
    print(f" Champion Test Accuracy: {benchmark_results['Voting Ensemble (Champion)']['test_metrics']['accuracy']*100:.2f}%")
    print(f" Champion Test ROC-AUC:  {benchmark_results['Voting Ensemble (Champion)']['test_metrics']['roc_auc']:.4f}")
    print(f" Champion Specificity:   {benchmark_results['Voting Ensemble (Champion)']['test_metrics']['specificity']*100:.2f}%")
    print("=" * 70)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train Heart Failure Prediction Models")
    parser.add_argument("--no-plots", action="store_true", help="Disable plotting")
    args = parser.parse_args()
    
    run_training_pipeline(export_plots=not args.no_plots)
