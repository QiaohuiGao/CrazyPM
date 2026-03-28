from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class SprintPlanRequest(BaseModel):
    product_name: str
    features_to_build: str
    team_size: Optional[int] = None
    sprint_duration: Optional[str] = "2 weeks"
    context: Optional[str] = None


class SprintPlanResponse(BaseModel):
    id: int
    product_name: str
    features_to_build: str
    content: Optional[Any]
    quality_rating: Optional[float]
    generation_time_seconds: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True
