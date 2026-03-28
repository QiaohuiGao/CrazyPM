from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.gtm_plan import GTMPlan
from app.schemas.gtm_plan import GTMPlanRequest, GTMPlanResponse
from app.api.deps import get_current_user, get_region
from app.ai.gtm_planner import plan_gtm

router = APIRouter()


@router.post("/generate", response_model=GTMPlanResponse)
async def create_gtm_plan(
    request: GTMPlanRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    region: str = Depends(get_region),
):
    try:
        content, generation_time = plan_gtm(
            product_name=request.product_name,
            product_description=request.product_description,
            target_audience=request.target_audience,
            launch_phase=request.launch_phase,
            constraints=request.constraints,
            region=region,
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

    record = GTMPlan(
        user_id=current_user.id,
        product_name=request.product_name,
        product_description=request.product_description,
        target_audience=request.target_audience,
        launch_phase=request.launch_phase,
        constraints=request.constraints,
        content=content,
        generation_time_seconds=generation_time,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return GTMPlanResponse.model_validate(record)


@router.get("/", response_model=List[GTMPlanResponse])
async def list_gtm_plans(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 20,
):
    result = await db.execute(
        select(GTMPlan)
        .where(GTMPlan.user_id == current_user.id)
        .order_by(GTMPlan.created_at.desc())
        .offset(skip).limit(limit)
    )
    return [GTMPlanResponse.model_validate(r) for r in result.scalars().all()]


@router.get("/{record_id}", response_model=GTMPlanResponse)
async def get_gtm_plan(
    record_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(GTMPlan).where(
            GTMPlan.id == record_id,
            GTMPlan.user_id == current_user.id
        )
    )
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return GTMPlanResponse.model_validate(record)
