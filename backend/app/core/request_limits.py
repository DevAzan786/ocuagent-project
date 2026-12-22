import re

from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Receive, Scope, Send

from app.core.config import settings


class RequestBodyLimit:
    """Bound JSON bodies before FastAPI parses them, including streamed requests."""

    def __init__(self, app: ASGIApp):
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send):
        if scope["type"] != "http" or scope["method"] not in {"POST", "PUT", "PATCH", "DELETE"}:
            await self.app(scope, receive, send)
            return
        # Quarantine uploads have their own authenticated stream and image limits.
        quarantine = re.fullmatch(
            re.escape(settings.API_V1_PREFIX) + r"/storage/quarantine/[0-9a-fA-F-]{36}",
            scope["path"],
        )
        if scope["method"] == "PUT" and quarantine:
            await self.app(scope, receive, send)
            return

        body = bytearray()
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            chunk = message.get("body", b"")
            if len(body) + len(chunk) > settings.MAX_REQUEST_BODY_BYTES:
                response = JSONResponse(
                    {"code": "REQUEST_TOO_LARGE", "detail": "Request body exceeds the allowed size."},
                    status_code=413,
                )
                await response(scope, receive, send)
                return
            body.extend(chunk)
            if not message.get("more_body", False):
                break

        delivered = False

        async def bounded_receive():
            nonlocal delivered
            if delivered:
                return await receive()
            delivered = True
            return {"type": "http.request", "body": bytes(body), "more_body": False}

        await self.app(scope, bounded_receive, send)
