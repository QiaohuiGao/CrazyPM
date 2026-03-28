from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.market_size import MarketSize
from app.schemas.market_size import MarketSizeRequest, MarketSizeResponse
from app.api.deps import get_current_user, get_region
from app.ai.market_sizer import size_market

router = APIRouter()


@router.post("/generate", response_model=MarketSizeResponse)
async def create_market_size(
    request: MarketSizeRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    region: str = Depends(get_region),
):
    try:
        content, generation_time = size_market(
            product_name=request.product_name,
            product_idea=request.product_idea,
            target_market=request.target_market,
            geography=request.geography,
            region=region,
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

    record = MarketSize(
        user_id=current_user.id,
        product_name=request.product_name,
        product_idea=request.product_idea,
        target_market=request.target_market,
        geography=request.geography,
        content=content,
        generation_time_seconds=generation_time,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return MarketSizeResponse.model_validate(record)


@router.get("/", response_model=List[MarketSizeResponse])
async def list_market_sizes(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 20,
):
    result = await db.execute(
        select(MarketSize)
        .where(MarketSize.user_id == current_user.id)
        .order_by(MarketSize.created_at.desc())
        .offset(skip).limit(limit)
    )
    return [MarketSizeResponse.model_validate(r) for r in result.scalars().all()]


@router.get("/{record_id}", response_model=MarketSizeResponse)
async def get_market_size(
    record_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(MarketSize).where(
            MarketSize.id == record_id,
            MarketSize.user_id == current_user.id
        )
    )
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return MarketSizeResponse.model_validate(record)
