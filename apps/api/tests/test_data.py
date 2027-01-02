"""서버가 화면의 JSON을 잃지 않고 그대로 주고받는지."""
import importlib.util
import json
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent

SCOPE = {"admission", "entryFrom", "entryTo"}  # 학번별 졸업 규칙을 고르려고 서버가 더한 항목


def without_scope(rule):
    assert SCOPE <= set(rule)
    return {k: v for k, v in rule.items() if k not in SCOPE}


def test_reference_equals_mock(client, mock):
    got = client.get("/api/reference").json()
    got["ruleSets"] = [without_scope(r) for r in got["ruleSets"]]
    for key, value in got.items():
        if key == "retired":
            assert value == {"courses": [], "programs": [], "jobs": []}
        elif key == "notices":  # 지금 화면이 읽을 수 있는 것만 준다. 전체는 /api/notices
            assert value == [n for n in mock[key] if n["due"] and n["kind"] in ("비교과", "공모전", "학사일정")] and value
        else:
            assert value == mock[key], key
    moved = {"exampleStudents", "seniorRoads", "mentors", "loungePosts", "schedule", "visits", "timetable", "peerRoads", "exampleFriends", "exampleLinks", "exampleRooms", "exampleShowcase", "alumni"}
    hidden = {"_meta", "unusedStreetSummaries", "peerSample"}
    assert set(mock) - set(got) == moved | hidden


def test_example_students_round_trip(client, mock, login):
    for original in mock["exampleStudents"]:
        auth = login(original["id"])
        got = client.get("/api/me", headers=auth).json()
        assert got["student"] == original
        saved = client.put("/api/me", headers=auth, json={"student": got["student"], "version": got["version"]})
        assert saved.status_code == 200, saved.text
        assert client.get("/api/me", headers=auth).json()["student"] == original


def test_edit_and_unknown_fields_survive(client, login):
    auth = login()
    me = client.get("/api/me", headers=auth).json()
    s = me["student"]
    s["newTopLevel"], s["profile"]["newField"], s["history"][0]["newField"] = {"a": 1}, "x", [1]
    s["history"].reverse()
    s["roadmaps"][0]["leaves"] = s["roadmaps"][0]["leaves"][1:] + [
        {"id": "l-new", "kind": "교과", "refId": "custom-1", "term": 5, "status": "planned"}]
    r = client.put("/api/me", headers=auth, json={"student": s, "version": me["version"], "settings": {"dark": True}})
    assert r.status_code == 200, r.text
    after = client.get("/api/me", headers=auth).json()
    assert after.pop("nickname") and after.pop("example") is True
    assert after == {"student": s, "settings": {"dark": True}, "version": me["version"] + 1}


def test_version_conflict(client, login):
    auth = login()
    me = client.get("/api/me", headers=auth).json()
    body = {"student": me["student"], "version": me["version"]}
    assert client.put("/api/me", headers=auth, json=body).status_code == 200
    stale = client.put("/api/me", headers=auth, json=body)
    assert stale.status_code == 409 and stale.json()["detail"]["version"] == me["version"] + 1


@pytest.mark.parametrize("change", [
    lambda s: s["profile"].update(currentTerm=0),
    lambda s: s["profile"].update(admission="기타"),
    lambda s: s["history"].append(dict(s["history"][0])),
    lambda s: s.update(points=-1),
])
def test_bad_save_is_rejected(client, login, change):
    auth = login()
    me = client.get("/api/me", headers=auth).json()
    change(me["student"])
    assert client.put("/api/me", headers=auth, json={"student": me["student"], "version": 1}).status_code == 422
    assert client.get("/api/me", headers=auth).json()["version"] == me["version"]


def test_signup_and_delete(client, mock):
    s = mock["exampleStudents"][0] | {"id": "s-abc"}
    made = client.post("/api/students", json={"student": s})
    assert made.status_code == 201, made.text
    auth = {"Authorization": f"Bearer {made.json()['token']}"}
    assert client.get("/api/me", headers=auth).json()["student"] == s
    assert client.post("/api/students", json={"student": s}).status_code == 409
    client.post("/api/visits", headers=auth, json={"screen": "/navi"})
    assert client.delete("/api/me", headers=auth).status_code == 204
    assert client.get("/api/me", headers=auth).status_code == 401


