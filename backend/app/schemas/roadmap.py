"""
Pydantic schemas for Roadmap API.
"""

from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel


class RoadmapRequest(BaseModel):
    product_name: str
    product_description: str
    current_state: Optional[str] = None
    goals: Optional[str] = None
    constraints: Optional[str] = None
    timeframe: Optional[str] = "12 weeks"


class RoadmapResponse(BaseModel):
    id: int
    product_name: str
    roadmap_content: dict[str, Any]
    generation_time: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class RoadmapListItem(BaseModel):
    id: int
    product_name: str
    timeframe: str
    created_at: datetime

    class Config:
        from_attributes = True
