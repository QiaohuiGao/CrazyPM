import json
import asyncio
from functools import partial
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.project import Project, ProjectStep, STEP_TYPES, VALID_STEP_TYPES, STEP_TYPE_ORDER
from app.schemas.project import (
    ProjectCreateRequest, ProjectResponse, ProjectListItem,
    ProjectStepResponse, StepUpdateRequest,
)
from app.api.deps import get_current_user, get_region
from app.ai.project_steps import generate_step

router = APIRouter()


def _get_effective_content(step: ProjectStep) -> str:
    """Return user_content if edited, else compact JSON from ai_output."""
    if step.user_content:
        return step.user_content
    if step.ai_output:
        text = json.dumps(step.ai_output, ensure_ascii=False)
        return text[:2000] + "..." if len(text) > 2000 else text
    return ""


async def _run_generate(step_type, idea, prior_steps, region):
    """Run synchronous generate_step in executor to avoid blocking event loop."""
    loop = asyncio.get_event_loop()
    fn = partial(generate_step, step_type, idea, prior_steps, region)
    return await loop.run_in_executor(None, fn)


# ── Create Project ──────────────────────────────────────────────────────────

@router.post("/", response_model=ProjectResponse)
async def create_project(
    request: ProjectCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = Project(
        user_id=current_user.id,
        name=request.name,
        idea=request.idea,
        description=request.description,
    )
    db.add(project)
    await db.flush()  # get project.id before adding steps

    for step_def in STEP_TYPES:
        step = ProjectStep(
            project_id=project.id,
            step_type=step_def["type"],
            step_order=step_def["order"],
            status="pending",
        )
        db.add(step)

    await db.commit()

    result = await db.execute(
        select(Project)
        .options(selectinload(Project.steps))
        .where(Project.id == project.id)
    )
    project = result.scalar_one()
    return ProjectResponse.model_validate(project)


# ── List Projects ───────────────────────────────────────────────────────────

@router.get("/", response_model=List[ProjectListItem])
async def list_projects(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Project)
        .options(selectinload(Project.steps))
        .where(Project.user_id == current_user.id)
        .order_by(Project.created_at.desc())
    )
    projects = result.scalars().all()

    items = []
    for p in projects:
        done_count = sum(1 for s in p.steps if s.status in ("done", "edited"))
        items.append(ProjectListItem(
            id=p.id,
            name=p.name,
            idea=p.idea,
            status=p.status,
            steps_done=done_count,
            created_at=p.created_at,
        ))
    return items


# ── Get Project ─────────────────────────────────────────────────────────────

@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Project)
        .options(selectinload(Project.steps))
        .where(Project.id == project_id, Project.user_id == current_user.id)
    )
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return ProjectResponse.model_validate(project)


# ── Generate Step ────────────────────────────────────────────────────────────

@router.post("/{project_id}/steps/{step_type}/generate", response_model=ProjectStepResponse)
async def generate_project_step(
    project_id: int,
    step_type: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    region: str = Depends(get_region),
):
    if step_type not in VALID_STEP_TYPES:
        raise HTTPException(status_code=400, detail=f"Invalid step type: {step_type}")

    result = await db.execute(
        select(Project)
        .options(selectinload(Project.steps))
        .where(Project.id == project_id, Project.user_id == current_user.id)
    )
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Find the target step
    target_step = next((s for s in project.steps if s.step_type == step_type), None)
    if not target_step:
        raise HTTPException(status_code=404, detail="Step not found")

    # Build context from all prior completed steps (lower order)
    target_order = STEP_TYPE_ORDER[step_type]
    prior_steps: dict[str, str] = {}
    for step in project.steps:
        if step.step_order < target_order and step.status in ("done", "edited"):
            content = _get_effective_content(step)
            if content:
                prior_steps[step.step_type] = content

    # Mark as generating
    target_step.status = "generating"
    await db.commit()

    try:
        ai_output, gen_time = await _run_generate(
            step_type=step_type,
            idea=project.idea,
            prior_steps=prior_steps,
            region=region,
        )
        target_step.ai_output = ai_output
        target_step.status = "done"
    except Exception as e:
        target_step.status = "pending"
        await db.commit()
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

    await db.commit()
    await db.refresh(target_step)
    return ProjectStepResponse.model_validate(target_step)


# ── Save Step Edit ───────────────────────────────────────────────────────────

@router.put("/{project_id}/steps/{step_type}", response_model=ProjectStepResponse)
async def update_project_step(
    project_id: int,
    step_type: str,
    request: StepUpdateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if step_type not in VALID_STEP_TYPES:
        raise HTTPException(status_code=400, detail=f"Invalid step type: {step_type}")

    result = await db.execute(
        select(ProjectStep)
        .join(Project)
        .where(
            ProjectStep.step_type == step_type,
            Project.id == project_id,
            Project.user_id == current_user.id,
        )
    )
    step = result.scalar_one_or_none()
    if not step:
        raise HTTPException(status_code=404, detail="Step not found")

    step.user_content = request.user_content
    step.status = "edited"
    await db.commit()
    await db.refresh(step)
    return ProjectStepResponse.model_validate(step)


# ── Archive / Delete Project ─────────────────────────────────────────────────

@router.delete("/{project_id}", status_code=204)
async def delete_project(
    project_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Project).where(Project.id == project_id, Project.user_id == current_user.id)
    )
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    await db.delete(project)
    await db.commit()
