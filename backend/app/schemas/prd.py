from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


class PRDRequest(BaseModel):
    product_name: str
    product_idea: str
    target_audience: Optional[str] = None
    problem: Optional[str] = None


class UserPersona(BaseModel):
    name: str
    description: str
    struggling_moment: str
    jobs_to_be_done: List[str]
    pain_points: List[str]


class Feature(BaseModel):
    name: str
    description: str
    priority: str
    user_story: str
    appetite: str


class PRDContent(BaseModel):
    product_name: str
    product_vision: str
    why_now: str
    product_goals: List[str]
    user_personas: List[UserPersona]
    features: List[Feature]
    non_functional_requirements: dict
    constraints: List[str]
    out_of_scope: List[str]
    success_criteria: List[str]
    strategic_narrative: str


class PRDResponse(BaseModel):
    id: int
    product_name: str
    product_idea: str
    prd_content: Optional[Any]
    quality_rating: Optional[float]
    generation_time_seconds: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True
