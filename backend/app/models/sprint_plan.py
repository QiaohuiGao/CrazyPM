from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float
from sqlalchemy.sql import func
from sqlalchemy.dialects.sqlite import JSON
from app.core.database import Base


class SprintPlan(Base):
    __tablename__ = "sprint_plans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    product_name = Column(String, nullable=False)
    features_to_build = Column(Text, nullable=False)
    team_size = Column(Integer, nullable=True)
    sprint_duration = Column(String, nullable=True)
    context = Column(Text, nullable=True)

    content = Column(JSON, nullable=True)

    quality_rating = Column(Float, nullable=True)
    generation_time_seconds = Column(Float, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
