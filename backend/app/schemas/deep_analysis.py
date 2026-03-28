from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class DeepAnalysisRequest(BaseModel):
    product_name: str
    product_idea: str
    target_audience: Optional[str] = None
    problem: Optional[str] = None


class DeepAnalysisResponse(BaseModel):
    id: int
    product_name: str
    product_idea: str
    content: Optional[Any]
    quality_rating: Optional[float]
    generation_time_seconds: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True
