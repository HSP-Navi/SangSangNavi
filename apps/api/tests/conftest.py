import json
import os

# 앱을 불러오기 전에 정해야 한다. 개발 DB를 건드리지 않도록 테스트 DB는 따로 받는다.
URL = os.environ.get("TEST_DATABASE_URL", "sqlite://")
assert URL.startswith("sqlite") or URL.rsplit("/", 1)[-1].endswith("_test"), "테스트 DB 이름은 _test로 끝나야 합니다"
os.environ |= {"DATABASE_URL": URL, "ADMIN_PASSWORD": "test-pw", "LLM_PROVIDER": "none", "DEMO_MODE": "true",
               "SECRET_KEY": "test-secret", "OPENAI_API_KEY": "", "LLM_MODEL": "", "AI_TASKS": "", "AI_DAILY_LIMIT": "100", "AI_TOTAL_DAILY_LIMIT": "2000"}

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app import guard, migrate  # noqa: E402
from app.ai import providers  # noqa: E402
from app.config import settings  # noqa: E402
from app.db import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.routers import reference  # noqa: E402
from app.seed import seed, wipe  # noqa: E402

MOCK = json.loads(settings.mock_path.read_text(encoding="utf-8"))


@pytest.fixture
def mock():
    return json.loads(json.dumps(MOCK))


@pytest.fixture(scope="session")
def seeded():
    """시드는 한 번만 돌리고, 테스트마다 이때의 표 내용으로 되돌린다."""
    wipe()
    migrate.upgrade(engine)  # 실제 서버와 같은 길로 표를 만든다
    with SessionLocal() as db:
        seed(db, MOCK)
        return {t: [dict(r) for r in db.execute(t.select()).mappings()] for t in Base.metadata.sorted_tables}


@pytest.fixture
def client(seeded):
    reference._cache.clear()
    guard.counter.minute = 0
    with SessionLocal() as db:
        for table in reversed(Base.metadata.sorted_tables):
            db.execute(table.delete())
        for table, saved in seeded.items():
            if saved:
                db.execute(table.insert(), saved)
        db.commit()
    with TestClient(app) as c:
        yield c


@pytest.fixture
def db(client):
    with SessionLocal() as session:
        yield session


@pytest.fixture
def login(client):
    def go(student_id: str = "jiu") -> dict:
        token = client.post("/api/demo/login", json={"studentId": student_id}).json()["token"]
        return {"Authorization": f"Bearer {token}"}
    return go


@pytest.fixture
def admin(client):
    token = client.post("/api/admin/login", json={"password": "test-pw"}).json()["token"]
    return {"Authorization": f"Bearer {token}"}


class FakeProvider:
    """LLM 대신 정해 둔 답을 주고, 무엇을 받았는지 기억한다."""
    model = "fake"

    def __init__(self):
        self.reply, self.calls = {"text": "좋아요."}, []

    def complete(self, system, user, schema):
        self.calls.append(user)
        if isinstance(self.reply, Exception):
            raise self.reply
        return providers.Reply(self.reply, 10, 5)


@pytest.fixture
def llm(monkeypatch):
    fake = FakeProvider()
    monkeypatch.setattr(providers, "get_provider", lambda: fake)
    return fake
