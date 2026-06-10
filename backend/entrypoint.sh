#!/bin/bash
set -e

echo "Running database migrations..."
cd /app
alembic upgrade head

echo "Seeding database with sample data..."
python -m scripts.seed

echo "Starting FastAPI application..."
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
