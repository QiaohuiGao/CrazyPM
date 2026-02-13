"""
User Research API routes.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.api.deps import get_current_user, get_region
from app.models.user import User
from app.models.user_research import UserResearch
from app.schemas.user_research import (
    UserResearchRequest,
    UserResearchResponse,
    UserResearchListItem,
)
from app.ai.user_research import generate_user_research

router = APIRouter()


@router.post("/generate", response_model=UserResearchResponse)
async def create_research(
    request: UserResearchRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    region: str = Depends(get_region),
):
    """Generate user research templates for a product."""
    # Check usage limits
    if not current_user.is_premium and current_user.research_count >= 3:
        raise HTTPException(
            status_code=403,
            detail="已达到免费用户研究模板限制。升级到 Pro 获取无限使用。"
        )

    # Generate research templates
    research_content, generation_time = generate_user_research(
        product_name=request.product_name,
        product_idea=request.product_idea,
        target_audience=request.target_audience,
        research_focus=request.research_focus,
        region=region,
    )

    # Save to database
    research = UserResearch(
        user_id=current_user.id,
        product_name=request.product_name,
        product_idea=request.product_idea,
        target_audience=request.target_audience,
        research_focus=request.research_focus,
        research_content=research_content,
        generation_time=int(generation_time),
    )
    db.add(research)

    # Update user count
    current_user.research_count += 1

    await db.commit()
    await db.refresh(research)

    return research


@router.get("/", response_model=list[UserResearchListItem])
async def list_research(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all user research templates for current user."""
    result = await db.execute(
        select(UserResearch)
        .where(UserResearch.user_id == current_user.id)
        .order_by(UserResearch.created_at.desc())
    )
    return result.scalars().all()


@router.get("/{research_id}", response_model=UserResearchResponse)
async def get_research(
    research_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific user research template."""
    result = await db.execute(
        select(UserResearch).where(
            UserResearch.id == research_id,
            UserResearch.user_id == current_user.id,
        )
    )
    research = result.scalar_one_or_none()

    if not research:
        raise HTTPException(status_code=404, detail="研究模板未找到")

    return research
