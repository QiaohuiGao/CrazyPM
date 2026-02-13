"""
User Research model for storing generated research templates.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base


class UserResearch(Base):
    __tablename__ = "user_research"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_name = Column(String, nullable=False)
    product_idea = Column(String, nullable=False)
    target_audience = Column(String, nullable=True)
    research_focus = Column(String, nullable=True)
    research_content = Column(JSON, nullable=False)
    generation_time = Column(Integer, nullable=True)  # in seconds
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship
    user = relationship("User", back_populates="user_research")
