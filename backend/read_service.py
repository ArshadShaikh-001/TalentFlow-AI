"""Read-only database endpoints for frontend consumption."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, status
from sqlalchemy.exc import SQLAlchemyError
from .api_schemas import (
	CandidateRead,
	JobRead,
	BulkDeleteRequest,
	BulkDeleteJobsRequest,
)
from .database import SessionLocal
from .models import Candidate, JobDescription

candidate_router = APIRouter(prefix="/candidates", tags=["Candidates"])
job_router = APIRouter(prefix="/jobs", tags=["Jobs"])


def _serialize_candidate(candidate: Candidate) -> CandidateRead:
	return CandidateRead(
		id=candidate.id,
		name=candidate.name,
		email=candidate.email,
		phone=candidate.phone,
		education=candidate.education,
		experience_years=candidate.experience_years,
		skills=candidate.skills,
		projects=candidate.projects,
		resume_filename=candidate.resume_filename,
		created_at=candidate.created_at,
	)


def _serialize_job(job: JobDescription) -> JobRead:
	return JobRead(
		id=job.id,
		title=job.title,
		job_title=job.job_title,
		raw_text=job.raw_text,
		required_skills=job.required_skills,
		minimum_experience=job.minimum_experience,
		education=job.education,
		description=job.description,
		created_at=job.created_at,
	)


@candidate_router.get("", response_model=list[CandidateRead], summary="List all candidates")
def list_candidates() -> list[CandidateRead]:
	"""Return all candidates ordered by newest first."""

	db = SessionLocal()
	try:
		candidates = (
			db.query(Candidate)
			.order_by(Candidate.created_at.desc(), Candidate.id.desc())
			.all()
		)
		return [_serialize_candidate(candidate) for candidate in candidates]
	except SQLAlchemyError as exc:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Unable to load candidates from the database",
		) from exc
	finally:
		db.close()


@candidate_router.get("/{candidate_id}", response_model=CandidateRead, summary="Get one candidate")
def get_candidate(candidate_id: int) -> CandidateRead:
	"""Return a single candidate by ID."""

	db = SessionLocal()
	try:
		candidate = db.get(Candidate, candidate_id)
		if candidate is None:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail="Candidate not found",
			)
		return _serialize_candidate(candidate)
	except HTTPException:
		raise
	except SQLAlchemyError as exc:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Unable to load candidate from the database",
		) from exc
	finally:
		db.close()


@job_router.get("", response_model=list[JobRead], summary="List all jobs")
def list_jobs() -> list[JobRead]:
	"""Return all job descriptions ordered by newest first."""

	db = SessionLocal()
	try:
		jobs = db.query(JobDescription).order_by(JobDescription.created_at.desc(), JobDescription.id.desc()).all()
		return [_serialize_job(job) for job in jobs]
	except SQLAlchemyError as exc:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Unable to load jobs from the database",
		) from exc
	finally:
		db.close()


@job_router.get("/{job_id}", response_model=JobRead, summary="Get one job")
def get_job(job_id: int) -> JobRead:
	"""Return a single job description by ID."""

	db = SessionLocal()
	try:
		job = db.get(JobDescription, job_id)
		if job is None:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail="Job description not found",
			)
		return _serialize_job(job)
	except HTTPException:
		raise
	except SQLAlchemyError as exc:
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Unable to load job from the database",
		) from exc
	finally:
		db.close()
@job_router.delete(
	"/bulk",
	summary="Delete multiple jobs",
)
def bulk_delete_jobs(
	request: BulkDeleteJobsRequest,
):
	db = SessionLocal()

	try:
		jobs = (
			db.query(JobDescription)
			.filter(
				JobDescription.id.in_(
					request.job_ids
				)
			)
			.all()
		)

		deleted_count = len(jobs)

		for job in jobs:
			db.delete(job)

		db.commit()

		return {
			"deleted_count": deleted_count,
			"message": (
				f"{deleted_count} job(s) "
				"deleted successfully."
			),
		}

	except SQLAlchemyError as exc:
		db.rollback()

		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Unable to delete jobs.",
		) from exc

	finally:
		db.close()
@job_router.delete(
	"/{job_id}",
	summary="Delete one job",
)
def delete_job(job_id: int):
	"""Delete a job description by ID."""

	db = SessionLocal()

	try:
		job = db.get(JobDescription, job_id)

		if job is None:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail="Job description not found",
			)

		db.delete(job)
		db.commit()

		return {
			"message": "Job deleted successfully.",
		}

	except HTTPException:
		raise

	except SQLAlchemyError as exc:
		db.rollback()

		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Unable to delete job.",
		) from exc

	finally:
		db.close()
@candidate_router.delete(
	"/bulk",
	summary="Delete multiple candidates",
)
def bulk_delete_candidates(
	request: BulkDeleteRequest,
):
	db = SessionLocal()

	try:
		candidates = (
			db.query(Candidate)
			.filter(
				Candidate.id.in_(
					request.candidate_ids
				)
			)
			.all()
		)

		deleted_count = len(candidates)

		for candidate in candidates:
			db.delete(candidate)

		db.commit()

		return {
			"deleted_count": deleted_count,
			"message": (
				f"{deleted_count} candidate(s) "
				"deleted successfully."
			),
		}

	except SQLAlchemyError as exc:
		db.rollback()

		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Unable to delete candidates.",
		) from exc

	finally:
		db.close()
@candidate_router.delete(
    "/{candidate_id}",
    summary="Delete one candidate",
)
def delete_candidate(candidate_id: int):
    """Delete a candidate by ID."""

    db = SessionLocal()

    try:
        candidate = db.get(Candidate, candidate_id)

        if candidate is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Candidate not found",
            )

        db.delete(candidate)
        db.commit()

        return {
            "message": "Candidate deleted successfully.",
        }

    except HTTPException:
        raise

    except SQLAlchemyError as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete candidate.",
        ) from exc

    finally:
        db.close()