def test_left_out_fields_get_defaults(client, mock):
    """꼭 필요한 칸만 보내도 저장된다. 빠진 공개 범위는 비공개로 본다."""
    s = mock["exampleStudents"][0] | {"id": "s-short"}
    for key in ("shareScope", "persona", "tagline"):
        s.pop(key, None)
    s["roadmaps"] = [{"id": "r1", "name": "계획", "leaves": []}]
    made = client.post("/api/students", json={"student": s})
    assert made.status_code == 201, made.text
    auth = {"Authorization": f"Bearer {made.json()['token']}"}
    saved = client.put("/api/me", headers=auth, json={"student": s, "version": made.json()["version"]})
    assert saved.status_code == 200, saved.text
    got = client.get("/api/me", headers=auth).json()["student"]
    assert got["shareScope"] == "비공개"
    assert got["roadmaps"][0]["starred"] is False and got["roadmaps"][0]["future"] == {}
    client.delete("/api/me", headers=auth)


def test_filters(client, mock):
    first = client.get("/api/courses", params={"semester": 1, "track": "kic"}).json()
    want = {c["id"] for c in mock["courses"] if "kic" in c["tracks"] and 1 in c.get("byTrack", {}).get("kic", c)["terms"]}
    assert first["source"] == "expected"
    assert want and {c["id"] for c in first["items"]} == want
    assert client.get("/api/courses", params={"semester": 3}).status_code == 422
    jobs = client.get("/api/jobs", params={"chip": "curate"}).json()["items"]
    assert {j["id"] for j in jobs} == {j["id"] for j in mock["jobs"] if any(t["chip"] == "curate" for t in j["tasks"])}
    rule = client.get("/api/rule-sets/match", params={"admission": "편입", "entry_year": 2025}).json()
    assert without_scope(rule) == next(r for r in mock["ruleSets"] if r["id"] == "transfer")
    assert client.get("/api/rule-sets/match", params={"admission": "신입", "entry_year": 2010}).status_code == 404


def test_course_in_third_track(client, mock):
    """화면의 공유트랙 칸은 하나뿐이라 셋째 트랙부터는 tracks로만 찾을 수 있다."""
    third = next(c for c in mock["courses"] if len(c["tracks"]) > 2 and "byTrack" in c)
    track = third["tracks"][2]
    assert track not in (third["track"], third.get("sharedTrack"))
    got = {c["id"]: c for c in client.get("/api/courses", params={"track": track}).json()["items"]}
    assert got[third["id"]]["category"] == third["byTrack"][track]["category"]
    basic = client.get("/api/courses", params={"track": track, "category": "전공기초"}).json()["items"]
    assert basic and all(c["category"] == "전공기초" and track in c["tracks"] for c in basic)


def test_track_programs(client, mock):
    items = client.get("/api/track-programs", params={"track": "kic"}).json()["items"]
    assert items and items == [p for p in mock["trackPrograms"] if "kic" in p["tracks"]]
    names = {p["name"] for p in client.get("/api/programs").json()["items"]}
    assert not names & {p["name"] for p in items}


def test_portal_programs(client, mock):
    items = {p["id"]: p for p in client.get("/api/programs").json()["items"] if p.get("url")}
    assert len(items) == 17 and items["hsp-14287"]["points"] == 80 and items["hsp-14019"]["terms"] == [2]
    for p in [*items.values(), *(p for p in mock["trackPrograms"] if p.get("url"))]:
        assert p["apply"][0] <= p["apply"][1] and p["run"][0] <= p["run"][1] and "sample" not in p, p["name"]
    assert not any("외국인" in p["name"] or "폭력예방" in p["name"] for p in items.values())


