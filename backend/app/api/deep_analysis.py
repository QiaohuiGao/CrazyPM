from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.deep_analysis import DeepAnalysis
from app.schemas.deep_analysis import DeepAnalysisRequest, DeepAnalysisResponse
from app.api.deps import get_current_user, get_region
from app.ai.deep_analysis import run_deep_analysis

router = APIRouter()


@router.post("/generate", response_model=DeepAnalysisResponse)
async def create_deep_analysis(
    request: DeepAnalysisRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    region: str = Depends(get_region),
):
    try:
        content, generation_time = run_deep_analysis(
            product_name=request.product_name,
            product_idea=request.product_idea,
            target_audience=request.target_audience,
            problem=request.problem,
            region=region,
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

    record = DeepAnalysis(
        user_id=current_user.id,
        product_name=request.product_name,
        product_idea=request.product_idea,
        target_audience=request.target_audience,
        problem=request.problem,
        content=content,
        generation_time_seconds=generation_time,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return DeepAnalysisResponse.model_validate(record)


@router.get("/", response_model=List[DeepAnalysisResponse])
async def list_deep_analyses(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 20,
):
    result = await db.execute(
        select(DeepAnalysis)
        .where(DeepAnalysis.user_id == current_user.id)
        .order_by(DeepAnalysis.created_at.desc())
        .offset(skip).limit(limit)
    )
    return [DeepAnalysisResponse.model_validate(r) for r in result.scalars().all()]


@router.get("/{record_id}", response_model=DeepAnalysisResponse)
async def get_deep_analysis(
    record_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(DeepAnalysis).where(
            DeepAnalysis.id == record_id,
            DeepAnalysis.user_id == current_user.id
        )
    )
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return DeepAnalysisResponse.model_validate(record)
