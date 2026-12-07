from sqlalchemy import Boolean, Column, DateTime, Float, Integer, String, Text, func
from backend.database import Base


class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(64), unique=True, nullable=False)
    type = Column(String(80), nullable=False)
    location = Column(String(80), nullable=False)
    status = Column(String(40), nullable=False, default="Available")
    rfid_tag = Column(String(64), nullable=False, default="5G-RFID-0001")
    battery_pct = Column(Integer, nullable=False, default=96)
    last_scan_source = Column(String(48), nullable=False, default="RFID Gate")
    updated_at = Column(DateTime, server_default=func.now(), nullable=False)


class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)
    sku = Column(String(64), unique=True, nullable=False)
    name = Column(String(120), nullable=False)
    category = Column(String(64), nullable=False, default="PPE")
    quantity = Column(Integer, nullable=False)
    par_level = Column(Integer, nullable=False, default=100)
    hourly_burn_rate = Column(Float, nullable=False, default=4.5)
    location = Column(String(80), nullable=False)
    updated_at = Column(DateTime, server_default=func.now(), nullable=False)


class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    confidence = Column(Integer, nullable=False)
    priority = Column(String(32), nullable=False, default="HIGH")
    source_location = Column(String(80), nullable=False, default="Ward C")
    target_location = Column(String(80), nullable=False, default="Ward B")
    asset_type = Column(String(80), nullable=False, default="Wheelchair")
    quantity = Column(Integer, nullable=False, default=4)
    status = Column(String(32), nullable=False, default="Active")
    created_at = Column(DateTime, server_default=func.now(), nullable=False)


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    status = Column(String(32), nullable=False, default="Created")
    assigned_to = Column(String(120), nullable=False, default="Unassigned")
    priority = Column(String(32), nullable=False, default="HIGH")
    source_location = Column(String(80), nullable=False, default="Ward C")
    target_location = Column(String(80), nullable=False, default="Ward B")
    asset_type = Column(String(80), nullable=False, default="Wheelchair")
    quantity = Column(Integer, nullable=False, default=4)
    recommendation_id = Column(Integer, nullable=True)
    verification_method = Column(
        String(64), nullable=False, default="Ultra5G RFID Gate"
    )
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    updated_at = Column(DateTime, server_default=func.now(), nullable=False)


class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id = Column(Integer, primary_key=True, index=True)
    location = Column(String(80), unique=True, nullable=False)
    asset_type = Column(String(80), nullable=False, default="Wheelchair")
    available_count = Column(Integer, nullable=False, default=8)
    expected_demand = Column(Integer, nullable=False, default=7)
    predicted_shortage = Column(Integer, nullable=False, default=0)
    score = Column(Integer, nullable=False)
    confidence = Column(Integer, nullable=False, default=94)
    prediction = Column(Text, nullable=False)
    surge_active = Column(Boolean, nullable=False, default=False)
    mitigated = Column(Boolean, nullable=False, default=False)
    updated_at = Column(DateTime, server_default=func.now(), nullable=False)
