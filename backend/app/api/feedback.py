from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.core.config import settings
from app.models.user import User
from app.models.feedback_analysis import FeedbackAnalysis
from app.schemas.feedback import FeedbackAnalysisRequest, FeedbackAnalysisResponse
from app.api.deps import get_current_user, get_region
from app.ai.feedback_analyzer import analyze_feedback


router = APIRouter()


@router.post("/analyze", response_model=FeedbackAnalysisResponse)
async def create_analysis(
    request: FeedbackAnalysisRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    region: str = Depends(get_region),
):
    """Analyze user feedback and extract insights."""
    # Check usage limits for free users
    if not current_user.is_premium and current_user.analysis_count >= settings.free_analysis_limit:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=f"Free tier limit reached ({settings.free_analysis_limit} analyses). Please upgrade to premium."
        )

    # Analyze feedback using AI
    try:
        analysis_content, feedback_count, generation_time = analyze_feedback(
            product_name=request.product_name,
            feedback_data=request.feedback_data,
            feedback_source=request.feedback_source,
            region=region,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to analyze feedback: {str(e)}"
        )

    # Save to database
    analysis = FeedbackAnalysis(
        user_id=current_user.id,
        product_name=request.product_name,
        feedback_data=request.feedback_data,
        feedback_source=request.feedback_source,
        analysis_content=analysis_content,
        feedback_count=feedback_count,
        generation_time_seconds=generation_time
    )
    db.add(analysis)

    # Update user usage count
    current_user.analysis_count += 1

    await db.commit()
    await db.refresh(analysis)

    return FeedbackAnalysisResponse.model_validate(analysis)


@router.get("/", response_model=List[FeedbackAnalysisResponse])
async def list_analyses(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 20
):
    """List user's feedback analyses."""
    result = await db.execute(
        select(FeedbackAnalysis)
        .where(FeedbackAnalysis.user_id == current_user.id)
        .order_by(FeedbackAnalysis.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    analyses = result.scalars().all()
    return [FeedbackAnalysisResponse.model_validate(a) for a in analyses]


@router.get("/{analysis_id}", response_model=FeedbackAnalysisResponse)
async def get_analysis(
    analysis_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific feedback analysis."""
    result = await db.execute(
        select(FeedbackAnalysis).where(
            FeedbackAnalysis.id == analysis_id,
            FeedbackAnalysis.user_id == current_user.id
        )
    )
    analysis = result.scalar_one_or_none()

    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis not found"
        )

    return FeedbackAnalysisResponse.model_validate(analysis)


@router.post("/{analysis_id}/rate")
async def rate_analysis(
    analysis_id: int,
    rating: float,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Rate an analysis quality (1-5 stars)."""
    if rating < 1 or rating > 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rating must be between 1 and 5"
        )

    result = await db.execute(
        select(FeedbackAnalysis).where(
            FeedbackAnalysis.id == analysis_id,
            FeedbackAnalysis.user_id == current_user.id
        )
    )
    analysis = result.scalar_one_or_none()

    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis not found"
        )

    analysis.quality_rating = rating
    await db.commit()

    return {"message": "Rating saved", "rating": rating}
