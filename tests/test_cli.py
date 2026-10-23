"""
Tests for predict.py command-line execution and batch modes.
"""

import sys
import subprocess
import json
import pytest
from pathlib import Path

PYTHON_EXE = sys.executable

def test_cli_flags_prediction():
    cmd = [
        PYTHON_EXE,
        "predict.py",
        "--age", "65",
        "--anaemia", "0",
        "--creatinine-phosphokinase", "146",
        "--diabetes", "0",
        "--ejection-fraction", "20",
        "--high-blood-pressure", "0",
        "--platelets", "162000",
        "--serum-creatinine", "1.3",
        "--serum-sodium", "129",
        "--sex", "1",
        "--smoking", "1",
        "--time", "7",
        "--json"
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    assert res.returncode == 0
    data = json.loads(res.stdout)
    assert data["prediction"] == 1
    assert data["risk_tier"] in ["High Risk", "Critical Risk"]

def test_cli_batch_prediction(tmp_path):
    output_csv = tmp_path / "batch_out.csv"
    cmd = [
        PYTHON_EXE,
        "predict.py",
        "--batch", "dataset/heart_failure.csv",
        "--output", str(output_csv),
        "--threshold", "0.50"
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    assert res.returncode == 0
    assert output_csv.exists()
    import pandas as pd
    df = pd.read_csv(output_csv)
    assert "mortality_probability" in df.columns
    assert len(df) == 299
