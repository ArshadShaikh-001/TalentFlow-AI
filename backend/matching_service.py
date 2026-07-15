"""ATS matching helpers for candidates and job descriptions."""

from __future__ import annotations

from collections.abc import Iterable
from typing import Any

from fastapi import APIRouter, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from .database import SessionLocal
from .models import Candidate, JobDescription

router = APIRouter(prefix="/match", tags=["Matching"])


def _normalize_text(value: str) -> str:
	"""Normalize text for case-insensitive comparisons."""

	return " ".join(value.strip().lower().split())


def _normalize_string_list(values: Iterable[Any]) -> list[str]:
	"""Convert an iterable of values into a cleaned string list."""

	cleaned_values: list[str] = []
	for value in values:
		if not isinstance(value, str):
			raise ValueError("Expected a list of strings")
		cleaned_value = value.strip()
		if cleaned_value:
			cleaned_values.append(cleaned_value)
	return cleaned_values


def _calculate_match_score(
	candidate: Candidate,
	job: JobDescription,
) -> dict[str, Any]:
	"""Build the ATS matching payload for a candidate and job pair."""

	if not isinstance(candidate.skills, list):
		raise ValueError("Candidate skills must be a list")
	if not isinstance(job.required_skills, list):
		raise ValueError("Job required_skills must be a list")

	candidate_skills = _normalize_string_list(candidate.skills)
	required_skills = _normalize_string_list(job.required_skills)

	candidate_skill_set = {_normalize_text(skill) for skill in candidate_skills}
	required_skill_map = {_normalize_text(skill): skill for skill in required_skills}
	required_skill_set = set(required_skill_map)

	matched_skill_keys = required_skill_set & candidate_skill_set
	missing_skill_keys = required_skill_set - candidate_skill_set

	matched_skills = [
		required_skill_map[_normalize_text(skill)]
		for skill in required_skills
		if _normalize_text(skill) in matched_skill_keys
	]
	missing_skills = [
		required_skill_map[_normalize_text(skill)]
		for skill in required_skills
		if _normalize_text(skill) in missing_skill_keys
	]

	total_required_skills = len(required_skills)
	skill_match_percentage = (
		(len(matched_skills) / total_required_skills) * 100 if total_required_skills else 100.0
	)

	experience_match = candidate.experience_years >= job.minimum_experience

	candidate_education = _normalize_text(candidate.education or "")
	job_education = _normalize_text(job.education or "")
	education_match = bool(candidate_education and job_education) and (
		candidate_education in job_education or job_education in candidate_education
	)

	overall_score = round(
		(skill_match_percentage * 0.7)
		+ (20.0 if experience_match else 0.0)
		+ (10.0 if education_match else 0.0),
		2,
	)

	return {
		"candidate_id": candidate.id,
		"job_id": job.id,
		"matched_skills": matched_skills,
		"missing_skills": missing_skills,
		"skill_match_percentage": round(skill_match_percentage, 2),
		"experience_match": experience_match,
		"education_match": education_match,
		"overall_score": overall_score,
	}


def match_candidate(candidate_id: int, job_id: int) -> dict[str, Any]:
	"""Match a candidate against a job description stored in MySQL."""

	if candidate_id <= 0 or job_id <= 0:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="candidate_id and job_id must be positive integers",
		)

	db = SessionLocal()
	try:
		candidate = db.get(Candidate, candidate_id)
		if candidate is None:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail="Candidate not found",
			)

		job = db.get(JobDescription, job_id)
		if job is None:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail="Job description not found",
			)

		return _calculate_match_score(candidate, job)
	except HTTPException:
		raise
	except SQLAlchemyError as exc:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Unable to load candidate or job from the database",
		) from exc
	finally:
		db.close()


@router.get("/{candidate_id}/{job_id}", summary="Match a candidate against a job description")
def match_candidate_endpoint(candidate_id: int, job_id: int) -> dict[str, Any]:
	"""Return the ATS match result for the provided candidate and job IDs."""

	return match_candidate(candidate_id, job_id)