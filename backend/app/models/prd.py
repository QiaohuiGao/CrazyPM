from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float
from sqlalchemy.sql import func
from sqlalchemy.dialects.sqlite import JSON
from app.core.database import Base


class PRD(Base):
    __tablename__ = "prds"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Input
    product_name = Column(String, nullable=False)
    product_idea = Column(Text, nullable=False)
    target_audience = Column(Text, nullable=True)
    problem = Column(Text, nullable=True)

    # Generated PRD
    prd_content = Column(JSON, nullable=True)

    # Metadata
    quality_rating = Column(Float, nullable=True)
    generation_time_seconds = Column(Float, nullable=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
