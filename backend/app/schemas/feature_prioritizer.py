from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class FeaturePrioritizerRequest(BaseModel):
    product_name: str
    features: str
    context: Optional[str] = None
    goals: Optional[str] = None


class FeaturePrioritizerResponse(BaseModel):
    id: int
    product_name: str
    features: str
    content: Optional[Any]
    quality_rating: Optional[float]
    generation_time_seconds: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True
