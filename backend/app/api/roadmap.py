"""
Roadmap API routes.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.api.deps import get_current_user, get_region
from app.models.user import User
from app.models.roadmap import Roadmap
from app.schemas.roadmap import (
    RoadmapRequest,
    RoadmapResponse,
    RoadmapListItem,
)
from app.ai.roadmap_generator import generate_roadmap

router = APIRouter()


@router.post("/generate", response_model=RoadmapResponse)
async def create_roadmap(
    request: RoadmapRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    region: str = Depends(get_region),
):
    """Generate a product roadmap."""
    # Check usage limits
    if not current_user.is_premium and current_user.roadmap_count >= 3:
        raise HTTPException(
            status_code=403,
            detail="已达到免费路线图限制。升级到 Pro 获取无限使用。"
        )

    # Generate roadmap
    roadmap_content, generation_time = generate_roadmap(
        product_name=request.product_name,
        product_description=request.product_description,
        current_state=request.current_state,
        goals=request.goals,
        constraints=request.constraints,
        timeframe=request.timeframe or "12 weeks",
        region=region,
    )

    # Save to database
    roadmap = Roadmap(
        user_id=current_user.id,
        product_name=request.product_name,
        product_description=request.product_description,
        current_state=request.current_state,
        goals=request.goals,
        constraints=request.constraints,
        timeframe=request.timeframe or "12 weeks",
        roadmap_content=roadmap_content,
        generation_time=int(generation_time),
    )
    db.add(roadmap)

    # Update user count
    current_user.roadmap_count += 1

    await db.commit()
    await db.refresh(roadmap)

    return roadmap


@router.get("/", response_model=list[RoadmapListItem])
async def list_roadmaps(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all roadmaps for current user."""
    result = await db.execute(
        select(Roadmap)
        .where(Roadmap.user_id == current_user.id)
        .order_by(Roadmap.created_at.desc())
    )
    return result.scalars().all()


@router.get("/{roadmap_id}", response_model=RoadmapResponse)
async def get_roadmap(
    roadmap_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific roadmap."""
    result = await db.execute(
        select(Roadmap).where(
            Roadmap.id == roadmap_id,
            Roadmap.user_id == current_user.id,
        )
    )
    roadmap = result.scalar_one_or_none()

    if not roadmap:
        raise HTTPException(status_code=404, detail="路线图未找到")

    return roadmap
