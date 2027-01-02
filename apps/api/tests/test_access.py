"""권한, 공개 범위, 익명성."""
import base64
import json

from app.config import settings
from app.main import app


def test_every_private_path_needs_login(client):
    public = {"/api/reference", "/api/courses", "/api/programs", "/api/track-programs", "/api/jobs", "/api/rule-sets/match", "/api/health", "/api/live",
              "/api/timetable", "/api/notices",
              "/api/demo/students", "/api/demo/login", "/api/demo/start", "/api/screen", "/api/students", "/api/admin/login"}
    checked = 0
    for path, methods in app.openapi()["paths"].items():
        if path in public:
            continue
        for method in methods:
            url = path.format(road_id="x", mentor_id="x", post_id="x", task="job_reason", kind="courses", report_id=1,
                              schedule_id="x", comment_id="x", code="NABI-0000", key="f", friendship_id=1, alumni_id="s1", thread_id=1, message_id=1, card_id="x")
            assert client.request(method.upper(), url, json={}).status_code == 401, (method, path)
            checked += 1
    assert checked > 20


def test_student_token_cannot_use_admin(client, login, admin):
    assert client.get("/api/admin/students", headers=login()).status_code == 403
    assert client.get("/api/me", headers=admin).status_code == 403


def test_tampered_token(client, login):
    body, sig = login()["Authorization"][7:].split(".")
    data = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4))) | {"r": "admin"}
    forged = base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip("=")
    for token in (f"{forged}.{sig}", "x.y", "", "한글.값"):
        r = client.get("/api/admin/stats", headers={"Authorization": f"Bearer {token}".encode()})
        assert r.status_code == 401


def test_cannot_save_other_student(client, login):
    me = client.get("/api/me", headers=login("jiu")).json()
    other = next(i["id"] for i in client.get("/api/demo/students").json()["items"] if i["id"] != "jiu")
    assert client.put("/api/me", headers=login(other), json={"student": me["student"], "version": 1}).status_code == 403


def test_demo_off(client, monkeypatch):
    monkeypatch.setattr(settings, "demo_mode", False)
    assert client.get("/api/demo/students").json() == {"items": []}
    assert client.post("/api/demo/login", json={"studentId": "jiu"}).status_code == 404


def test_admin_password(client, monkeypatch):
    assert client.post("/api/admin/login", json={"password": "wrong"}).status_code == 401
    monkeypatch.setattr(settings, "admin_password", "")
    assert client.post("/api/admin/login", json={"password": ""}).status_code in (422, 503)


def test_admin_students_are_anonymous(client, admin, mock):
    got = client.get("/api/admin/students", headers=admin)
    assert got.json()["total"] == len(mock["exampleStudents"] + mock["exampleFriends"])
    for s, original in zip(got.json()["items"], mock["exampleStudents"] + mock["exampleFriends"], strict=True):
        assert s["profile"]["name"] == s["id"] != original["id"]
        assert not {"persona", "nickname", "portfolio"} & set(s)


def _share(client, auth, scope):
    me = client.get("/api/me", headers=auth).json()
    me["student"]["shareScope"] = scope
    client.put("/api/me", headers=auth, json={"student": me["student"], "version": me["version"]})
    return client.post("/api/roads", headers=auth, json={
        "roadmapId": me["student"]["roadmaps"][0]["id"], "title": "내 계획", "keywords": ["기록"], "story": ""})


