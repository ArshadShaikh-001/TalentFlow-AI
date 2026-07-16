"""Pydantic response models for read-only API endpoints."""

from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


class CandidateRead(BaseModel):
	id: int
	name: str
	email: str
	phone: str
	education: str
	experience_years: int
	skills: list[str]
	projects: list[str]
	resume_filename: str
	created_at: datetime


class JobRead(BaseModel):
	id: int
	title: str
	job_title: str
	raw_text: str
	required_skills: list[str]
	minimum_experience: int
	education: str
	description: str
	created_at: datetime

class BulkDeleteRequest(BaseModel):
	candidate_ids: list[int]

class BulkDeleteJobsRequest(BaseModel):
	job_ids: list[int]