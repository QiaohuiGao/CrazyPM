from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class GTMPlanRequest(BaseModel):
    product_name: str
    product_description: str
    target_audience: str
    launch_phase: Optional[str] = "initial launch"
    constraints: Optional[str] = None


class GTMPlanResponse(BaseModel):
    id: int
    product_name: str
    product_description: str
    target_audience: str
    content: Optional[Any]
    quality_rating: Optional[float]
    generation_time_seconds: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True
