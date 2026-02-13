"""
Roadmap model for storing generated product roadmaps.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base


class Roadmap(Base):
    __tablename__ = "roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_name = Column(String, nullable=False)
    product_description = Column(String, nullable=False)
    current_state = Column(String, nullable=True)
    goals = Column(String, nullable=True)
    constraints = Column(String, nullable=True)
    timeframe = Column(String, default="12 weeks")
    roadmap_content = Column(JSON, nullable=False)
    generation_time = Column(Integer, nullable=True)  # in seconds
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship
    user = relationship("User", back_populates="roadmaps")
