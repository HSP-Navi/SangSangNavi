"""여러 시험이 함께 쓰는 것: 날짜 고정, 실제 학생 가입."""
import datetime as dt

import pytest

from app import chat
from app.routers import me


@pytest.fixture
def day(monkeypatch):
    """오늘이 며칠인지 정한다. 대화의 시각도 그날을 따라간다."""
    def go(value):
        when = dt.datetime.fromisoformat(value).replace(hour=12, tzinfo=chat.KST)
        monkeypatch.setattr(me, "today", lambda: when.date())
        monkeypatch.setattr(chat, "school_term", lambda _: me.school_term(when.date()))
    go("2026-12-30")
    return go


@pytest.fixture
def join_app(client, mock):
    """실제 학생으로 가입한다. 김지우와 같은 과목을 듣는다."""
    def go(ident, **more):
        base = next(s for s in mock["exampleStudents"] if s["id"] == "jiwoo")
        s = base | {"id": ident, "persona": None} | more
        s.pop("nickname", None) if "nickname" not in more else None
        s["profile"] = base["profile"] | {"name": "홍길동"} | more.get("profile", {})
        r = client.post("/api/students", json={"student": s})
        assert r.status_code == 201, r.text
        return {"Authorization": f"Bearer {r.json()['token']}"}
    return go
