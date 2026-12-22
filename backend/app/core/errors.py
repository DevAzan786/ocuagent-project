from typing import Any

from fastapi import Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel


class ValidationErrorDetail(BaseModel):
    loc: list[str]
    msg: str
    type: str


class ProblemDetail(BaseModel):
    type: str
    title: str
    status: int
    code: str
    detail: str | None = None
    request_id: str | None = None
    current_version: int | None = None
    validation_errors: list[ValidationErrorDetail] | None = None


class AppException(Exception):
    def __init__(
        self,
        status_code: int,
        code: str,
        title: str,
        detail: str | None = None,
        type_uri: str | None = None,
        current_version: int | None = None,
        validation_errors: list[dict[str, Any]] | None = None,
    ):
        self.status_code = status_code
        self.code = code
        self.title = title
        self.detail = detail
        self.type_uri = (
            type_uri or f"https://api.ocuagent.invalid/problems/{code.lower().replace('_', '-')}"
        )
        self.current_version = current_version
        self.validation_errors = validation_errors
        super().__init__(detail or title)


class NotFoundException(AppException):
    def __init__(self, resource: str, identifier: str):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            code="NOT_FOUND",
            title=f"{resource} not found",
            detail=f"{resource} was not found.",
        )


class VersionConflictException(AppException):
    def __init__(self, resource: str, current_version: int, detail: str | None = None):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            code="CONFLICT",
            title=f"{resource} revision conflict",
            detail=detail
            or f"The {resource} has been modified concurrently. Current version is {current_version}.",
            current_version=current_version,
        )


class UnauthorizedException(AppException):
    def __init__(self, detail: str = "Authentication required or session expired."):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="UNAUTHORIZED",
            title="Unauthorized",
            detail=detail,
        )


class ForbiddenException(AppException):
    def __init__(self, detail: str = "Access denied for the requested resource or organization."):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            code="FORBIDDEN",
            title="Forbidden",
            detail=detail,
        )


class ValidationException(AppException):
    def __init__(self, detail: str, validation_errors: list[dict[str, Any]] | None = None):
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            code="VALIDATION",
            title="Validation failed",
            detail=detail,
            validation_errors=validation_errors,
        )


async def app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
    request_id = getattr(request.state, "request_id", None)
    payload = ProblemDetail(
        type=exc.type_uri,
        title=exc.title,
        status=exc.status_code,
        code=exc.code,
        detail=exc.detail,
        request_id=request_id,
        current_version=exc.current_version,
        validation_errors=[ValidationErrorDetail(**err) for err in (exc.validation_errors or [])]
        if exc.validation_errors
        else None,
    )
    return JSONResponse(status_code=exc.status_code, content=payload.model_dump(exclude_none=True))
