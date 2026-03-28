from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.sprint_plan import SprintPlan
from app.schemas.sprint_plan import SprintPlanRequest, SprintPlanResponse
from app.api.deps import get_current_user, get_region
from app.ai.sprint_planner import plan_sprint

router = APIRouter()


@router.post("/generate", response_model=SprintPlanResponse)
async def create_sprint_plan(
    request: SprintPlanRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    region: str = Depends(get_region),
):
    try:
        content, generation_time = plan_sprint(
            product_name=request.product_name,
            features_to_build=request.features_to_build,
            team_size=request.team_size,
            sprint_duration=request.sprint_duration or "2 weeks",
            context=request.context,
            region=region,
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

    record = SprintPlan(
        user_id=current_user.id,
        product_name=request.product_name,
        features_to_build=request.features_to_build,
        team_size=request.team_size,
        sprint_duration=request.sprint_duration,
        context=request.context,
        content=content,
        generation_time_seconds=generation_time,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return SprintPlanResponse.model_validate(record)


@router.get("/", response_model=List[SprintPlanResponse])
async def list_sprint_plans(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 20,
):
    result = await db.execute(
        select(SprintPlan)
        .where(SprintPlan.user_id == current_user.id)
        .order_by(SprintPlan.created_at.desc())
        .offset(skip).limit(limit)
    )
    return [SprintPlanResponse.model_validate(r) for r in result.scalars().all()]


@router.get("/{record_id}", response_model=SprintPlanResponse)
async def get_sprint_plan(
    record_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(SprintPlan).where(
            SprintPlan.id == record_id,
            SprintPlan.user_id == current_user.id
        )
    )
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return SprintPlanResponse.model_validate(record)
