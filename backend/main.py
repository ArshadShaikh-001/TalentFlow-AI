"""FastAPI application entry point for the TalentFlow AI MVP.

The app currently only initializes the database on startup.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import init_db
from .read_service import candidate_router as candidate_read_router
from .read_service import job_router as job_read_router
from .matching_service import router as matching_router
from .ranking_service import router as ranking_router
from .parser import router as parser_router
from .upload import router as upload_router

app = FastAPI(title="TalentFlow AI", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://talent-flow-ai-roan.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(upload_router)
app.include_router(parser_router)
app.include_router(candidate_read_router)
app.include_router(job_read_router)
app.include_router(matching_router)
app.include_router(ranking_router)


@app.on_event("startup")
def on_startup() -> None:
	"""Create database tables when the app starts."""

	init_db()
