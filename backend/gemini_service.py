"""Google Gemini parsing service.

The module provides public functions for parsing resumes and job descriptions
into validated structured payloads.
"""

from __future__ import annotations

import json
import os
import re
from typing import Any

from dotenv import load_dotenv
from fastapi import HTTPException, status
from google import genai

load_dotenv()

_GEMINI_MODEL = "gemini-3.5-flash"
_PROMPT_TEMPLATE = (
    "You are an expert ATS resume parser.\n\n"
    "Return ONLY valid JSON.\n\n"
    "Return exactly this schema:\n\n"
    '{{\n'
    '    "name":"",\n'
    '    "email":"",\n'
    '    "phone":"",\n'
    '    "skills":[],\n'
    '    "projects":[],\n'
    '    "education":"",\n'
    '    "experience_years":0\n'
    '}}\n\n'
    "Do not explain anything.\n"
    "Do not use markdown.\n"
    "Return JSON only.\n\n"
    "Resume text:\n{text}"
)

_JOB_PROMPT_TEMPLATE = (
    "You are an expert ATS job description parser.\n\n"
    "Return ONLY valid JSON.\n\n"
    "Return exactly this schema:\n\n"
    '{{\n'
    '    "job_title":"",\n'
    '    "required_skills":[],\n'
    '    "minimum_experience":0,\n'
    '    "education":"",\n'
    '    "description":""\n'
    '}}\n\n'
    "Do not explain anything.\n"
    "Do not use markdown.\n"
    "Return JSON only.\n\n"
    "Job description text:\n{text}"
)

_client: genai.Client | None = None


def _get_client() -> genai.Client:
    """Create and cache the Gemini client after validating configuration."""

    global _client

    if _client is not None:
        return _client

    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GOOGLE_API_KEY is not configured",
        )

    _client = genai.Client(api_key=api_key)
    return _client


def _build_prompt(text: str) -> str:
    """Render the extraction prompt with the supplied resume text."""

    return _PROMPT_TEMPLATE.format(text=text)


def _build_job_prompt(text: str) -> str:
    """Render the extraction prompt with the supplied job description text."""

    return _JOB_PROMPT_TEMPLATE.format(text=text)


def _strip_code_fences(payload: str) -> str:
    """Remove common markdown fences if the model returns them anyway."""

    cleaned = payload.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


def _extract_json_object(payload: str) -> str:
    """Extract the first JSON object from a Gemini response."""

    start_index = payload.find("{")
    if start_index == -1:
        raise ValueError("Gemini response does not contain JSON")

    depth = 0
    in_string = False
    escaped = False

    for index in range(start_index, len(payload)):
        character = payload[index]

        if in_string:
            if escaped:
                escaped = False
            elif character == "\\":
                escaped = True
            elif character == '"':
                in_string = False
            continue

        if character == '"':
            in_string = True
        elif character == '{':
            depth += 1
        elif character == '}':
            depth -= 1
            if depth == 0:
                return payload[start_index : index + 1]

    raise ValueError("Gemini response contains an incomplete JSON object")


def _validate_resume_payload(payload: Any) -> dict[str, Any]:
    """Validate the parsed Gemini response against the expected schema."""

    if not isinstance(payload, dict):
        raise ValueError("Expected a JSON object")

    required_fields = {
        "name": str,
        "email": str,
        "phone": str,
        "skills": list,
        "projects": list,
        "education": str,
        "experience_years": int,
    }

    validated: dict[str, Any] = {}
    for field_name, expected_type in required_fields.items():
        if field_name not in payload:
            raise ValueError(f"Missing required field: {field_name}")

        value = payload[field_name]
        if expected_type is int:
            if isinstance(value, bool) or not isinstance(value, int):
                raise ValueError(f"Field {field_name} must be an integer")
            validated[field_name] = value
            continue

        if not isinstance(value, expected_type):
            raise ValueError(f"Field {field_name} has an invalid type")
        validated[field_name] = value

    return validated


def _parse_response_text(response_text: str) -> dict[str, Any]:
    """Parse and validate the raw Gemini response text."""

    cleaned_text = _strip_code_fences(response_text)
    cleaned_text = _extract_json_object(cleaned_text)
    parsed_json = json.loads(cleaned_text)
    return _validate_resume_payload(parsed_json)


def _validate_job_payload(payload: Any) -> dict[str, Any]:
    """Validate the parsed Gemini response against the job schema."""

    if not isinstance(payload, dict):
        raise ValueError("Expected a JSON object")

    required_fields = {
        "job_title": str,
        "required_skills": list,
        "minimum_experience": int,
        "education": str,
        "description": str,
    }

    validated: dict[str, Any] = {}
    for field_name, expected_type in required_fields.items():
        if field_name not in payload:
            raise ValueError(f"Missing required field: {field_name}")

        value = payload[field_name]
        if expected_type is int:
            if isinstance(value, bool) or not isinstance(value, int):
                raise ValueError(f"Field {field_name} must be an integer")
            validated[field_name] = value
            continue

        if not isinstance(value, expected_type):
            raise ValueError(f"Field {field_name} has an invalid type")
        validated[field_name] = value

    return validated


def _parse_job_response_text(response_text: str) -> dict[str, Any]:
    """Parse and validate the raw Gemini job response text."""

    cleaned_text = _strip_code_fences(response_text)
    cleaned_text = _extract_json_object(cleaned_text)
    parsed_json = json.loads(cleaned_text)
    return _validate_job_payload(parsed_json)


def _generate_structured_response(
    text: str,
    prompt_builder: Any,
    parser: Any,
) -> dict[str, Any]:
    """Run a Gemini request with one retry if the response cannot be parsed."""

    client = _get_client()
    prompt = prompt_builder(text)
    last_error: Exception | None = None

    for attempt in range(2):
        try:
            response = client.models.generate_content(
                model=_GEMINI_MODEL,
                contents=prompt,
            )

            response_text = getattr(response, "text", None)
            if not response_text:
                raise ValueError("Gemini returned an empty response")

            return parser(response_text)
        except (json.JSONDecodeError, ValueError) as exc:
            last_error = exc
            if attempt == 1:
                break
        except Exception as exc:
            last_error = exc
            break

    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail=f"Gemini Debug: {repr(last_error)}",
    ) from last_error


def parse_resume(text: str) -> dict[str, Any]:
    """Extract structured resume data from plain text using Gemini."""

    if not text or not text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resume text is empty",
        )

    return _generate_structured_response(text, _build_prompt, _parse_response_text)


def parse_job_description(text: str) -> dict[str, Any]:
    """Extract structured job description data from plain text using Gemini."""

    if not text or not text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Job description text is empty",
        )

    return _generate_structured_response(
        text,
        _build_job_prompt,
        _parse_job_response_text,
    )