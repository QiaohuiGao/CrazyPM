from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float
from sqlalchemy.sql import func
from sqlalchemy.dialects.sqlite import JSON
from app.core.database import Base


class FeedbackAnalysis(Base):
    __tablename__ = "feedback_analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Input
    product_name = Column(String, nullable=False)
    feedback_data = Column(Text, nullable=False)
    feedback_source = Column(String, nullable=True)  # e.g., "user_interviews", "surveys", "reviews"

    # Generated Analysis
    analysis_content = Column(JSON, nullable=True)

    # Metadata
    feedback_count = Column(Integer, nullable=True)
    quality_rating = Column(Float, nullable=True)
    generation_time_seconds = Column(Float, nullable=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
