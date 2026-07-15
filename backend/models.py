"""SQLAlchemy models for TalentFlow AI.

The MVP stores job descriptions, candidates, and ranking results in SQLite.
"""

from sqlalchemy import Column, Float, ForeignKey, Integer, JSON, String, Text

from .database import Base


class JobDescription(Base):
	"""Job description uploaded by a recruiter."""

	__tablename__ = "job_descriptions"

	id = Column(Integer, primary_key=True, index=True)
	title = Column(String(255), nullable=False)
	raw_text = Column(Text, nullable=False)
	required_skills = Column(JSON, nullable=False)


class Candidate(Base):
	"""Candidate extracted from a resume PDF."""

	__tablename__ = "candidates"

	id = Column(Integer, primary_key=True, index=True)
	name = Column(String(255), nullable=False)
	email = Column(String(255), nullable=False, unique=True, index=True)
	skills = Column(JSON, nullable=False)
	experience = Column(Text, nullable=True)
	education = Column(Text, nullable=True)
	projects = Column(JSON, nullable=True)
	resume_path = Column(String(500), nullable=False)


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
