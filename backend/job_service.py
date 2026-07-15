"""Job description persistence helpers."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from .database import SessionLocal
from .models import JobDescription

_REQUIRED_FIELDS = (
	"job_title",
	"required_skills",
	"minimum_experience",
	"education",
	"description",
)


def _validate_job_data(job_data: Mapping[str, Any]) -> None:
	"""Validate the parsed job payload before persisting it."""

	for field_name in _REQUIRED_FIELDS:
		if field_name not in job_data:
			raise HTTPException(
				status_code=status.HTTP_400_BAD_REQUEST,
				detail=f"Missing required field: {field_name}",
			)

	if not isinstance(job_data["job_title"], str) or not job_data["job_title"].strip():
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field job_title must be a non-empty string",
		)

	if not isinstance(job_data["required_skills"], list):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field required_skills must be a list",
		)

	minimum_experience = job_data["minimum_experience"]
	if isinstance(minimum_experience, bool) or not isinstance(minimum_experience, int):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field minimum_experience must be an integer",
		)

	if not isinstance(job_data["education"], str):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field education must be a string",
		)

	if not isinstance(job_data["description"], str):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field description must be a string",
		)


def save_job_description(job_data: dict[str, Any]) -> JobDescription:
	"""Persist a parsed job payload and return the saved ORM object."""

	_validate_job_data(job_data)

	db = SessionLocal()
	try:
		job = JobDescription(
			title=job_data["job_title"].strip(),
			job_title=job_data["job_title"].strip(),
			raw_text=job_data["description"].strip(),
			required_skills=job_data["required_skills"],
			minimum_experience=job_data["minimum_experience"],
			education=job_data["education"].strip(),
			description=job_data["description"].strip(),
		)
		db.add(job)
		db.commit()
		db.refresh(job)
		return job
	except HTTPException:
		db.rollback()
		raise
	except SQLAlchemyError as exc:
		db.rollback()
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Unable to save job description to the database",
		) from exc
	finally:
		db.close()