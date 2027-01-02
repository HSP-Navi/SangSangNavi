"""새 화면(2026-12-30, 메인 화면)의 '홈'과 '나': 진로검사, 계획 견주기, 추천 시간표, 화면 모양 데이터, 관리자 현황."""
import datetime as dt
import time

import pytest

from app.routers import me

COLORS = ("green", "blue", "purple", "rose", "orange", "yellow")


@pytest.fixture(autouse=True)
def day(monkeypatch):
    monkeypatch.setattr(me, "today", lambda: dt.date(2026, 12, 30))


# ---------------------------------------------------------------- 진로검사


def test_aptitude(client, login, mock):
    h = login("jiwoo")
    assert client.get("/api/me/aptitude", headers=h).json()["aptitude"] is None
    before = client.get("/api/me", headers=h).json()
    answers = {q["id"]: 5 if q["color"] == "blue" else 3 if q["color"] == "yellow" else 1 for q in mock["aptitudeQuestions"]}
    r = client.post("/api/me/aptitude", headers=h, json={"answers": answers}).json()
    assert [t["name"] for t in r["types"]][:2] == ["탐구형", "관습형"] and [t["score"] for t in r["types"]][:3] == [1, 0.5, 0]
    fields = {j["id"]: j["field"] for j in mock["jobs"]}
    assert len(r["jobs"]) == 6 and fields[r["jobs"][0]["id"]] in ("blue", "yellow") and any(j["myTrack"] for j in r["jobs"])
    now = client.get("/api/me", headers=h).json()
    assert now["student"]["aptitude"]["scores"]["blue"] == 1 and now["version"] == r["version"] == before["version"] + 1
    assert now["student"] == before["student"] | {"aptitude": now["student"]["aptitude"]}  # 검사 결과 말고는 그대로
    stale = client.put("/api/me", headers=h, json={"student": before["student"], "version": before["version"]})
    assert stale.status_code == 409  # 검사 전에 받은 데이터로 덮어쓰지 못한다
    assert client.put("/api/me", headers=h, json={"student": now["student"], "version": now["version"]}).status_code == 200
    assert client.get("/api/me/aptitude", headers=h).json()["types"][0]["color"] == "blue"
    assert client.delete("/api/me/aptitude", headers=h).json()["aptitude"] is None


def test_aptitude_needs_every_answer(client, login, mock):
    h = login("jiwoo")
    full = {q["id"]: 3 for q in mock["aptitudeQuestions"]}
    for bad in ({}, {"q1": 5}, full | {"q99": 1}, full | {"q1": 6}):
        assert client.post("/api/me/aptitude", headers=h, json={"answers": bad}).status_code == 422


def test_aptitude_scores_from_elsewhere(client, login):
    """고용24 결과처럼 이미 받은 점수(0~100)를 적어 넣는다."""
    h = login("minseo")
    full = {c: 20 + n * 10 for n, c in enumerate(COLORS)}
    r = client.post("/api/me/aptitude", headers=h, json={"scores": full}).json()
    assert r["aptitude"]["scores"] == {c: v / 100 for c, v in full.items()} and r["types"][0]["color"] == list(COLORS)[-1]
    for bad in ({"scores": full | {"blue": 101}}, {"scores": {"blue": 50}}, {}, {"scores": full, "answers": {}}):
        assert client.post("/api/me/aptitude", headers=h, json=bad).status_code == 422


def test_aptitude_only_helps_students_with_few_records(client, mock):
    base = next(s for s in mock["exampleStudents"] if s["id"] == "jiwoo") | {"persona": None}
    why = {}
    for ident, experiences in (("few", []), ("many", base["experiences"])):
        s = base | {"id": ident, "experiences": experiences, "aptitude": {"scores": {c: 1 if c == "blue" else 0 for c in COLORS}}}
        r = client.post("/api/students", json={"student": s}).json()
        items = client.get("/api/me/alerts", headers={"Authorization": f"Bearer {r['token']}"}).json()["items"]
        why[ident] = [w for i in items for w in i["why"] if "진로검사" in w]
    assert why["few"] and not why["many"]


