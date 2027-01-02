"""서버가 튼튼한지: 잘못된 요청, 몰리는 요청, DB 장애, 표 구조, 학교 자료 갈아 끼우기."""
import json
import logging
import time

import pytest
from sqlalchemy import create_engine, inspect, select
from sqlalchemy.exc import OperationalError

from app import guard, migrate, seed
from app.config import settings
from app.db import SessionLocal, engine
from app.models import Course, History, RoomMessage, Section, Student
from app.routers import rooms


def test_every_answer_has_safe_headers(client):
    for path in ("/api/live", "/api/me", "/"):
        h = client.get(path).headers
        assert h["x-content-type-options"] == "nosniff" and h["x-frame-options"] == "DENY" and len(h["x-request-id"]) == 12
        assert "script-src 'self'" in h["content-security-policy"] and "unsafe-eval" not in h["content-security-policy"].replace("wasm-unsafe-eval", "")
    assert client.get("/api/me").headers["cache-control"] == "no-store"


def test_too_big(client, login):
    auth = login()
    assert client.put("/api/me", headers=auth, content=b"x" * (guard.MAX_BODY + 1)).status_code == 413
    pieces = (b"[" + b"1," * 50000 for _ in range(20))  # 크기를 알리지 않고 나눠 보내기
    got = client.put("/api/me", headers=auth | {"Content-Type": "application/json"}, content=pieces)
    assert got.status_code == 413 and "너무" in got.json()["detail"]


def test_rate_limit(client, login, monkeypatch):
    now = time.time()
    monkeypatch.setattr(time, "time", lambda: now)  # 1분마다 새로 세므로, 도중에 분이 바뀌지 않게 멈춰 둔다
    for _ in range(10):
        assert client.post("/api/admin/login", json={"password": ""}).status_code in (401, 422)
    r = client.post("/api/admin/login", json={"password": "test-pw"})
    assert r.status_code == 429 and r.headers["retry-after"] and "잠시" in r.json()["detail"]
    a, b = login("jiu"), {"Authorization": "Bearer other"}
    for _ in range(240):
        client.post("/api/visits", headers=a, json={"screen": "map"})
    assert client.post("/api/visits", headers=a, json={"screen": "map"}).status_code == 429
    assert client.get("/api/me", headers=a).status_code == 200  # 읽기는 아직 된다
    assert client.post("/api/visits", headers=b, json={"screen": "map"}).status_code == 401  # 다른 사람은 막히지 않는다


@pytest.mark.parametrize("error, code", [(RuntimeError("비밀 학번 2400000"), 500), (OperationalError("select", {}, Exception("connection refused")), 503)])
def test_any_error_gets_a_plain_answer(client, login, monkeypatch, caplog, error, code):
    def boom(*_):
        raise error
    monkeypatch.setattr(rooms.chat, "summaries", boom)
    with caplog.at_level(logging.INFO, "navi.request"):
        r = client.get("/api/rooms", headers=login())
    assert r.status_code == code and set(r.json()) == {"detail", "requestId"} and "2400000" not in r.text
    line = next(json.loads(x.getMessage()) for x in caplog.records if x.name == "navi.request" and r.json()["requestId"] in x.getMessage())
    assert line["path"] == "/api/rooms" and line["status"] == code
    assert client.get("/api/live").status_code == 200


def test_log_has_no_ids(client, login, caplog):
    with caplog.at_level(logging.INFO, "navi.request"):
        client.get("/api/rooms/c:V020010", headers=login("jiu"))
    lines = " ".join(r.getMessage() for r in caplog.records if r.name.startswith("navi"))
    assert "/api/rooms/{key}" in lines and "V020010" not in lines and "jiu" not in lines


def test_migrations_build_the_same_tables(tmp_path, client):
    """마이그레이션만으로 만든 DB가 models.py와 같다. models.py만 고치고 단계를 안 만들면 여기서 걸린다."""
    fresh = create_engine(f"sqlite:///{tmp_path}/new.db")
    migrate.upgrade(fresh)
    assert migrate.current(fresh) == migrate.head()
    assert migrate.differences(fresh) == []
    migrate.upgrade(fresh)  # 다시 불러도 괜찮다
    assert len(inspect(fresh).get_table_names()) > 35


def test_refresh_keeps_students(client, login, mock):
    auth = login()
    before = client.get("/api/me", headers=auth).json()
    client.put("/api/rooms/f/me", headers=auth, json={"anon": True})
    client.post("/api/rooms/f/messages", headers=auth, json={"body": "남아 있어야 해요"})
    etag = client.get("/api/screen", headers=auth).headers["etag"]
    mock["courses"][0]["name"] = "이름이 바뀐 과목"
    with SessionLocal() as db:
        people, sections = db.query(Student).count(), db.query(Section).count()
        seed.refresh(db, mock)
        assert db.get(Course, mock["courses"][0]["id"]).name == "이름이 바뀐 과목"
        assert (db.query(Student).count(), db.query(Section).count()) == (people, sections)
        assert db.query(History).count() and db.scalar(select(RoomMessage).where(RoomMessage.body == "남아 있어야 해요"))
    assert client.get("/api/me", headers=auth).json() == before
    assert client.get("/api/screen", headers=auth).headers["etag"] != etag


def test_refresh_is_all_or_nothing(client, mock):
    del mock["programs"][-1]["chips"]
    with SessionLocal() as db, pytest.raises(KeyError):
        seed.refresh(db, mock)
    with SessionLocal() as db:
        assert db.query(Course).count() == len(mock["courses"])


@pytest.mark.skipif(engine.dialect.name != "postgresql", reason="PostgreSQL에서만")
def test_slow_query_is_cut(db):
    from sqlalchemy import text
    db.execute(text("set statement_timeout = 200"))
    with pytest.raises(OperationalError):
        db.execute(text("select pg_sleep(2)"))
    db.rollback()


def test_defaults_are_safe():
    assert settings.rate_limit
