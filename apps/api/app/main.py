import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session

from . import migrate
from .config import ROOT, settings
from .db import Base, engine, get_db
from .guard import Guard
from .rag.index import get_index
from .routers import admin, ai, friends, me, mentoring, reference, rooms, screen, together

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
for noisy in ("httpx", "httpx2", "alembic"):
    logging.getLogger(noisy).setLevel(logging.WARNING)


@asynccontextmanager
async def lifespan(_: FastAPI):
    if not settings.demo_mode and settings.secret_key == "dev-only-change-me":
        raise RuntimeError("배포할 때는 SECRET_KEY를 바꿔야 합니다")
    if engine.dialect.name == "sqlite":  # 테스트
        Base.metadata.create_all(engine)
    elif migrate.current() != migrate.head():
        raise RuntimeError("DB 구조가 코드와 다릅니다. python -m app.migrate 를 먼저 실행하세요")
    get_index()
    yield


app = FastAPI(title="상상나비게이션 API", version="0.1.0", lifespan=lifespan)


app.add_middleware(CORSMiddleware, allow_origins=[o.strip() for o in settings.cors_origins.split(",") if o.strip()],
                   allow_methods=["*"], allow_headers=["Authorization", "Content-Type"])
app.add_middleware(GZipMiddleware, minimum_size=2000, compresslevel=6)
app.add_middleware(Guard)  # 마지막에 더한 것이 가장 바깥이다
for r in (reference.router, me.router, together.router, friends.router, rooms.router, mentoring.router, screen.router, ai.router, admin.login_router, admin.router):
    app.include_router(r)


@app.get("/api/live", tags=["상태"])
def live() -> dict:
    """프로세스가 살아 있는지. DB는 보지 않는다."""
    return {"ok": True}


@app.get("/api/health", tags=["상태"])
def health(db: Session = Depends(get_db)) -> dict:
    db.execute(text("select 1"))
    return {"ok": True, "ai": settings.llm_provider, "regulations": len(get_index().chunks)}


class Web(StaticFiles):
    """화면 파일. assets/ 안의 것은 내용이 바뀌면 이름도 바뀌므로 오래 갖고 있게 하고, 나머지는 쓰기 전에 바뀌었는지 늘 물어보게 한다(안 바뀌었으면 304)."""

    async def get_response(self, path, scope):
        response = await super().get_response(path, scope)
        kept = path.startswith("assets/") and response.status_code in (200, 304)
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable" if kept else "no-cache"
        return response


if (ROOT / "web").is_dir():  # 팀 저장소의 화면을 빌드한 것. API 주소를 모두 등록한 뒤에 붙인다
    app.mount("/", Web(directory=ROOT / "web", html=True), name="web")
