"""
Comprehensive evaluation module for Heart Failure Prediction models.
Calculates clinical metrics, bootstrapped 95% confidence intervals, ROC/PR curves,
calibration curves, confusion matrices, and plots.
"""

import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg') # Headless backend for clean server-side rendering
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path
from typing import Dict, Any, List, Tuple
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    roc_auc_score,
    average_precision_score,
    f1_score,
    precision_score,
    recall_score,
    confusion_matrix,
    classification_report,
    roc_curve,
    precision_recall_curve,
    brier_score_loss
)
from sklearn.calibration import calibration_curve
from src.config import PLOTS_DIR

def evaluate_predictions(
    y_true: np.ndarray,
    y_pred: np.ndarray,
    y_prob: np.ndarray
) -> Dict[str, Any]:
    """
    Computes a comprehensive dictionary of clinical classification metrics.
    """
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
    
    sensitivity = tp / (tp + fn) if (tp + fn) > 0 else 0.0 # Recall of death event
    specificity = tn / (tn + fp) if (tn + fp) > 0 else 0.0 # Recall of survival
    ppv = tp / (tp + fp) if (tp + fp) > 0 else 0.0 # Precision
    npv = tn / (tn + fn) if (tn + fn) > 0 else 0.0
    
    acc = accuracy_score(y_true, y_pred)
    bal_acc = balanced_accuracy_score(y_true, y_pred)
    auc = roc_auc_score(y_true, y_prob)
    pr_auc = average_precision_score(y_true, y_prob)
    f1 = f1_score(y_true, y_pred)
    brier = brier_score_loss(y_true, y_prob)
    
    return {
        "accuracy": float(acc),
        "balanced_accuracy": float(bal_acc),
        "roc_auc": float(auc),
        "pr_auc": float(pr_auc),
        "f1_score": float(f1),
        "sensitivity": float(sensitivity),
        "specificity": float(specificity),
        "positive_predictive_value": float(ppv),
        "negative_predictive_value": float(npv),
        "brier_score": float(brier),
        "confusion_matrix": {
            "true_negatives": int(tn),
            "false_positives": int(fp),
            "false_negatives": int(fn),
            "true_positives": int(tp)
        }
    }

def bootstrap_confidence_intervals(
    y_true: np.ndarray,
    y_pred: np.ndarray,
    y_prob: np.ndarray,
    n_bootstraps: int = 1000,
    random_state: int = 42
) -> Dict[str, Tuple[float, float]]:
    """
    Calculate 95% confidence intervals via non-parametric bootstrapping
    as recommended by ML best practices.
    """
    rng = np.random.RandomState(random_state)
    boot_acc = []
    boot_auc = []
    boot_f1 = []
    boot_rec = []
    
    n_samples = len(y_true)
    y_true_arr = np.array(y_true)
    y_pred_arr = np.array(y_pred)
    y_prob_arr = np.array(y_prob)
    
    for _ in range(n_bootstraps):
        idx = rng.randint(0, n_samples, n_samples)
        if len(np.unique(y_true_arr[idx])) < 2:
            continue
        boot_acc.append(accuracy_score(y_true_arr[idx], y_pred_arr[idx]))
        boot_auc.append(roc_auc_score(y_true_arr[idx], y_prob_arr[idx]))
        boot_f1.append(f1_score(y_true_arr[idx], y_pred_arr[idx]))
        boot_rec.append(recall_score(y_true_arr[idx], y_pred_arr[idx]))
    
    return {
        "accuracy_ci_95": (float(np.percentile(boot_acc, 2.5)), float(np.percentile(boot_acc, 97.5))),
        "roc_auc_ci_95": (float(np.percentile(boot_auc, 2.5)), float(np.percentile(boot_auc, 97.5))),
        "f1_ci_95": (float(np.percentile(boot_f1, 2.5)), float(np.percentile(boot_f1, 97.5))),
        "recall_ci_95": (float(np.percentile(boot_rec, 2.5)), float(np.percentile(boot_rec, 97.5)))
    }

def plot_and_save_roc_curves(
    model_predictions: Dict[str, Tuple[np.ndarray, np.ndarray]],
    y_test: np.ndarray,
    output_dir: Path = PLOTS_DIR
) -> Path:
    """
    Plot comparative ROC curves for all models.
    """
    output_dir.mkdir(parents=True, exist_ok=True)
    plt.figure(figsize=(8, 6), dpi=300)
    plt.style.use('seaborn-v0_8-whitegrid' if 'seaborn-v0_8-whitegrid' in plt.style.available else 'default')
    
    colors = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#6B7280']
    
    for idx, (name, (preds, probs)) in enumerate(model_predictions.items()):
        fpr, tpr, _ = roc_curve(y_test, probs)
        auc = roc_auc_score(y_test, probs)
        color = colors[idx % len(colors)]
        lw = 2.5 if "Champion" in name or "Voting" in name else 1.5
        plt.plot(fpr, tpr, color=color, lw=lw, label=f"{name} (AUC = {auc:.3f})")
    
    plt.plot([0, 1], [0, 1], color='#94A3B8', linestyle='--', lw=1.5, label='Random Chance')
    plt.xlim([0.0, 1.0])
    plt.ylim([0.0, 1.05])
    plt.xlabel('False Positive Rate (1 - Specificity)', fontsize=12, fontweight='bold')
    plt.ylabel('True Positive Rate (Sensitivity / Recall)', fontsize=12, fontweight='bold')
    plt.title('Receiver Operating Characteristic (ROC) Comparison', fontsize=14, fontweight='bold', pad=15)
    plt.legend(loc="lower right", frameon=True, fontsize=10)
    plt.tight_layout()
    
    filepath = output_dir / "roc_curves.png"
    plt.savefig(filepath)
    plt.close()
    return filepath