# ---------------------------------------------------------------- 계획 견주기


def test_compare_plans(client, login, mock):
    items = client.get("/api/me/plans", headers=login("jiwoo")).json()["items"]
    assert len(items) == 3 and [i["active"] for i in items] == [True, False, False]
    courses = {c["id"]: c for c in mock["courses"]}
    s = next(s for s in mock["exampleStudents"] if s["id"] == "jiwoo")
    taken = {x["refId"] for x in s["history"] + s["roadmaps"][0]["leaves"] if x["refId"] in courses}
    first = items[0]
    assert first["credits"]["total"] == {"have": sum(courses[i]["credits"] for i in taken), "need": 130}
    parts = sum(v["have"] for k, v in first["credits"].items() if k != "total")
    assert parts == first["credits"]["total"]["have"] == sum(t["credits"] for t in first["terms"])
    assert {t["state"] for t in first["tasks"]} <= {"done", "planned", "missing"} and first["ready"] <= first["readyWithPlan"] <= 1.001
    assert first["points"]["need"] == 800 and first["onlyHere"] == []
    assert items[1]["sameAsActive"] + len(items[1]["onlyHere"]) == len(s["roadmaps"][1]["leaves"])
    assert items[2]["track1"] == "bigdata" and items[2]["terms"] != first["terms"]  # 트랙 순서를 바꾼 계획


def test_compare_counts_courses_written_by_hand(client, login):
    """성적표에서 읽었지만 목록에 없는 과목도 학점에 들어간다."""
    h = login("jiwoo")
    was = client.get("/api/me/plans", headers=h).json()["items"][0]["credits"]
    me = client.get("/api/me", headers=h).json()
    st = me["student"]
    st["ownCourses"] = [{"name": "옛 전공", "credits": 3, "category": "전공선택", "tr": "빅데이터트랙"}, {"name": "옛 교양", "credits": 2, "category": "선택필수교양"}, {"name": "동아리", "credits": 0}]
    st["history"] += [{"id": f"x{i}", "term": 2, "kind": "교과", "refId": f"custom-{n}", "status": "done", "customName": n} for i, n in enumerate(("옛 전공", "옛 교양", "동아리"))]
    assert client.put("/api/me", headers=h, json={"student": st, "version": me["version"]}).status_code == 200
    now = client.get("/api/me/plans", headers=h).json()["items"][0]["credits"]
    assert {k: now[k]["have"] - was[k]["have"] for k in now} == {k: {"total": 5, "track2": 3, "liberal": 2}.get(k, 0) for k in now}


def test_transfer_students_start_with_recognized_credits(client, login, mock):
    s = next(s for s in mock["exampleStudents"] if s["profile"]["admission"] == "편입")
    items = client.get("/api/me/plans", headers=login(s["id"])).json()["items"]
    assert items[0]["credits"]["total"]["have"] >= sum(s["profile"]["otherCredits"].values()) and items[0]["points"]["need"] == 400
    r = client.get("/api/rule-sets/match", params={"admission": "학사편입", "entry_year": 2026}).json()
    assert r["totalCredits"] == 65 and r["pointsNeed"] == 400


# ---------------------------------------------------------------- 추천 시간표


def clash(items):
    slots = [(x["day"], x["start"], x["end"]) for i in items for x in i["slots"]]
    return any(a[0] == b[0] and a[1] < b[2] and b[1] < a[2] for n, a in enumerate(slots) for b in slots[n + 1:])


@pytest.mark.parametrize("mode", ["goal", "grad", "free"])
def test_suggested_timetable_works_for_everyone(client, login, mock, mode):
    courses = {c["id"]: c for c in mock["courses"]}
    for s in mock["exampleStudents"]:
        for ask in ({}, {"year": 2026, "semester": 2}):
            t0 = time.perf_counter()
            r = client.post("/api/me/timetable/suggest", headers=login(s["id"]), json={"mode": mode} | ask).json()
            assert time.perf_counter() - t0 < 3
            assert not clash(r["items"]) and 9 <= r["credits"] <= 17, (s["id"], ask, r["credits"])
            assert r["credits"] == sum(courses[i["refId"]]["credits"] for i in r["items"])
            done = {h["refId"] for h in s["history"] if h["status"] in ("done", "doing")}
            assert not done & {i["refId"] for i in r["items"]} and all(i["why"] for i in r["items"])
            days = [(x["day"], x["start"]) for i in r["items"] for x in i["slots"]]
            if s["profile"]["dayNight"] == "주간":
                assert all(d in "월화수목금" and at < "18:00" for d, at in days)
            if mode == "free" and not r["relaxed"]:
                assert "금" in r["freeDays"]


