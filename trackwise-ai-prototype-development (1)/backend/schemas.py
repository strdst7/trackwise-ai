from typing import Optional
from pydantic import BaseModel, ConfigDict


class AssetOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    type: str
    location: str
    status: str


class InventoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    sku: str
    name: str
    quantity: int
    par_level: int
    location: str


class RecommendationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    confidence: int
    priority: str
    source_location: str
    target_location: str
    asset_type: str
    quantity: int


class TaskCreate(BaseModel):
    title: str
    assigned_to: str = "Unassigned"
    priority: str = "CRITICAL"
    source_location: str = "Ward C"
    target_location: str = "Ward B"
    asset_type: str = "Wheelchair"
    quantity: int = 4


class TaskUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[str] = None


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    status: str
    assigned_to: str


class RiskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    location: str
    score: int
    prediction: str
    available_count: int
    expected_demand: int


class PredictRequest(BaseModel):
    location: str = "Ward B"
    asset_type: str = "Wheelchair"
    available_count: int = 8
    in_use_count: int = 3
    baseline_demand: int = 7
    admission_surge_multiplier: float = 2.15
    ppe_hours_of_supply: float = 16.0
    surge_active: bool = True
