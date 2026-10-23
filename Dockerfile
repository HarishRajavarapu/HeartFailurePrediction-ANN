# Production Multi-Stage Container for Heart Failure Prediction System
FROM python:3.11-slim as base

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code and model artifacts
COPY src/ ./src/
COPY app/ ./app/
COPY dataset/ ./dataset/
COPY models/ ./models/
COPY predict.py .
COPY train.py .

# Healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

EXPOSE 8000 8501

# Default command: launch FastAPI production service
CMD ["uvicorn", "app.api:app", "--host", "0.0.0.0", "--port", "8000"]