def test_reference_is_compressed(client):
    small = client.get("/api/reference")
    plain = client.get("/api/reference", headers={"Accept-Encoding": "identity"})
    assert small.headers["content-encoding"] == "gzip" and "content-encoding" not in plain.headers
    assert small.json() == plain.json()


def test_real_data_is_consistent(mock):
    """실제 교육과정으로 바꾼 데이터의 앞뒤가 맞는지."""
    tracks, courses = {t["id"] for t in mock["tracks"]}, {c["id"]: c for c in mock["courses"]}
    chips = {c["id"] for c in mock["chips"]}
    catalog = {t["appId"] for c in mock["majorCatalog"] for u in c["units"] for t in u["tracks"] if t.get("appId")}
    assert catalog == tracks and len(courses) == len(mock["courses"])
    assert {t["college"] for t in mock["tracks"]} <= {*mock["colleges"], "상상력인재학부"}
    for c in courses.values():
        assert set(c["tracks"]) <= tracks and [c["track"], c.get("sharedTrack")][: len(c["tracks"][:2])] == (c["tracks"][:2] or [])
        assert {x["chip"] for x in c["chips"]} <= chips and abs(sum(x["w"] for x in c["chips"]) - 1) < 0.02, c["name"]
        assert c["terms"] and 1 <= c["grade"] <= 4 and len(c["id"]) <= 60
    for t in tracks:
        mine = [c.get("byTrack", {}).get(t, c)["category"] for c in courses.values() if t in c["tracks"]]
        assert len(mine) >= 11 and "전공기초" in mine, t
    assert all(set(j["tracks"]) <= tracks for j in mock["jobs"])
    known = {*courses, *(x["id"] for k in ("programs", "outsideItems", "systemItems") for x in mock[k])}
    used = [x["refId"] for r in mock["seniorRoads"] for x in r["leaves"]]
    for s in mock["exampleStudents"]:
        used += [x["refId"] for x in s["history"] + [leaf for r in s["roadmaps"] for leaf in r["leaves"]]]
    assert {u for u in used if not u.startswith(("custom-", "prior-", "mini-"))} <= known


# ---------------------------------------------------------------- 추천용 꼬리표


def _script(name: str):
    spec = importlib.util.spec_from_file_location(name, ROOT / "scripts" / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_every_item_is_tagged(mock):
    """학교 자료가 바뀌었는데 꼬리표를 다시 붙이지 않았으면 여기서 걸린다."""
    tag, core = _script("tag_items"), _script("pick_core")
    tags, chips = json.loads(tag.TAGS.read_text(encoding="utf-8")), {c["id"] for c in mock["chips"]}
    items = tag.collect(mock)
    assert not items.keys() - tags.keys()
    for key in items:
        t = tags[key]
        assert 1 <= len(t["chips"]) <= 3 and {x["chip"] for x in t["chips"]} <= chips and abs(sum(x["w"] for x in t["chips"]) - 1) < .03, key
    picked = json.loads(core.OUT.read_text(encoding="utf-8"))
    assert picked.keys() == core.collect(mock).keys() == {j["id"] for j in mock["jobs"]}
    for key, (_, names) in core.collect(mock).items():
        assert set(picked[key]["courses"]) <= set(names), key


def test_votes_are_merged():
    tag, core = _script("tag_items"), _script("pick_core")
    vote = lambda related, **work: {"related": related, "work": [{"chip": k, "share": v} for k, v in work.items()]}  # noqa: E731
    assert tag.merge([vote(True, data=6, make=4), vote(True, data=10), vote(False, data=7, make=3)], {"data": 1, "make": 1}) == {
        "chips": [{"chip": "data", "w": .77}, {"chip": "make", "w": .23}], "related": True, "by": "ai"}
    assert tag.merge([vote(False, data=10), vote(False, make=10), vote(True, plan=10)], {"data": 1, "make": 1, "plan": 1})["unsure"]  # 셋이 다 다르면 사람이 본다
    assert core.merge([[2, 0, 9], [0, 2], [0, 1, 99]], ["가", "나", "다", "라"]) == ["가", "다"]  # 없는 번호와 한 번만 나온 것은 버린다
