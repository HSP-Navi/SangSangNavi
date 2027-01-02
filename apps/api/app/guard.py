"""모든 요청이 지나는 보호막. 크기와 횟수를 제한하고, 어떤 오류가 나도 같은 모양으로 답하고, 요청마다 한 줄씩 기록을 남긴다.

기록에는 누구인지 알 수 있는 것(학생 번호, IP, 보낸 내용)을 쓰지 않는다. 오류 답의 requestId로 기록을 찾는다.
"""
import hashlib
import json
import logging
import re
import secrets
import time

from fastapi import HTTPException
from sqlalchemy.exc import DBAPIError, OperationalError, TimeoutError as PoolTimeout
from starlette.responses import JSONResponse

from .config import settings

log = logging.getLogger("navi.request")
MAX_BODY, MAX_UPLOAD = 1024 * 1024, 6 * 1024 * 1024  # 엑셀을 올리는 관리자 주소만 더 크게 받는다
SLOW_MS = 1000
HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    # 성적표를 읽는 도구(tesseract, pdf.js)가 wasm과 blob 작업자를 쓴다. 다른 사이트의 코드는 막는다
    "Content-Security-Policy": (
        "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; "
        "img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"),
}
DOCS = ("/docs", "/redoc")  # FastAPI가 만드는 설명서는 바깥 CDN을 쓴다
# 1분에 이만큼. 학교 와이파이는 여럿이 같은 IP로 나오므로 IP 제한은 넉넉하다
RULES = [
    (re.compile(r"POST /api/admin/login$"), "ip", 10),
    (re.compile(r"POST /api/(demo/start|students)$"), "ip", 120),
    (re.compile(r"POST /api/(ai/.*|regulations/ask)$"), "who", 20),
    (re.compile(r"(POST|PUT|PATCH|DELETE) /api/"), "who", 240),
    (re.compile(r"\w+ /api/"), "who", 600),
    (re.compile(r"\w+ /api/"), "ip", 6000),
]


class TooLarge(HTTPException):
    def __init__(self) -> None:
        super().__init__(413, "요청이 너무 큽니다")


class Counter:
    """1분마다 비우는 횟수표. 서버 프로세스마다 따로 센다."""

    def __init__(self) -> None:
        self.minute, self.counts = 0, {}

    def over(self, key: tuple, limit: int) -> bool:
        minute = int(time.time() // 60)
        if minute != self.minute:
            self.minute, self.counts = minute, {}
        self.counts[key] = n = self.counts.get(key, 0) + 1
        return n > limit


counter = Counter()


def _limited(line: str, headers: dict[bytes, bytes], ip: str) -> bool:
    if not settings.rate_limit:
        return False
    who = hashlib.sha256(headers.get(b"authorization") or ip.encode()).digest()[:8]
    return any([counter.over((i, who if by == "who" else ip), limit) for i, (rule, by, limit) in enumerate(RULES) if rule.match(line)])


def _database_down(error: BaseException) -> bool:
    return isinstance(error, (OperationalError, PoolTimeout)) or isinstance(error, DBAPIError) and error.connection_invalidated


class Guard:
    def __init__(self, app) -> None:
        self.app = app

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        request_id, started = secrets.token_hex(6), time.monotonic()
        method, path = scope["method"], scope["path"]
        headers = dict(scope["headers"])
        status, sent = 0, False
        limit = MAX_UPLOAD if path.startswith("/api/admin/") else MAX_BODY

        async def reply(message) -> None:
            nonlocal status, sent
            if message["type"] == "http.response.start":
                status, sent = message["status"], True
                extra = {k: v for k, v in HEADERS.items() if k != "Content-Security-Policy" or not path.startswith(DOCS)}
                if path.startswith("/api/"):
                    have = {k.lower() for k, _ in message["headers"]}
                    if b"cache-control" not in have:
                        extra["Cache-Control"] = "no-store"  # 학생 기록이 브라우저나 중간 서버에 남지 않게
                message["headers"] = [*message["headers"], (b"x-request-id", request_id.encode()), *((k.lower().encode(), v.encode()) for k, v in extra.items())]
            await send(message)

        got = 0

        async def body():
            nonlocal got
            message = await receive()
            got += len(message.get("body", b""))
            if got > limit:  # 크기를 알리지 않고 나눠 보내는 요청도 막는다
                raise TooLarge
            return message

        async def fail(code: int, detail: str, **more: str) -> None:
            await JSONResponse({"detail": detail, "requestId": request_id}, code, more)(scope, receive, reply)

        size = headers.get(b"content-length", b"0")
        error: BaseException | None = None
        try:
            if not size.isdigit() or int(size) > limit:
                await fail(413, "요청이 너무 큽니다")
            elif _limited(f"{method} {path}", headers, (scope.get("client") or ("",))[0]):
                await fail(429, "요청이 너무 많아요. 잠시 뒤 다시 해 주세요", **{"Retry-After": "30"})
            else:
                await self.app(scope, body, reply)
        except TooLarge:
            if not sent:
                await fail(413, "요청이 너무 큽니다")
        except Exception as e:  # noqa: BLE001  어떤 오류든 화면이 읽을 수 있는 답을 준다
            error = e
            if sent:
                raise
            if _database_down(e):
                await fail(503, "잠깐 연결이 어려워요. 곧 다시 시도할게요", **{"Retry-After": "5"})
            else:
                await fail(500, "서버에서 문제가 생겼어요. 잠시 뒤 다시 해 주세요")
        finally:
            ms = int((time.monotonic() - started) * 1000)
            if path.startswith("/api/") or error or status >= 500:
                level = logging.ERROR if status >= 500 else logging.WARNING if ms > SLOW_MS else logging.INFO
                shape = getattr(scope.get("route"), "path", None) or "(없는 주소)"  # 학생이나 방 번호가 아니라 주소의 모양만
                log.log(level, json.dumps({"id": request_id, "method": method, "path": shape, "status": status, "ms": ms}, ensure_ascii=False), exc_info=error)
