"""Candidate ranking helpers for job descriptions."""

from __future__ import annotations

import heapq
from typing import Any

from fastapi import APIRouter, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from .database import SessionLocal
from .matching_service import _calculate_match_score
from .models import Candidate, JobDescription

router = APIRouter(prefix="/rank", tags=["Ranking"])


def rank_candidates(job_id: int) -> list[dict[str, Any]]:
    """Rank all stored candidates against the selected job description."""

    if job_id <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="job_id must be a positive integer",
        )

    db = SessionLocal()
    try:
        job = db.get(JobDescription, job_id)
        if job is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Job description not found",
            )

        candidates = db.query(Candidate).all()
        ranked_payloads: list[dict[str, Any]] = []

        for candidate in candidates:
            match_result = _calculate_match_score(candidate, job)
            ranked_payloads.append(
                {
                    "rank": 0,
                    "candidate_id": candidate.id,
                    "name": candidate.name,
                    "overall_score": match_result["overall_score"],
                    "skill_match_percentage": match_result["skill_match_percentage"],
                    "matched_skills": match_result["matched_skills"],
                    "missing_skills": match_result["missing_skills"],
                }
            )

        top_ranked_payloads = heapq.nlargest(
            len(ranked_payloads),
            ranked_payloads,
            key=lambda item: (item["overall_score"], item["skill_match_percentage"], -item["candidate_id"]),
        )

        for index, payload in enumerate(top_ranked_payloads, start=1):
            payload["rank"] = index

        return top_ranked_payloads
    except HTTPException:
        raise
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load ranking data from the database",
        ) from exc
    finally:
        db.close()


@router.get("/{job_id}", summary="Rank candidates for a job description")
def rank_candidates_endpoint(job_id: int) -> list[dict[str, Any]]:
    """Return candidates ordered by ATS match score for a job description."""

    return rank_candidates(job_id)