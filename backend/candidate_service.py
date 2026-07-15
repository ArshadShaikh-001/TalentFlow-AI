"""Candidate persistence helpers."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from .database import SessionLocal
from .models import Candidate

_REQUIRED_FIELDS = (
	"name",
	"email",
	"phone",
	"education",
	"experience_years",
	"skills",
	"projects",
)


def _validate_candidate_data(candidate_data: Mapping[str, Any]) -> None:
	"""Validate the parsed candidate payload before persisting it."""

	for field_name in _REQUIRED_FIELDS:
		if field_name not in candidate_data:
			raise HTTPException(
				status_code=status.HTTP_400_BAD_REQUEST,
				detail=f"Missing required field: {field_name}",
			)

	if not isinstance(candidate_data["name"], str) or not candidate_data["name"].strip():
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field name must be a non-empty string",
		)

	if not isinstance(candidate_data["email"], str) or not candidate_data["email"].strip():
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field email must be a non-empty string",
		)

	if not isinstance(candidate_data["phone"], str):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field phone must be a string",
		)

	if not isinstance(candidate_data["education"], str):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field education must be a string",
		)

	experience_years = candidate_data["experience_years"]
	if isinstance(experience_years, bool) or not isinstance(experience_years, int):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field experience_years must be an integer",
		)

	if not isinstance(candidate_data["skills"], list):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field skills must be a list",
		)

	if not isinstance(candidate_data["projects"], list):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Field projects must be a list",
		)


def save_candidate(candidate_data: dict[str, Any], resume_filename: str) -> Candidate:
	"""Persist a parsed candidate payload and return the saved ORM object."""

	_validate_candidate_data(candidate_data)
	if not resume_filename.strip():
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Resume filename is required",
		)

	db = SessionLocal()
	try:
		candidate = Candidate(
			name=candidate_data["name"].strip(),
			email=candidate_data["email"].strip(),
			phone=candidate_data["phone"].strip(),
			education=candidate_data["education"].strip(),
			experience_years=candidate_data["experience_years"],
			skills=candidate_data["skills"],
			projects=candidate_data["projects"],
			resume_filename=resume_filename,
		)
		db.add(candidate)
		db.commit()
		db.refresh(candidate)
		return candidate
	except HTTPException:
		db.rollback()
		raise
	except SQLAlchemyError as exc:
		db.rollback()
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Unable to save candidate to the database",
		) from exc
	finally:
		db.close()