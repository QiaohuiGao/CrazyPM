from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.core.config import settings
from app.models.user import User
from app.models.prd import PRD
from app.schemas.prd import PRDRequest, PRDResponse
from app.api.deps import get_current_user, get_region
from app.ai.prd_generator import generate_prd


router = APIRouter()


@router.post("/generate", response_model=PRDResponse)
async def create_prd(
    request: PRDRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    region: str = Depends(get_region),
):
    """Generate a new PRD from product idea."""
    # Check usage limits for free users
    if not current_user.is_premium and current_user.prd_count >= settings.free_prd_limit:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=f"Free tier limit reached ({settings.free_prd_limit} PRDs). Please upgrade to premium."
        )

    # Generate PRD using AI
    try:
        prd_content, generation_time = generate_prd(
            product_name=request.product_name,
            product_idea=request.product_idea,
            target_audience=request.target_audience,
            problem=request.problem,
            region=region,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate PRD: {str(e)}"
        )

    # Save to database
    prd = PRD(
        user_id=current_user.id,
        product_name=request.product_name,
        product_idea=request.product_idea,
        target_audience=request.target_audience,
        problem=request.problem,
        prd_content=prd_content,
        generation_time_seconds=generation_time
    )
    db.add(prd)

    # Update user usage count
    current_user.prd_count += 1

    await db.commit()
    await db.refresh(prd)

    return PRDResponse.model_validate(prd)


@router.get("/", response_model=List[PRDResponse])
async def list_prds(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 20
):
    """List user's PRDs."""
    result = await db.execute(
        select(PRD)
        .where(PRD.user_id == current_user.id)
        .order_by(PRD.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    prds = result.scalars().all()
    return [PRDResponse.model_validate(prd) for prd in prds]


@router.get("/{prd_id}", response_model=PRDResponse)
async def get_prd(
    prd_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific PRD."""
    result = await db.execute(
        select(PRD).where(PRD.id == prd_id, PRD.user_id == current_user.id)
    )
    prd = result.scalar_one_or_none()

    if not prd:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="PRD not found"
        )

    return PRDResponse.model_validate(prd)


@router.post("/{prd_id}/rate")
async def rate_prd(
    prd_id: int,
    rating: float,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Rate a PRD quality (1-5 stars)."""
    if rating < 1 or rating > 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rating must be between 1 and 5"
        )

    result = await db.execute(
        select(PRD).where(PRD.id == prd_id, PRD.user_id == current_user.id)
    )
    prd = result.scalar_one_or_none()

    if not prd:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="PRD not found"
        )

    prd.quality_rating = rating
    await db.commit()

    return {"message": "Rating saved", "rating": rating}
