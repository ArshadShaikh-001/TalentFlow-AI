"""Database connection and session setup for SQLite.

This file keeps the MVP database layer simple and exposes:
- the SQLAlchemy engine
- a session factory
- a dependency helper for FastAPI
- a table creation helper for app startup
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = "sqlite:///./talentflow.db"

engine = create_engine(
	DATABASE_URL,
	connect_args={"check_same_thread": False},
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
	"""Yield a database session for FastAPI dependencies."""
	db = SessionLocal()
	try:
		yield db
	finally:
		db.close()


def init_db() -> None:
	"""Create all database tables."""
	from . import models

	models.Base.metadata.create_all(bind=engine)
