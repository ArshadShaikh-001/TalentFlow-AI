"""FastAPI application entry point for the TalentFlow AI MVP.

The app currently only initializes the database on startup.
"""

from fastapi import FastAPI

from .database import init_db
from .parser import router as parser_router
from .upload import router as upload_router

app = FastAPI(title="TalentFlow AI", version="0.1.0")
app.include_router(upload_router)
app.include_router(parser_router)


@app.on_event("startup")
def on_startup() -> None:
	"""Create database tables when the app starts."""

	init_db()
