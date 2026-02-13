from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


class FeedbackAnalysisRequest(BaseModel):
    product_name: str
    feedback_data: str
    feedback_source: Optional[str] = None  # "user_interviews", "surveys", "reviews", etc.


class ActionItem(BaseModel):
    action: str
    priority: str
    reasoning: str
    confidence: float


class Theme(BaseModel):
    theme: str
    frequency: str
    sentiment: str
    example_quotes: List[str]


class AnalysisContent(BaseModel):
    summary: str
    key_themes: List[Theme]
    sentiment_overview: dict
    action_items: List[ActionItem]
    opportunities: List[str]
    risks: List[str]
    recommendations: List[str]


class FeedbackAnalysisResponse(BaseModel):
    id: int
    product_name: str
    feedback_source: Optional[str]
    analysis_content: Optional[Any]
    feedback_count: Optional[int]
    quality_rating: Optional[float]
    generation_time_seconds: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True
