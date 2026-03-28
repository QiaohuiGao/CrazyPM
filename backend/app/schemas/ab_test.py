from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class ABTestRequest(BaseModel):
    product_name: str
    hypothesis: str
    metric_to_move: str
    context: Optional[str] = None


class ABTestResponse(BaseModel):
    id: int
    product_name: str
    hypothesis: str
    metric_to_move: str
    content: Optional[Any]
    quality_rating: Optional[float]
    generation_time_seconds: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True
