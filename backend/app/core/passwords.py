import hashlib
import hmac
import secrets


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.scrypt(password.encode(), salt=salt.encode(), n=16384, r=8, p=1).hex()
    return f"scrypt${salt}${digest}"


def verify_password(password: str, encoded: str) -> bool:
    try:
        algorithm, salt, expected = encoded.split("$")
        if algorithm != "scrypt":
            return False
        actual = hashlib.scrypt(password.encode(), salt=salt.encode(), n=16384, r=8, p=1).hex()
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


def token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def session_csrf(token: str, secret: str) -> str:
    return hmac.digest(secret.encode(), b"ocuagent-staff-csrf:" + token.encode(), "sha256").hex()


def valid_session_csrf(token: str, secret: str, candidate: str | None) -> bool:
    return bool(candidate and candidate.isascii() and hmac.compare_digest(session_csrf(token, secret), candidate))
