from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.types import JSON
from sqlalchemy.orm import relationship
from app.core.database import Base


STEP_TYPES = [
    {"type": "vision_positioning",     "label": "Vision & Positioning",    "order": 1},  # Why
    {"type": "north_star_okrs",        "label": "North Star & OKRs",       "order": 2},  # Why
    {"type": "research_plan",          "label": "User Research",           "order": 3},  # Who
    {"type": "user_personas",          "label": "User Personas",           "order": 4},  # Who
    {"type": "roadmap",                "label": "Product Roadmap",         "order": 5},  # What
    {"type": "feature_prioritization", "label": "Feature Prioritization",  "order": 6},  # What
    {"type": "prd",                    "label": "Product Requirements",    "order": 7},  # How
    {"type": "gtm_plan",               "label": "Go-to-Market Plan",       "order": 8},  # Impact
]

VALID_STEP_TYPES = {s["type"] for s in STEP_TYPES}
STEP_TYPE_ORDER = {s["type"]: s["order"] for s in STEP_TYPES}
STEP_ORDER_TYPE = {s["order"]: s["type"] for s in STEP_TYPES}


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    name = Column(String, nullable=False)
    idea = Column(Text, nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String, default="active")  # active / completed / archived

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    steps = relationship(
        "ProjectStep",
        back_populates="project",
        order_by="ProjectStep.step_order",
        cascade="all, delete-orphan",
    )


class ProjectStep(Base):
    __tablename__ = "project_steps"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)

    step_type = Column(String, nullable=False)   # vision_positioning / user_personas / ...
    step_order = Column(Integer, nullable=False)  # 1-8

    ai_output = Column(JSON, nullable=True)       # structured AI response
    user_content = Column(Text, nullable=True)    # user-edited free-form text

    status = Column(String, default="pending")    # pending / generating / done / edited

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    project = relationship("Project", back_populates="steps")
