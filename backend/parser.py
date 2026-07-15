"""PDF text extraction helpers and parser test endpoint.

The module exposes a reusable PyMuPDF-based text extraction helper and a
temporary endpoint for verifying resume parsing without storing anything in the
database.
"""

from __future__ import annotations

import tempfile
from pathlib import Path

import fitz
from fastapi import APIRouter, File, HTTPException, UploadFile, status

from .candidate_service import save_candidate
from .gemini_service import parse_job_description, parse_resume
from .job_service import save_job_description

router = APIRouter(prefix="/parser", tags=["Parser"])


def extract_resume_text(file_path: str) -> str:
	"""Extract and concatenate text from every page of a PDF."""

	try:
		document = fitz.open(file_path)
	except Exception as exc:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="Unable to open PDF file",
		) from exc

	try:
		extracted_pages: list[str] = []
		for page in document:
			page_text = page.get_text().strip()
			if page_text:
				extracted_pages.append(page_text)
	except Exception as exc:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="The PDF file appears to be corrupted",
		) from exc
	finally:
		document.close()

	combined_text = "\n".join(extracted_pages).strip()
	if not combined_text:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="No text found in PDF file",
		)

	return combined_text


@router.post("/parse", summary="Parse uploaded resume PDF")
async def parse_parser(upload: UploadFile = File(...)) -> dict[str, object]:
	"""Store an uploaded resume temporarily, parse it, and return structured JSON."""

	temp_path: Path | None = None
	try:
		with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temp_file:
			temp_path = Path(temp_file.name)
			await upload.seek(0)
			while True:
				chunk = await upload.read(1024 * 1024)
				if not chunk:
					break
				temp_file.write(chunk)

		extracted_text = extract_resume_text(str(temp_path))
		candidate_data = parse_resume(extracted_text)
		resume_filename = Path(upload.filename).name if upload.filename else "resume.pdf"
		saved_candidate = save_candidate(candidate_data, resume_filename)

		return {
			"message": "Candidate parsed successfully",
			"candidate_id": saved_candidate.id,
			"candidate": {
				"id": saved_candidate.id,
				"name": saved_candidate.name,
				"email": saved_candidate.email,
				"phone": saved_candidate.phone,
				"education": saved_candidate.education,
				"experience_years": saved_candidate.experience_years,
				"skills": saved_candidate.skills,
				"projects": saved_candidate.projects,
				"resume_filename": saved_candidate.resume_filename,
				"created_at": saved_candidate.created_at.isoformat() if saved_candidate.created_at else None,
			},
		}
	except HTTPException:
		raise
	except Exception as exc:
		raise HTTPException(
			status_code=status.HTTP_502_BAD_GATEWAY,
			detail="Unable to parse resume with Gemini",
		) from exc
	finally:
		await upload.close()
		if temp_path is not None:
			temp_path.unlink(missing_ok=True)


@router.post("/job", summary="Parse uploaded job description PDF")
async def parse_job(upload: UploadFile = File(...)) -> dict[str, object]:
	"""Store an uploaded job description temporarily, parse it, and return structured JSON."""

	temp_path: Path | None = None
	try:
		with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temp_file:
			temp_path = Path(temp_file.name)
			await upload.seek(0)
			while True:
				chunk = await upload.read(1024 * 1024)
				if not chunk:
					break
				temp_file.write(chunk)

		extracted_text = extract_resume_text(str(temp_path))
		job_data = parse_job_description(extracted_text)
		saved_job = save_job_description(job_data)

		return {
			"message": "Job Description parsed successfully",
			"job_id": saved_job.id,
			"job": {
				"id": saved_job.id,
				"job_title": saved_job.job_title,
				"required_skills": saved_job.required_skills,
				"minimum_experience": saved_job.minimum_experience,
				"education": saved_job.education,
				"description": saved_job.description,
				"created_at": saved_job.created_at.isoformat() if saved_job.created_at else None,
			},
		}
	except HTTPException:
		raise
	except Exception as exc:
		raise HTTPException(
			status_code=status.HTTP_502_BAD_GATEWAY,
			detail="Unable to parse job description with Gemini",
		) from exc
	finally:
		await upload.close()
		if temp_path is not None:
			temp_path.unlink(missing_ok=True)


@router.post("/test", summary="Test PDF text extraction")
async def test_parser(upload: UploadFile = File(...)) -> dict[str, object]:
	"""Temporarily store an uploaded PDF and return extracted text metadata."""

	temp_path: Path | None = None
	try:
		with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temp_file:
			temp_path = Path(temp_file.name)
			await upload.seek(0)
			while True:
				chunk = await upload.read(1024 * 1024)
				if not chunk:
					break
				temp_file.write(chunk)

		extracted_text = extract_resume_text(str(temp_path))
		with fitz.open(str(temp_path)) as document:
			page_count = document.page_count

		return {
			"pages": page_count,
			"characters": len(extracted_text),
			"preview": extracted_text[:1000],
		}
	finally:
		await upload.close()
		if temp_path is not None:
			temp_path.unlink(missing_ok=True)
