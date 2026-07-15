"""SQLAlchemy models for TalentFlow AI."""

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.sql import func

from .database import Base


class JobDescription(Base):
	"""Job description uploaded by a recruiter."""

	__tablename__ = "job_descriptions"

	id = Column(Integer, primary_key=True, index=True)
	title = Column(String(255), nullable=False)
	job_title = Column(String(255), nullable=False)
	raw_text = Column(Text, nullable=False)
	required_skills = Column(JSON, nullable=False)
	minimum_experience = Column(Integer, nullable=False)
	education = Column(Text, nullable=False)
	description = Column(Text, nullable=False)
	created_at = Column(DateTime, nullable=False, server_default=func.now())


class Candidate(Base):
	"""Candidate extracted from a resume PDF."""

	__tablename__ = "candidates"

	id = Column(Integer, primary_key=True, index=True)
	name = Column(String(255), nullable=False)
	email = Column(String(255), nullable=False, index=True)
	phone = Column(String(50), nullable=False)
	education = Column(Text, nullable=False)
	experience_years = Column(Integer, nullable=False)
	skills = Column(JSON, nullable=False)
	projects = Column(JSON, nullable=False)
	resume_filename = Column(String(500), nullable=False)
	created_at = Column(DateTime, nullable=False, server_default=func.now())


class Ranking(Base):
	"""Ranking result for one candidate against one job description."""

	__tablename__ = "rankings"

	id = Column(Integer, primary_key=True, index=True)
	candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
	job_id = Column(Integer, ForeignKey("job_descriptions.id"), nullable=False)
	skill_match_percentage = Column(Float, nullable=False)
	final_score = Column(Float, nullable=False)
	matched_skills = Column(JSON, nullable=False)
	missing_skills = Column(JSON, nullable=False)
