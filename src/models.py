"""
Model definitions, architectures, pipelines, and ensemble builders for Heart Failure Prediction.
"""

from typing import Dict, Any, Tuple
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import (
    RandomForestClassifier,
    VotingClassifier,
    GradientBoostingClassifier,
    HistGradientBoostingClassifier
)
from sklearn.neural_network import MLPClassifier
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from src.config import RANDOM_STATE

def build_random_forest(random_state: int = RANDOM_STATE) -> RandomForestClassifier:
    """
    Build tuned Random Forest classifier.
    """
    return RandomForestClassifier(
        n_estimators=180,
        max_depth=5,
        min_samples_split=4,
        min_samples_leaf=2,
        max_features='sqrt',
        bootstrap=True,
        random_state=random_state
    )

def build_lightgbm(random_state: int = RANDOM_STATE) -> LGBMClassifier:
    """
    Build tuned LightGBM classifier.
    """
    return LGBMClassifier(
        n_estimators=130,
        learning_rate=0.04,
        max_depth=3,
        num_leaves=8,
        min_child_samples=15,
        subsample=0.85,
        colsample_bytree=0.85,
        random_state=random_state,
        verbose=-1
    )

def build_xgboost(random_state: int = RANDOM_STATE) -> XGBClassifier:
    """
    Build tuned XGBoost classifier.
    """
    return XGBClassifier(
        n_estimators=110,
        learning_rate=0.04,
        max_depth=3,
        subsample=0.85,
        colsample_bytree=0.85,
        gamma=0.1,
        eval_metric='logloss',
        random_state=random_state
    )

def build_logistic_regression(random_state: int = RANDOM_STATE) -> Pipeline:
    """
    Build scaled Logistic Regression classifier.
    """
    return Pipeline([
        ('scaler', StandardScaler()),
        ('clf', LogisticRegression(
            C=0.5,
            max_iter=1000,
            random_state=random_state
        ))
    ])

def build_tuned_ann(random_state: int = RANDOM_STATE) -> Pipeline:
    """
    Build scaled Artificial Neural Network (Multi-Layer Perceptron) classifier.
    Includes early stopping and L2 weight regularization to ensure robust convergence.
    """
    return Pipeline([
        ('scaler', StandardScaler()),
        ('mlp', MLPClassifier(
            hidden_layer_sizes=(32, 16),
            activation='relu',
            solver='adam',
            alpha=0.05,
            batch_size=32,
            learning_rate_init=0.005,
            max_iter=1000,
            early_stopping=True,
            n_iter_no_change=25,
            validation_fraction=0.15,
            random_state=random_state
        ))
    ])

def build_voting_ensemble(random_state: int = RANDOM_STATE) -> VotingClassifier:
    """
    Build Champion Soft-Voting Ensemble Classifier.
    Combines gradient boosting (LightGBM, XGBoost), bagging (Random Forest),
    and linear regularized modeling (Logistic Regression).
    """
    lgbm = build_lightgbm(random_state=random_state)
    rf = build_random_forest(random_state=random_state)
    xgb = build_xgboost(random_state=random_state)
    lr = build_logistic_regression(random_state=random_state)
    
    ensemble = VotingClassifier(
        estimators=[
            ('lightgbm', lgbm),
            ('random_forest', rf),
            ('xgboost', xgb),
            ('logistic_regression', lr)
        ],
        voting='soft',
        weights=[3, 3, 2, 2]
    )
    return ensemble

def get_candidate_models(random_state: int = RANDOM_STATE) -> Dict[str, Any]:
    """
    Returns a dictionary of all initialized candidate models for benchmarking.
    """
    return {
        "Voting Ensemble (Champion)": build_voting_ensemble(random_state),
        "LightGBM": build_lightgbm(random_state),
        "Random Forest": build_random_forest(random_state),
        "XGBoost": build_xgboost(random_state),
        "Logistic Regression": build_logistic_regression(random_state),
        "Tuned ANN (MLP)": build_tuned_ann(random_state)
    }
