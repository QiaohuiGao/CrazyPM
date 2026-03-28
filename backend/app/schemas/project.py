from pydantic import BaseModel
from typing import Optional, Any, List
from datetime import datetime


class ProjectCreateRequest(BaseModel):
    name: str
    idea: str
    description: Optional[str] = None


class StepUpdateRequest(BaseModel):
    user_content: str


class ProjectStepResponse(BaseModel):
    id: int
    step_type: str
    step_order: int
    ai_output: Optional[Any] = None
    user_content: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ProjectResponse(BaseModel):
    id: int
    name: str
    idea: str
    description: Optional[str] = None
    status: str
    steps: List[ProjectStepResponse] = []
    created_at: datetime

    class Config:
        from_attributes = True


class ProjectListItem(BaseModel):
    id: int
    name: str
    idea: str
    status: str
    steps_done: int = 0
    created_at: datetime

    class Config:
        from_attributes = True
