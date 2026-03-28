from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.ab_test import ABTest
from app.schemas.ab_test import ABTestRequest, ABTestResponse
from app.api.deps import get_current_user, get_region
from app.ai.ab_test_planner import plan_ab_test

router = APIRouter()


@router.post("/generate", response_model=ABTestResponse)
async def create_ab_test(
    request: ABTestRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    region: str = Depends(get_region),
):
    try:
        content, generation_time = plan_ab_test(
            product_name=request.product_name,
            hypothesis=request.hypothesis,
            metric_to_move=request.metric_to_move,
            context=request.context,
            region=region,
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

    record = ABTest(
        user_id=current_user.id,
        product_name=request.product_name,
        hypothesis=request.hypothesis,
        metric_to_move=request.metric_to_move,
        context=request.context,
        content=content,
        generation_time_seconds=generation_time,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return ABTestResponse.model_validate(record)


@router.get("/", response_model=List[ABTestResponse])
async def list_ab_tests(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 20,
):
    result = await db.execute(
        select(ABTest)
        .where(ABTest.user_id == current_user.id)
        .order_by(ABTest.created_at.desc())
        .offset(skip).limit(limit)
    )
    return [ABTestResponse.model_validate(r) for r in result.scalars().all()]


@router.get("/{record_id}", response_model=ABTestResponse)
async def get_ab_test(
    record_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(ABTest).where(
            ABTest.id == record_id,
            ABTest.user_id == current_user.id
        )
    )
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return ABTestResponse.model_validate(record)
