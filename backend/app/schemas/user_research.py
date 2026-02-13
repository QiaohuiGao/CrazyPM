"""
Pydantic schemas for User Research API.
"""

from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel


class UserResearchRequest(BaseModel):
    product_name: str
    product_idea: str
    target_audience: Optional[str] = None
    research_focus: Optional[str] = None


class UserResearchResponse(BaseModel):
    id: int
    product_name: str
    research_content: dict[str, Any]
    generation_time: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class UserResearchListItem(BaseModel):
    id: int
    product_name: str
    created_at: datetime

    class Config:
        from_attributes = True
