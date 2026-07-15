from types import SimpleNamespace
import unittest

from backend.matching_service import _calculate_match_score
from backend.skill_normalization import normalize_skill_list


class SkillNormalizationTests(unittest.TestCase):
	def test_normalize_skill_list_splits_and_lowercases(self) -> None:
		self.assertEqual(
			normalize_skill_list(["SQL / MySQL", "Git & GitHub", "C/C++"]),
			["sql", "mysql", "git", "github", "c", "c++"],
		)

	def test_normalize_skill_list_supports_synonyms(self) -> None:
		self.assertEqual(
			normalize_skill_list(["JS", "CPP", "Py", "Node"]),
			["javascript", "c++", "python", "node.js"],
		)

	def test_matching_uses_normalized_skills(self) -> None:
		candidate = SimpleNamespace(
			id=1,
			skills=["SQL", "Git", "JS"],
			experience_years=5,
			education="BSc Computer Science",
		)
		job = SimpleNamespace(
			id=2,
			required_skills=["SQL / MySQL", "Git & GitHub", "JavaScript"],
			minimum_experience=3,
			education="Computer Science",
		)

		result = _calculate_match_score(candidate, job)

		self.assertEqual(result["matched_skills"], ["sql", "git", "javascript"])
		self.assertEqual(result["missing_skills"], ["mysql", "github"])
		self.assertEqual(result["skill_match_percentage"], 60.0)
		self.assertGreater(result["overall_score"], 0)


if __name__ == "__main__":
	unittest.main()