"""Upload endpoints for resume and job description files.

The module stores uploaded PDFs on disk and validates file type and size.
"""

from __future__ import annotations

from pathlib import Path
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, File, HTTPException, UploadFile, status

MAX_FILE_SIZE = 5 * 1024 * 1024
UPLOAD_ROOT = Path(__file__).resolve().parent / "uploads"
RESUME_DIR = UPLOAD_ROOT / "resumes"
JOB_DIR = UPLOAD_ROOT / "jobs"

router = APIRouter(prefix="/upload", tags=["upload"])


def _ensure_upload_dirs() -> None:
	RESUME_DIR.mkdir(parents=True, exist_ok=True)
	JOB_DIR.mkdir(parents=True, exist_ok=True)


def _safe_filename(filename: str | None) -> str:
	if not filename:
		return "document.pdf"
	return Path(filename).name


async def _store_pdf_upload(upload: UploadFile, destination_dir: Path, prefix: str) -> Path:
	filename = _safe_filename(upload.filename)
	if not filename.lower().endswith(".pdf"):
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail=f"{prefix} file must be a PDF",
		)

	if upload.content_type not in {"application/pdf", "application/octet-stream"}:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail=f"{prefix} file must be a PDF",
		)

	await upload.seek(0)
	header = await upload.read(4)
	if header != b"%PDF":
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail=f"{prefix} file must be a valid PDF",
		)

	await upload.seek(0)
	stored_name = f"{prefix}_{uuid4().hex}_{filename}"
	stored_path = destination_dir / stored_name

	bytes_written = 0
	try:
		with stored_path.open("wb") as target:
			while True:
				chunk = await upload.read(1024 * 1024)
				if not chunk:
					break
				bytes_written += len(chunk)
				if bytes_written > MAX_FILE_SIZE:
					raise HTTPException(
						status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
						detail=f"{prefix} file exceeds the 5 MB limit",
					)
				target.write(chunk)
	finally:
		await upload.close()

	return stored_path


@router.post("", summary="Upload resume PDFs and a job description PDF")
async def upload_files(
	resumes: Annotated[list[UploadFile], File(...)],
	job_description: Annotated[UploadFile, File(...)],
) -> dict[str, object]:
	"""Store uploaded resume and job description PDFs on disk."""

	if not resumes:
		raise HTTPException(
			status_code=status.HTTP_400_BAD_REQUEST,
			detail="At least one resume PDF is required",
		)

	_ensure_upload_dirs()
	saved_paths: list[Path] = []

	try:
		for resume in resumes:
			saved_paths.append(await _store_pdf_upload(resume, RESUME_DIR, "resume"))
		await _store_pdf_upload(job_description, JOB_DIR, "job")
	except HTTPException:
		for path in saved_paths:
			path.unlink(missing_ok=True)
		raise
	except Exception as exc:  # pragma: no cover - defensive cleanup for unexpected failures
		for path in saved_paths:
			path.unlink(missing_ok=True)
		raise HTTPException(
			status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
			detail="Unable to store uploaded files",
		) from exc

	return {
		"message": "Files uploaded successfully",
		"resume_count": len(resumes),
		"job_uploaded": True,
	}