def test_suggest_options(client, login, mock):
    h = login("jiwoo")
    ask = lambda **b: client.post("/api/me/timetable/suggest", headers=h, json=b)  # noqa: E731
    base = ask().json()
    assert (base["year"], base["semester"], base["term"]) == (2027, 1, 5) and base["sample"]
    planned = {x["refId"] for x in next(s for s in mock["exampleStudents"] if s["id"] == "jiwoo")["roadmaps"][0]["leaves"] if x["term"] == 5}
    assert planned <= {i["refId"] for i in base["items"]}  # 담아 둔 과목은 먼저 넣는다
    gone = base["items"][0]["refId"]
    without = ask(exclude=[gone]).json()
    assert gone not in {i["refId"] for i in without["items"]}
    want = next(s["courseId"] for s in mock["timetable"] if (s["year"], s["semester"]) == (2027, 1) and s.get("day") == "월" and s["start"] < "18:00"
                and s["courseId"] not in {i["refId"] for i in base["items"]} and s["courseId"].startswith("GEN"))
    done = {x["refId"] for x in next(s for s in mock["exampleStudents"] if s["id"] == "jiwoo")["history"]}
    if want not in done:
        assert want in {i["refId"] for i in ask(include=[want]).json()["items"]}
    assert ask(include=["없는과목"]).json()["left"] == [{"refId": "없는과목", "name": "없는과목"}]
    assert ask(credits=6).json()["credits"] <= 6 and ask(year=2027).status_code == 422
    assert ask(year=2030, semester=1).json()["items"] == []


# ---------------------------------------------------------------- 화면 모양 데이터


def test_screen_constants(client, mock):
    r = client.get("/api/screen").json()  # 로그인하지 않아도 누구에게나 같은 내용
    columns = r["columns"]
    for key in ("courses", "programs", "outside", "system"):
        assert r[key] and all(len(row) == len(columns[key]) for row in r[key]), key
    codes = set(r["W"])
    assert codes == {"m1", "m2", "m3", "d1", "d2", "d3", "s1", "s2", "s3", "w1", "w2", "w3", "l1", "l2", "l3", "o1", "o2", "o3"}
    assert all(set(c[5].split()) <= codes and c[5] for c in r["courses"])
    jobs = set(r["J"])
    assert jobs == set(r["JD"]) == set(r["JT"]) == set(r["PREP"]) == set(r["CJ"]) == set(r["jobIds"]) and not any("," in j for j in jobs)
    assert {x.strip("!") for v in r["CJ"].values() for x in v.split()} <= set(r["CERT"]) and "cpa" in r["CJ"]["회계사"]
    assert all(len(v) == 3 and all(v) for v in r["PREP"].values())  # 직업마다 지금, 졸업 전, 지원할 때
    assert len(r["TRACK"]) == 56 and len(r["tracks"]) == 56 and not any("," in t[1] for t in r["tracks"])
    known = {c["id"]: c for c in mock["courses"]}
    for c in r["courses"]:
        assert all(0 <= t < 49 and 0 <= k < 3 and 1 <= g <= 4 for t, k, g in c[8]) and {r["tracks"][t][0] for t, _, _ in c[8]} == set(known[c[0]]["tracks"])
        assert (c[6] >= 0) <= (c[3] == 4) and all(p in known for p in c[7])
    assert r["RULES"]["new"]["need"] == 130 and r["RULES"]["gen"]["base"] == 65 and r["RULES"]["bac"]["need"] == 65
    assert {n for n, _ in r["RULE"]} == {x[1] for x in r["system"]}


