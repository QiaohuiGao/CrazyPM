from fastapi import APIRouter
from app.api import (
    auth, prd, feedback, research, roadmap,
    feature_prioritizer, sprint_plan, ab_test, gtm_plan, market_size, deep_analysis,
    projects,
)

router = APIRouter()

router.include_router(auth.router, prefix="/auth", tags=["auth"])
router.include_router(prd.router, prefix="/prd", tags=["prd"])
router.include_router(feedback.router, prefix="/feedback", tags=["feedback"])
router.include_router(research.router, prefix="/research", tags=["research"])
router.include_router(roadmap.router, prefix="/roadmap", tags=["roadmap"])
router.include_router(feature_prioritizer.router, prefix="/prioritizer", tags=["prioritizer"])
router.include_router(sprint_plan.router, prefix="/sprint", tags=["sprint"])
router.include_router(ab_test.router, prefix="/abtest", tags=["abtest"])
router.include_router(gtm_plan.router, prefix="/gtm", tags=["gtm"])
router.include_router(market_size.router, prefix="/market", tags=["market"])
router.include_router(deep_analysis.router, prefix="/analysis", tags=["analysis"])
router.include_router(projects.router, prefix="/projects", tags=["projects"])
