from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    name = Column(String, nullable=True)

    # Usage tracking
    prd_count = Column(Integer, default=0)
    analysis_count = Column(Integer, default=0)
    research_count = Column(Integer, default=0)
    roadmap_count = Column(Integer, default=0)

    # Subscription
    is_premium = Column(Boolean, default=False)
    stripe_customer_id = Column(String, nullable=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user_research = relationship("UserResearch", back_populates="user")
    roadmaps = relationship("Roadmap", back_populates="user")
