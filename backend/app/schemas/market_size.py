from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class MarketSizeRequest(BaseModel):
    product_name: str
    product_idea: str
    target_market: str
    geography: Optional[str] = None


class MarketSizeResponse(BaseModel):
    id: int
    product_name: str
    product_idea: str
    target_market: str
    content: Optional[Any]
    quality_rating: Optional[float]
    generation_time_seconds: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True