def test_screen_ranking_hints(client, mock):
    """추천 순서를 정할 때 쓰는 값: 직업과 무관한 것, 활동이 어울리는 분야, 직업마다 핵심 과목."""
    r = client.get("/api/screen").json()
    names = {x[1] for k in ("courses", "programs", "outside") for x in r[k]}
    fields = {f["id"] for f in mock["interestFields"]}
    assert "학습법워크숍" in r["general"] and "지역 구술 기록단" not in r["general"] and set(r["general"]) <= names
    assert set(r["fields"]) <= names and all(v and set(v.split()) <= fields for v in r["fields"].values())
    assert set(r["jobFields"]) == set(r["jobCourses"]) == set(r["J"]) and all(v and set(v.split()) <= fields for v in r["jobFields"].values())
    core = {j: [r["courses"][i][1] for i in v] for j, v in r["jobCourses"].items()}
    assert all(4 <= len(v) <= 12 and len(set(v)) == len(v) for v in core.values())
    assert "회계원리" in core["회계사"] and "금융시장론" in core["펀드매니저"]
    at = {t[1]: i for i, t in enumerate(r["tracks"])}
    for job, rows in r["jobCourses"].items():  # 핵심 과목은 그 직업의 트랙에서만 고른다
        same = {c[1]: set() for c in r["courses"]}
        for c in r["courses"]:
            same[c[1]] |= {t for t, _, _ in c[8]}
        assert all(same[r["courses"][i][1]] & {at[t] for t in r["JT"][job].split(",")} for i in rows), job


def test_screen_timetable_matches_sections(client, mock, monkeypatch):
    r = client.get("/api/screen").json()
    assert r["terms"] == {"now": [2026, 2], "next": [2027, 1]} and r["sections"]["2027-1"]["sample"] and not r["sections"]["2026-2"]["sample"]
    rows = {(s["courseId"], s["section"]) for s in mock["timetable"] if (s["year"], s["semester"]) == (2026, 2)}
    got = {(r["courses"][s[0]][0], s[1]) for s in r["sections"]["2026-2"]["list"]}
    assert got == rows
    assert all(0 <= d < 7 and 0 < a < b <= 24 * 60 and 0 <= m < len(r["rooms"]) for s in r["sections"]["2026-2"]["list"] for d, a, b, m in s[4])
    monkeypatch.setattr(me, "today", lambda: dt.date(2027, 3, 2))  # 학기가 바뀌면 함께 바뀐다
    assert client.get("/api/screen").json()["terms"] == {"now": [2027, 1], "next": [2027, 2]}


def test_screen_people_and_notices(client, mock):
    r = client.get("/api/screen").json()
    names = {x[1] for k in ("courses", "programs", "outside", "system") for x in r[k]}
    assert len(r["alumni"]) == 10 and all(n in names for a in r["alumni"] for _, items in a["p"] for n in items)
    assert all(a["j"] in r["J"] and len(a["tr"]) == 2 for a in r["alumni"])
    days = [n["d"] for n in r["notices"]]
    assert days == sorted(days, reverse=True) and len(days) == len(mock["notices"])
    assert {n["k"] for n in r["notices"]} <= {"학사", "졸업", "장학", "채용·인턴", "교육·행사"} and {n["b"] for n in r["notices"]} == {"sch", "cse", "mec", "ind", "hsp"}
    assert all(n["u"].startswith("http") for n in r["notices"] if n["b"] != "hsp") and any(n["m"].get("j") for n in r["notices"])


# ---------------------------------------------------------------- 관리자


def test_overview(client, admin, login):
    assert client.get("/api/admin/overview", headers=admin).json()["students"] == 0
    r = client.get("/api/admin/overview", headers=admin, params={"examples": True}).json()
    assert r["students"] == sum(r["stages"].values()) == sum(r["plansPerStudent"].values()) == sum(r["grades"].values()) == 24
    assert r["destinations"][0]["count"] >= 1 and all(d["name"] != d["id"] for d in r["destinations"] + r["tracks"])
    assert client.get("/api/admin/overview", headers=login("jiwoo")).status_code == 403