def test_share_scope(client, login, mock):
    by_college = {}
    for s in mock["exampleStudents"]:
        by_college.setdefault(s["profile"]["college"], []).append(s["id"])
    owner = login("jiu")
    college = next(s for s in mock["exampleStudents"] if s["id"] == "jiu")["profile"]["college"]
    outsider = login(next(ids[0] for c, ids in by_college.items() if c != college))
    assert _share(client, owner, "비공개").status_code == 403
    road = _share(client, owner, "학과 안")
    assert road.status_code == 201, road.text
    rid = road.json()["id"]
    pub = lambda auth: {r["id"]: r for r in client.get("/api/shared", headers=auth).json()["published"]}  # noqa: E731
    assert pub(owner)[rid]["mine"] is True
    assert rid not in pub(outsider)
    assert client.post(f"/api/roads/{rid}/import", headers=outsider).status_code == 404
    assert _share(client, owner, "전체").json()["id"] == rid
    seen = pub(outsider)[rid]
    text = json.dumps(seen, ensure_ascii=False)
    assert seen["owner"] == "other" and seen["mine"] is False  # 화면이 재학생 계획인 줄은 알되 누구인지는 모르게
    assert "jiu" not in text and "지우" not in text and "grade" not in text
    assert client.post(f"/api/roads/{rid}/import", headers=outsider).json()["imports"] == 1
    assert client.delete(f"/api/roads/{rid}", headers=outsider).status_code == 404
    assert client.delete(f"/api/roads/{rid}", headers=owner).status_code == 204


def test_lounge_report_and_moderation(client, login, admin):
    a = login("jiu")
    post = client.post("/api/posts", headers=a, json={
        "track1": "kic", "track2": "lit", "tag": "질문", "title": "제목", "body": "본문"}).json()
    assert client.post(f"/api/posts/{post['id']}/comments", headers=a, json={"body": "댓글"}).json()["replies"] == 1
    for _ in range(2):
        assert client.post(f"/api/posts/{post['id']}/reports", headers=a, json={"reason": "광고·홍보"}).status_code == 204
    state = client.get("/api/admin/moderation", headers=admin).json()
    assert [r["postId"] for r in state["reports"]] == [post["id"]]
    client.patch("/api/admin/moderation", headers=admin, json={"hiddenPosts": [post["id"]], "roadBadges": {
        state["roads"][0]["id"]: "센터 추천"}})
    shared = client.get("/api/shared", headers=a).json()
    assert post["id"] not in {p["id"] for p in shared["posts"]}
    assert shared["seniorRoads"][0]["badge"] == "센터 추천"
    assert client.post(f"/api/posts/{post['id']}/comments", headers=a, json={"body": "댓글"}).status_code == 404
    client.delete(f"/api/admin/reports/{state['reports'][0]['id']}", headers=admin)
    assert client.get("/api/admin/moderation", headers=admin).json()["reports"] == []


def test_mentor_and_schedule(client, login, admin):
    a = login()
    mentor = client.get("/api/shared", headers=a).json()["mentors"][0]["id"]
    for _ in range(2):
        assert client.post(f"/api/mentors/{mentor}/request", headers=a).status_code == 204
    assert client.get("/api/shared", headers=a).json()["mentorRequests"] == [mentor]
    assert len(client.get("/api/admin/mentor-requests", headers=admin).json()["items"]) == 1
    client.patch("/api/admin/moderation", headers=admin, json={"mentorOff": [mentor]})
    assert mentor not in {m["id"] for m in client.get("/api/shared", headers=a).json()["mentors"]}
    made = client.post("/api/admin/schedule", headers=admin, json={"title": "수강신청", "from": "2027-02-10", "to": "2027-02-12"})
    assert made.status_code == 201 and made.json() in client.get("/api/shared", headers=a).json()["schedule"]
    for bad in ({"from": "2027-02-12", "to": "2027-02-10"}, {"from": "2027-02-30", "to": "2027-03-01"}):
        assert client.post("/api/admin/schedule", headers=admin, json={"title": "x"} | bad).status_code == 422
    assert client.delete(f"/api/admin/schedule/{made.json()['id']}", headers=admin).status_code == 204


def test_visits_once_a_day(client, login, admin):
    before = len(client.get("/api/admin/visits", headers=admin, params={"days": 1}).json()["items"])
    for _ in range(2):
        assert client.post("/api/visits", headers=login(), json={"screen": "/test"}).status_code == 204
    assert len(client.get("/api/admin/visits", headers=admin, params={"days": 1}).json()["items"]) == before + 1
