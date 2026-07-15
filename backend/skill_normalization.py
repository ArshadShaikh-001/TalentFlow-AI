"""Reusable helpers for ATS skill normalization."""

from __future__ import annotations

import re
from collections.abc import Iterable
from typing import Any

_SKILL_SPLIT_PATTERN = re.compile(r"\s*(?:/|&|,|;|\band\b)\s*", re.IGNORECASE)
_SYNONYM_MAP = {
	"js": "javascript",
	"javascript": "javascript",
	"cpp": "c++",
	"c++": "c++",
	"py": "python",
	"python": "python",
	"node": "node.js",
	"nodejs": "node.js",
	"node.js": "node.js",
}


def _canonicalize_skill(skill: str) -> str:
	"""Normalize a single skill token to its canonical representation."""

	cleaned_skill = " ".join(skill.strip().lower().split())
	return _SYNONYM_MAP.get(cleaned_skill, cleaned_skill)


def normalize_skill_list(values: Iterable[Any]) -> list[str]:
	"""Normalize a skill collection for matching without mutating stored data."""

	normalized_skills: list[str] = []
	seen_skills: set[str] = set()

	for value in values:
		if not isinstance(value, str):
			raise ValueError("Expected a list of strings")

		for token in _SKILL_SPLIT_PATTERN.split(value):
			canonical_skill = _canonicalize_skill(token)
			if not canonical_skill:
				continue
			if canonical_skill not in seen_skills:
				seen_skills.add(canonical_skill)
				normalized_skills.append(canonical_skill)

	return normalized_skills