from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.feature_prioritizer import FeaturePrioritizer
from app.schemas.feature_prioritizer import FeaturePrioritizerRequest, FeaturePrioritizerResponse
from app.api.deps import get_current_user, get_region
from app.ai.feature_prioritizer import prioritize_features

router = APIRouter()


@router.post("/generate", response_model=FeaturePrioritizerResponse)
async def create_prioritization(
    request: FeaturePrioritizerRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    region: str = Depends(get_region),
):
    try:
        content, generation_time = prioritize_features(
            product_name=request.product_name,
            features=request.features,
            context=request.context,
            goals=request.goals,
            region=region,
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

    record = FeaturePrioritizer(
        user_id=current_user.id,
        product_name=request.product_name,
        features=request.features,
        context=request.context,
        goals=request.goals,
        content=content,
        generation_time_seconds=generation_time,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return FeaturePrioritizerResponse.model_validate(record)


@router.get("/", response_model=List[FeaturePrioritizerResponse])
async def list_prioritizations(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 20,
):
    result = await db.execute(
        select(FeaturePrioritizer)
        .where(FeaturePrioritizer.user_id == current_user.id)
        .order_by(FeaturePrioritizer.created_at.desc())
        .offset(skip).limit(limit)
    )
    return [FeaturePrioritizerResponse.model_validate(r) for r in result.scalars().all()]


@router.get("/{record_id}", response_model=FeaturePrioritizerResponse)
async def get_prioritization(
    record_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(FeaturePrioritizer).where(
            FeaturePrioritizer.id == record_id,
            FeaturePrioritizer.user_id == current_user.id
        )
    )
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return FeaturePrioritizerResponse.model_validate(record)
