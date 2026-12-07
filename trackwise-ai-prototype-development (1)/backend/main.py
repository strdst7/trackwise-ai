from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import redis

from ai.risk_engine import TrackWiseRiskEngine
from ai.recommendation_engine import generate_recommendations
from backend.database import Base, REDIS_URL, engine, get_db
from backend.models import Asset, Inventory, Recommendation, RiskAssessment, Task
from backend.schemas import (
    AssetOut,
    InventoryOut,
    PredictRequest,
    RecommendationOut,
    RiskOut,
    TaskCreate,
    TaskOut,
    TaskUpdate,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TrackWise AI Backend API",
    description="Real-Time Hospital Goods & Inventory Tracking + XGBoost Shortage Prediction (AINXT 2026)",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

risk_engine = TrackWiseRiskEngine()

try:
    redis_client = redis.Redis.from_url(REDIS_URL, decode_responses=True)
except Exception:
    redis_client = None


@app.get("/health")
def health_check():
    return {"ok": True, "service": "trackwise-ai-fastapi"}


@app.get("/assets", response_model=list[AssetOut])
def list_assets(db: Session = Depends(get_db)):
    return db.query(Asset).order_by(Asset.code.asc()).all()


@app.get("/inventory", response_model=list[InventoryOut])
def list_inventory(db: Session = Depends(get_db)):
    return db.query(Inventory).order_by(Inventory.sku.asc()).all()


@app.get("/recommendations", response_model=list[RecommendationOut])
def list_recommendations(db: Session = Depends(get_db)):
    return db.query(Recommendation).order_by(Recommendation.id.asc()).all()


@app.get("/risks", response_model=list[RiskOut])
def list_risks(db: Session = Depends(get_db)):
    return db.query(RiskAssessment).order_by(RiskAssessment.id.asc()).all()


@app.get("/tasks", response_model=list[TaskOut])
def list_tasks(db: Session = Depends(get_db)):
    return db.query(Task).order_by(Task.id.desc()).all()


@app.post("/tasks", response_model=TaskOut, status_code=201)
def create_task(payload: TaskCreate, db: Session = Depends(get_db)):
    initial_status = (
        "Assigned" if payload.assigned_to != "Unassigned" else "Created"
    )
    task = Task(
        title=payload.title,
        status=initial_status,
        assigned_to=payload.assigned_to,
        priority=payload.priority,
        source_location=payload.source_location,
        target_location=payload.target_location,
        asset_type=payload.asset_type,
        quantity=payload.quantity,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    if redis_client:
        try:
            redis_client.publish("trackwise:5g:tasks", f"created:{task.id}")
        except Exception:
            pass
    return task


@app.patch("/tasks/{task_id}", response_model=TaskOut)
def update_task(task_id: int, payload: TaskUpdate, db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    if payload.status:
        task.status = payload.status
    if payload.assigned_to:
        task.assigned_to = payload.assigned_to

    if payload.status == "Completed":
        donor_units = (
            db.query(Asset)
            .filter(
                Asset.location == task.source_location,
                Asset.type == task.asset_type,
            )
            .limit(task.quantity)
            .all()
        )
        for u in donor_units:
            u.location = task.target_location
            u.status = "Available"

    db.commit()
    db.refresh(task)
    return task


@app.post("/predict")
def predict_shortage(payload: PredictRequest):
    pred = risk_engine.predict_zone(
        location=payload.location,
        asset_type=payload.asset_type,
        available_count=payload.available_count,
        in_use_count=payload.in_use_count,
        baseline_demand=payload.baseline_demand,
        admission_surge_multiplier=payload.admission_surge_multiplier,
        ppe_hours_of_supply=payload.ppe_hours_of_supply,
        surge_active=payload.surge_active,
    )
    recs = generate_recommendations(
        [pred],
        {"Ward A": 6, "Ward B": payload.available_count, "Ward C": 11, "Emergency Department": 5},
    )
    return {
        "location": pred.location,
        "asset_type": pred.asset_type,
        "available_count": pred.available_count,
        "expected_demand": pred.expected_demand,
        "predicted_shortage": pred.predicted_shortage,
        "risk_score": pred.risk_score,
        "confidence": pred.confidence,
        "prediction": pred.prediction,
        "recommendations": recs,
    }
