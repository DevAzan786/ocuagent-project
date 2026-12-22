"""Canonicalize patient phone numbers used for registration and OTP login."""

import re


def normalize_patient_phone(value: str) -> str:
    """Return an E.164-style Pakistani phone number for consistent OTP matching."""
    raw = value.strip()
    digits = re.sub(r"\D", "", raw)
    if not 9 <= len(digits) <= 15:
        raise ValueError("A valid phone number is required.")
    if raw.startswith("+"):
        return f"+{digits}"
    if digits.startswith("00"):
        return f"+{digits[2:]}"
    if digits.startswith("92"):
        return f"+{digits}"
    if digits.startswith("0"):
        return f"+92{digits[1:]}"
    return f"+92{digits}"


def patient_phone_lookup_values(value: str) -> set[str]:
    """Include common legacy spellings while new writes use the canonical form."""
    normalized = normalize_patient_phone(value)
    if not normalized.startswith("+92"):
        return {normalized}
    national = normalized.removeprefix("+92")
    return {normalized, f"0{national}", f"92{national}", national}
