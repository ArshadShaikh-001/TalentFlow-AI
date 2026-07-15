"""Database connection and session setup for SQLAlchemy."""

from __future__ import annotations

import os

from dotenv import load_dotenv
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./talentflow.db")

engine_kwargs: dict[str, object] = {}
if DATABASE_URL.startswith("sqlite"):
	engine_kwargs["connect_args"] = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, **engine_kwargs)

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
	_ensure_job_description_schema()


def _ensure_job_description_schema() -> None:
	"""Add any missing job description columns to an existing table."""

	inspector = inspect(engine)
	if "job_descriptions" not in inspector.get_table_names():
		return

	existing_columns = {column["name"] for column in inspector.get_columns("job_descriptions")}
	column_statements = {
		"job_title": "ALTER TABLE job_descriptions ADD COLUMN job_title VARCHAR(255) NULL",
		"minimum_experience": "ALTER TABLE job_descriptions ADD COLUMN minimum_experience INTEGER NULL",
		"education": "ALTER TABLE job_descriptions ADD COLUMN education TEXT NULL",
		"description": "ALTER TABLE job_descriptions ADD COLUMN description TEXT NULL",
		"created_at": "ALTER TABLE job_descriptions ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP",
	}

	with engine.begin() as connection:
		for column_name, statement in column_statements.items():
			if column_name not in existing_columns:
				connection.execute(text(statement))
