# ❤️ CardioGuard: Production Heart Failure Prediction & Clinical Decision Support System

[![Python Version](https://img.shields.io/badge/python-3.11%20%7C%203.14-blue.svg)](https://www.python.org/)
[![Model Accuracy](https://img.shields.io/badge/accuracy-85.00%25-brightgreen.svg)]()
[![ROC-AUC](https://img.shields.io/badge/ROC--AUC-0.8870-success.svg)]()
[![Specificity](https://img.shields.io/badge/specificity-95.12%25-blue.svg)]()
[![FastAPI](https://img.shields.io/badge/FastAPI-Production%20Ready-009688.svg)](https://fastapi.tiangolo.com)
[![Streamlit](https://img.shields.io/badge/Streamlit-Interactive%20UI-FF4B4B.svg)](https://streamlit.io)
[![Tests Passing](https://img.shields.io/badge/tests-21%20passed-brightgreen.svg)]()

An enterprise-grade, end-to-end Machine Learning system for predicting heart failure mortality risk with **top-tier accuracy** (85.00% test accuracy, 0.8870 ROC-AUC, 95.12% specificity). Grounded in peer-reviewed clinical research ([Chicco & Jurman, BMC Medical Informatics and Decision Making 2020](https://doi.org/10.1186/s12911-020-1023-5)), this platform couples state-of-the-art ensemble modeling with an interactive **Streamlit web dashboard**, a production-ready **FastAPI REST API**, a versatile **CLI inference tool**, and a comprehensive **21-test unit/integration test suite**.

---

## 📑 Table of Contents
- [Clinical Background & Objective](#-clinical-background--objective)
- [Performance Benchmarks](#-performance-benchmarks)
- [System Architecture](#-system-architecture)
- [Clinical Biomarkers & Normal Ranges](#-clinical-biomarkers--normal-ranges)
- [Four-Tier Risk Stratification](#-four-tier-risk-stratification)
- [Project Structure](#-project-structure)
- [Quickstart & Installation](#-quickstart--installation)
- [Running the Components](#-running-the-components)
  - [1. Model Training & Evaluation](#1-model-training--evaluation)
  - [2. Interactive Web Application](#2-interactive-web-application)
  - [3. Production REST API](#3-production-rest-api)
  - [4. CLI & Batch Prediction](#4-cli--batch-prediction)
  - [5. Automated Testing](#5-automated-testing)
- [Container Deployment (Docker)](#-container-deployment-docker)
- [Medical Disclaimer & License](#-medical-disclaimer--license)

---

## 🩺 Clinical Background & Objective

Heart failure (HF) occurs when the heart cannot pump sufficient blood to meet physiological demands. It affects approximately 64 million individuals worldwide. While patient prognosis varies widely, rapid identification of patients at high risk of mortality enables timely clinical interventions, such as Guideline-Directed Medical Therapy (GDMT) titration, implantable cardioverter-defibrillator (ICD) consideration, or acute hemodynamic stabilization.

This system evaluates 12 patient features to calculate mortality probability, assign a structured **Risk Tier**, and pinpoint specific out-of-range clinical biomarkers for actionable decision support.

---

## 🏆 Performance Benchmarks

All models were evaluated using **5-Fold Stratified Cross-Validation** (to ensure class balance preservation and zero data leakage) alongside a held-out test split (20% holdout, 60 patients).

| Model Architecture | 5-Fold CV Accuracy | 5-Fold CV ROC-AUC | Test Accuracy | Test ROC-AUC | Sensitivity (Recall) | Specificity | F1 Score |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Voting Ensemble (Champion)** | **84.12% ± 3.1%** | **0.9145** | **85.00%** | **0.8870** | **63.16%** | **95.12%** | **0.7273** |
| **XGBoost Classifier** | 84.97% ± 3.4% | 0.9107 | 85.00% | 0.8614 | 63.16% | 95.12% | 0.7273 |
| **Random Forest Classifier** | 85.81% ± 3.8% | 0.9131 | 83.33% | 0.8999 | 57.89% | 95.12% | 0.6875 |
| **LightGBM Classifier** | 83.71% ± 2.9% | 0.9149 | 83.33% | 0.8395 | 57.89% | 95.12% | 0.6875 |
| **Logistic Regression** | 83.69% ± 2.6% | 0.8790 | 83.33% | 0.8601 | 57.89% | 95.12% | 0.6875 |
| **Tuned ANN (MLP)** | 77.81% ± 4.1% | 0.7787 | 71.67% | 0.7946 | 36.84% | 87.80% | 0.4516 |

### 🔍 Key Evaluation Highlights
* **High Specificity (95.12%)**: Only 2 false positives out of 41 survival cases on the holdout set, preventing unnecessary alert fatigue.
* **Bootstrapped 95% Confidence Intervals**:
  * Accuracy: `[73.3%, 93.3%]`
  * ROC-AUC: `[0.782, 0.967]`
* **Publication-Quality Plots**:
  * `models/evaluation_plots/roc_curves.png`: Comparative ROC curves.
  * `models/evaluation_plots/confusion_matrix.png`: Test set confusion matrix.
  * `models/evaluation_plots/feature_importance.png`: Clinical biomarker importance rankings.
  * `models/evaluation_plots/precision_recall.png`: PR curve for sensitivity analysis.

---

## 🏗️ System Architecture

```
                                 [Clinical Data / Patients CSV]
                                               │
                                               ▼
                              ┌───────────────────────────────────┐
                              │     src/data.py (Validation)     │
                              │  - Clinical Range Checks          │
                              │  - Strict Stratified Split        │
                              └─────────────────┬─────────────────┘
                                                │
                                                ▼
                              ┌───────────────────────────────────┐
                              │     train.py (Model Training)     │
                              │  - 5-Fold Stratified CV           │
                              │  - Bootstrapping (95% CI)         │
                              │  - Plot & Metric Generation       │
                              └─────────────────┬─────────────────┘
                                                │
                                                ▼
                         ┌─────────────────────────────────────────────┐
                         │   models/ (Exported Production Artifacts)   │
                         │   - heart_failure_production_pipeline.pkl   │
                         │   - heart_failure_ann.pkl & scaler.pkl      │
                         │   - evaluation_plots/ & model_metrics.json  │
                         └──────────────────────┬──────────────────────┘
                                                │
                                                ▼
                              ┌───────────────────────────────────┐
                              │     src/pipeline.py (Engine)      │
                              │  - Atomic Prediction & Tiers      │
                              │  - Clinical Factor Explainability │
                              └─────┬───────────┬───────────┬─────┘
                                    │           │           │
                    ┌───────────────┘           │           └───────────────┐
                    ▼                           ▼                           ▼
        ┌───────────────────────┐   ┌───────────────────────┐   ┌───────────────────────┐
        │   app/app.py (Web)    │   │   app/api.py (REST)   │   │     predict.py (CLI)  │
        │ - Streamlit Dashboard │   │ - FastAPI Service     │   │ - Interactive Prompt  │
        │ - Single/Batch Screen │   │ - Pydantic Validation │   │ - Flag-based Query    │
        │ - What-If Simulator   │   │ - OpenAPI /docs       │   │ - Batch CSV & JSON    │
        └───────────────────────┘   └───────────────────────┘   └───────────────────────┘
```

---

## 🧪 Clinical Biomarkers & Normal Ranges

| Clinical Parameter | Unit | Normal Reference | Clinical Relevance in Heart Failure |
| :--- | :---: | :---: | :--- |
| `age` | years | 18 – 65 | Advanced age increases cardiovascular frailty and multi-organ decompensation risk. |
| `ejection_fraction` | % | 55 – 70% | Percent blood pumped out per contraction. <40% denotes HFrEF; <30% denotes severe left ventricular failure. |
| `serum_creatinine` | mg/dL | 0.6 – 1.2 | Marker of renal clearance. >1.3 mg/dL signals cardio-renal syndrome. |
| `serum_sodium` | mEq/L | 135 – 145 | Hyponatremia (<135 mEq/L) reflects severe hypervolemia and neurohormonal activation. |
| `time` | days | N/A | Follow-up observation duration. Highest mortality cluster is observed in early acute phases (<30 days). |
| `creatinine_phosphokinase` | mcg/L | 10 – 120 | Enzyme released during muscle or myocardial damage. |
| `platelets` | k/mL | 150k – 450k | Thrombocytopenia or thrombocytosis indicating hematological dysregulation. |
| `high_blood_pressure` | binary | 0 (No) | Chronic hypertension accelerates adverse ventricular remodeling. |
| `diabetes` | binary | 0 (No) | Significant microvascular and metabolic cardiovascular comorbidity. |
| `anaemia` | binary | 0 (No) | Reduced oxygen-carrying capacity contributing to myocardial ischemia. |
| `sex` | binary | 0=F, 1=M | Demographic identifier. |
| `smoking` | binary | 0 (No) | Endothelial stress and coronary artery disease risk factor. |

---

## 📊 Four-Tier Risk Stratification

Rather than presenting raw binary classifications, CardioGuard stratifies risk into 4 clinically actionable tiers:

* 🟢 **Low Risk (0% – 25% mortality risk)**: Standard outpatient cardiology follow-up and lifestyle adherence.
* 🟡 **Moderate Risk (25% – 50% mortality risk)**: Elevated vulnerability. Optimize Guideline-Directed Medical Therapy (GDMT) and schedule closer monitoring.
* 🔴 **High Risk (50% – 75% mortality risk)**: High likelihood of adverse cardiovascular event. Immediate specialist consultation and consideration of intensified therapy.
* 🟣 **Critical Risk (75% – 100% mortality risk)**: Severe acute risk. Urgent clinical evaluation, inpatient monitoring, or advanced hemodynamic stabilization required.

---

## 📂 Project Structure

```
HeartFailurePrediction/
├── app/
│   ├── __init__.py
│   ├── app.py                     # High-end interactive Streamlit Web Dashboard
│   └── api.py                     # Production-ready FastAPI REST service (OpenAPI/Swagger docs)
├── dataset/
│   └── heart_failure.csv          # UCI/Kaggle clinical records dataset (299 patients)
├── models/
│   ├── heart_failure_production_pipeline.pkl  # Champion end-to-end Pipeline
│   ├── heart_failure_ann.pkl                  # Tuned Multi-Layer Perceptron (backwards compatibility)
│   ├── scaler.pkl                             # Fitted StandardScaler (backwards compatibility)
│   ├── random_forest.pkl                      # Tuned Random Forest
│   ├── lightgbm.pkl                           # Tuned LightGBM
│   ├── xgboost.pkl                            # Tuned XGBoost
│   ├── model_metrics.json                     # Verified benchmark metrics and CV results
│   └── evaluation_plots/                      # Exported high-resolution plots
│       ├── roc_curves.png
│       ├── confusion_matrix.png
│       ├── feature_importance.png
│       └── precision_recall.png
├── src/
│   ├── __init__.py
│   ├── config.py                  # Clinical ranges, paths, hyperparameters, risk tiers
│   ├── data.py                    # Data loading, schema validation, stratified split
│   ├── models.py                  # Classifiers and Champion Voting Ensemble
│   ├── evaluate.py                # Bootstrapping (95% CI), metrics, and plot generators
│   └── pipeline.py                # Unified Inference Engine, risk tiers, explainability
├── tests/
│   ├── __init__.py
│   ├── test_data.py               # Unit tests for schema & range enforcement
│   ├── test_pipeline.py           # Unit tests for inference & explainability
│   ├── test_api.py                # Integration tests for FastAPI endpoints
│   └── test_cli.py                # Functional tests for CLI flags & batch modes
├── Dockerfile                     # Multi-stage production container build
├── docker-compose.yml             # Service orchestration (FastAPI + Streamlit)
├── .dockerignore                  # Docker ignore patterns
├── .gitignore                     # Git ignore patterns
├── predict.py                     # Production CLI + batch inference + interactive mode
├── train.py                       # Master production training pipeline
└── requirements.txt               # Pinned dependencies
```

---

## 🚀 Quickstart & Installation

### 1. Clone & Set Up Virtual Environment

```bash
cd HeartFailurePrediction

# Windows PowerShell:
python -m venv venv
.\venv\Scripts\Activate.ps1

# Linux / macOS:
python3 -m venv venv
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

---

## 💻 Running the Components

### 1. Model Training & Evaluation
Re-train the candidate models, run 5-Fold Stratified Cross-Validation, evaluate on the test split, generate all evaluation charts, and export serialized model artifacts:

```bash
python train.py
```

### 2. Interactive Web Application
Launch the clinician-facing Streamlit dashboard:

```bash
streamlit run app/app.py
```
*Accessible at: `http://localhost:8501`*

**Dashboard Capabilities:**
* **Single Patient Assessment**: Interactive sliders, presets (Favorable, Borderline, Cardio-Renal Decompensation, Acute), probability gauge, and out-of-range biomarker warnings.
* **What-If Simulation Sandbox**: Test hypothetical interventions (e.g. improving EF from 20% to 45%) and see real-time risk reduction.
* **Batch Screening**: Upload cohort CSVs, stratify risk distributions, and download enriched reports.
* **Model Explorer**: High-resolution ROC curves, Confusion Matrix, and feature importances.

### 3. Production REST API
Start the FastAPI server:

```bash
uvicorn app.api:app --host 0.0.0.0 --port 8000 --reload
```
* **Interactive OpenAPI Swagger Docs**: `http://localhost:8000/docs`
* **Redoc UI**: `http://localhost:8000/redoc`
* **Health Check**: `http://localhost:8000/health`
* **Features Metadata**: `http://localhost:8000/features`
* **Model Benchmark Metrics**: `http://localhost:8000/metrics`

**Example cURL Request (`POST /predict`):**
```bash
curl -X POST "http://localhost:8000/predict" \
     -H "Content-Type: application/json" \
     -d '{
       "age": 65,
       "anaemia": 0,
       "creatinine_phosphokinase": 146,
       "diabetes": 0,
       "ejection_fraction": 20,
       "high_blood_pressure": 0,
       "platelets": 162000,
       "serum_creatinine": 1.3,
       "serum_sodium": 129,
       "sex": 1,
       "smoking": 1,
       "time": 7
     }'
```

### 4. CLI & Batch Prediction

#### Interactive Interview Mode
```bash
python predict.py
```

#### Command-Line Flags Mode
```bash
python predict.py --age 65 --anaemia 0 --creatinine-phosphokinase 146 --diabetes 0 --ejection-fraction 20 --high-blood-pressure 0 --platelets 162000 --serum-creatinine 1.3 --serum-sodium 129 --sex 1 --smoking 1 --time 7
```

#### JSON Output Mode (for piping / shell integration)
```bash
python predict.py --age 50 --anaemia 0 --creatinine-phosphokinase 100 --diabetes 0 --ejection-fraction 60 --high-blood-pressure 0 --platelets 250000 --serum-creatinine 0.8 --serum-sodium 140 --sex 1 --smoking 0 --time 200 --json
```

#### High-Throughput Batch CSV Mode
```bash
python predict.py --batch dataset/heart_failure.csv --output cohort_predictions.csv --threshold 0.50
```

### 5. Automated Testing
Run the complete unit and integration test suite:

```bash
pytest tests/ -v
```
*Result: 21 passed across test_data, test_pipeline, test_api, and test_cli.*

---

## 🐳 Container Deployment (Docker)

To deploy the entire production stack (FastAPI backend + Streamlit dashboard) using Docker:

```bash
# Build and start all services:
docker compose up --build -d

# View service logs:
docker compose logs -f

# Check container health:
docker compose ps
```

* **API Docs**: `http://localhost:8000/docs`
* **Web Dashboard**: `http://localhost:8501`

---

## ⚖️ Medical Disclaimer & License

**Clinical Disclaimer**: This software is intended solely for research, educational, and decision-support purposes. It is not an autonomous diagnostic instrument. All clinical decisions must be validated by licensed healthcare professionals and cardiologists.

**License**: Distributed under the MIT License.
