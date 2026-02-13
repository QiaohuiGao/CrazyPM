from fastapi import APIRouter
from app.api import auth, prd, feedback, research, roadmap

router = APIRouter()

router.include_router(auth.router, prefix="/auth", tags=["auth"])
router.include_router(prd.router, prefix="/prd", tags=["prd"])
router.include_router(feedback.router, prefix="/feedback", tags=["feedback"])
router.include_router(research.router, prefix="/research", tags=["research"])
router.include_router(roadmap.router, prefix="/roadmap", tags=["roadmap"])