def plot_and_save_confusion_matrix(
    y_test: np.ndarray,
    y_pred: np.ndarray,
    model_name: str = "Voting Ensemble",
    output_dir: Path = PLOTS_DIR
) -> Path:
    """
    Plot annotated confusion matrix with clinical interpretation.
    """
    output_dir.mkdir(parents=True, exist_ok=True)
    cm = confusion_matrix(y_test, y_pred)
    
    plt.figure(figsize=(6, 5), dpi=300)
    sns.heatmap(
        cm,
        annot=True,
        fmt='d',
        cmap='Blues',
        cbar=False,
        xticklabels=['Survived (0)', 'Deceased (1)'],
        yticklabels=['Survived (0)', 'Deceased (1)'],
        annot_kws={"size": 14, "weight": "bold"}
    )
    plt.xlabel('Predicted Clinical Outcome', fontsize=12, fontweight='bold', labelpad=10)
    plt.ylabel('Actual Clinical Outcome', fontsize=12, fontweight='bold', labelpad=10)
    plt.title(f'Confusion Matrix: {model_name}', fontsize=13, fontweight='bold', pad=15)
    plt.tight_layout()
    
    filepath = output_dir / "confusion_matrix.png"
    plt.savefig(filepath)
    plt.close()
    return filepath

def plot_and_save_feature_importances(
    feature_names: List[str],
    importances: np.ndarray,
    output_dir: Path = PLOTS_DIR
) -> Path:
    """
    Plot ranked clinical feature importances.
    """
    output_dir.mkdir(parents=True, exist_ok=True)
    df_imp = pd.DataFrame({
        'Feature': feature_names,
        'Importance': importances
    }).sort_values('Importance', ascending=True)
    
    plt.figure(figsize=(9, 6), dpi=300)
    bars = plt.barh(df_imp['Feature'], df_imp['Importance'], color='#3B82F6', edgecolor='#1D4ED8')
    plt.xlabel('Relative Feature Importance (MDI / Gain)', fontsize=12, fontweight='bold')
    plt.ylabel('Clinical Parameter', fontsize=12, fontweight='bold')
    plt.title('Clinical Feature Importance for Heart Failure Mortality', fontsize=14, fontweight='bold', pad=15)
    
    # Label bars with values
    for bar in bars:
        width = bar.get_width()
        plt.text(width + 0.005, bar.get_y() + bar.get_height()/2, f'{width:.3f}',
                 ha='left', va='center', fontsize=9, color='#1E293B')
                 
    plt.tight_layout()
    filepath = output_dir / "feature_importance.png"
    plt.savefig(filepath)
    plt.close()
    return filepath

def plot_and_save_precision_recall(
    y_test: np.ndarray,
    y_prob: np.ndarray,
    output_dir: Path = PLOTS_DIR
) -> Path:
    """
    Plot Precision-Recall curve with average precision score.
    """
    output_dir.mkdir(parents=True, exist_ok=True)
    precision, recall, _ = precision_recall_curve(y_test, y_prob)
    pr_auc = average_precision_score(y_test, y_prob)
    
    plt.figure(figsize=(7, 5), dpi=300)
    plt.plot(recall, precision, color='#10B981', lw=2.5, label=f'Ensemble PR Curve (AP = {pr_auc:.3f})')
    no_skill = sum(y_test) / len(y_test)
    plt.plot([0, 1], [no_skill, no_skill], linestyle='--', color='#94A3B8', label=f'Prevalence Baseline ({no_skill:.2f})')
    plt.xlabel('Recall (Sensitivity)', fontsize=12, fontweight='bold')
    plt.ylabel('Precision (PPV)', fontsize=12, fontweight='bold')
    plt.title('Precision-Recall Curve (Clinical Sensitivity Analysis)', fontsize=13, fontweight='bold', pad=15)
    plt.legend(loc="lower left", fontsize=10)
    plt.tight_layout()
    
    filepath = output_dir / "precision_recall.png"
    plt.savefig(filepath)
    plt.close()
    return filepath
