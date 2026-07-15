import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.database import Base
from backend.main import app
from backend.models import Candidate, JobDescription


def _build_candidate(candidate_id: int, name: str, created_at: datetime) -> Candidate:
	return Candidate(
		id=candidate_id,
		name=name,
		email=f"{name.lower()}@example.com",
		phone="111",
		education="BSc CS",
		experience_years=4,
		skills=["Python"],
		projects=["P1"],
		resume_filename=f"{name.lower()}.pdf",
		created_at=created_at,
	)


def _build_job(job_id: int, title: str, created_at: datetime) -> JobDescription:
	return JobDescription(
		id=job_id,
		title=title,
		job_title=title,
		raw_text=title,
		required_skills=["Python"],
		minimum_experience=3,
		education="CS",
		description=title,
		created_at=created_at,
	)


class ReadOnlyApiTests(unittest.TestCase):
	def setUp(self) -> None:
		self.temp_dir = tempfile.TemporaryDirectory()
		self.database_path = Path(self.temp_dir.name) / "test.db"
		self.engine = create_engine(f"sqlite:///{self.database_path}", connect_args={"check_same_thread": False})
		self.session_factory = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)
		Base.metadata.create_all(bind=self.engine)
		self.read_session_patch = patch("backend.read_service.SessionLocal", self.session_factory)
		self.init_db_patch = patch("backend.main.init_db", lambda: None)
		self.read_session_patch.start()
		self.init_db_patch.start()
		self.client = TestClient(app)

	def tearDown(self) -> None:
		self.client.close()
		self.init_db_patch.stop()
		self.read_session_patch.stop()
		self.engine.dispose()
		self.temp_dir.cleanup()

	def test_get_candidates_returns_all_candidates(self) -> None:
		session = self.session_factory()
		session.add_all(
			[
				_build_candidate(1, "Alice", datetime(2026, 7, 15, 10, 0, tzinfo=timezone.utc)),
				_build_candidate(2, "Bob", datetime(2026, 7, 15, 11, 0, tzinfo=timezone.utc)),
			],
		)
		session.commit()
		session.close()

		response = self.client.get("/candidates")

		self.assertEqual(response.status_code, 200)
		self.assertEqual(len(response.json()), 2)
		self.assertEqual(response.json()[0]["name"], "Bob")

	def test_get_candidate_returns_one_candidate(self) -> None:
		session = self.session_factory()
		session.add(_build_candidate(1, "Alice", datetime(2026, 7, 15, 10, 0, tzinfo=timezone.utc)))
		session.commit()
		session.close()

		response = self.client.get("/candidates/1")

		self.assertEqual(response.status_code, 200)
		self.assertEqual(response.json()["name"], "Alice")

	def test_get_jobs_returns_all_jobs(self) -> None:
		session = self.session_factory()
		session.add_all(
			[
				_build_job(1, "Backend Engineer", datetime(2026, 7, 15, 10, 0, tzinfo=timezone.utc)),
				_build_job(2, "Data Engineer", datetime(2026, 7, 15, 11, 0, tzinfo=timezone.utc)),
			],
		)
		session.commit()
		session.close()

		response = self.client.get("/jobs")

		self.assertEqual(response.status_code, 200)
		self.assertEqual(len(response.json()), 2)
		self.assertEqual(response.json()[0]["job_title"], "Data Engineer")

	def test_get_job_returns_one_job(self) -> None:
		session = self.session_factory()
		session.add(_build_job(1, "Backend Engineer", datetime(2026, 7, 15, 10, 0, tzinfo=timezone.utc)))
		session.commit()
		session.close()

		response = self.client.get("/jobs/1")

		self.assertEqual(response.status_code, 200)
		self.assertEqual(response.json()["job_title"], "Backend Engineer")

	def test_missing_records_return_404(self) -> None:
		self.assertEqual(self.client.get("/candidates/999").status_code, 404)
		self.assertEqual(self.client.get("/jobs/999").status_code, 404)


if __name__ == "__main__":
	unittest.main()