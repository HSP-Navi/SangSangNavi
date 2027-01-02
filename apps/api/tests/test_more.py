"""새 화면(2026-12-30)과 2차 회의에서 정한 기능: 시간표, 알리미, 또래 통계, 센터 추천 계획, 고민 단계."""
import datetime as dt
import io

import pytest
from openpyxl import Workbook

from app.models import Notice, Student
from app.routers import me
from app.students import create_student

XLSX = "a.xlsx"


def book(sheet, rows):
    b = Workbook()
    b.active.title = sheet
    for row in rows:
        b.active.append(row)
    out = io.BytesIO()
    b.save(out)
    return out.getvalue()


def upload(client, admin, kind, content, **params):
    r = client.post(f"/api/admin/uploads/{kind}", headers=admin, params=params, files={"file": (XLSX, content)})
    assert r.status_code == 200, r.text
    return r.json()


@pytest.fixture
def day(monkeypatch):
    def go(value):
        monkeypatch.setattr(me, "today", lambda: dt.date.fromisoformat(value))
    go("2026-12-30")
    return go


# ---------------------------------------------------------------- 자료


def test_students_only_use_known_items(mock):
    known = {x["id"] for k in ("courses", "programs", "outsideItems", "systemItems") for x in mock[k]}
    jobs = {j["id"] for j in mock["jobs"]}
    for s in mock["exampleStudents"]:
        assert s["stage"] in ("none", "think", "set") and set(s["candidates"]) <= jobs
        refs = [h["refId"] for h in s["history"]] + [x["refId"] for r in s["roadmaps"] for x in r["leaves"]]
        assert set(refs) <= known, s["id"]
        for r in s["roadmaps"]:
            ids = [x["refId"] for x in r["leaves"] if x["kind"] == "교과"]
            assert len(ids) == len(set(ids))
    assert any(len(s["roadmaps"]) >= 3 for s in mock["exampleStudents"])
    for r in mock["peerRoads"]:
        assert {x["refId"] for x in r["leaves"]} <= known


def test_returning_student_graduates(mock):
    """휴학했던 학생의 대표 계획은 졸업 기준(130학점, 트랙마다 39, 교양 13·15·3)을 채우고, 학기에 맞는 과목만 있다."""
    s = next(s for s in mock["exampleStudents"] if s["id"] == "seoyeon")
    courses = {c["id"]: c for c in mock["courses"]}
    rows = [(x["term"], courses[x["refId"]]) for x in s["history"] + s["roadmaps"][0]["leaves"] if x["kind"] == "교과"]
    assert sum(c["credits"] for _, c in rows) >= 130
    total = lambda ok: sum(c["credits"] for _, c in rows if ok(c))  # noqa: E731
    first = lambda c: next((t for t in ("biz", "policy") if t in c["tracks"]), None)  # noqa: E731
    for track in ("biz", "policy"):
        assert total(lambda c: first(c) == track) >= 39
    for part in next(r for r in mock["ruleSets"] if r["id"] == "general")["liberalSplit"]:
        assert total(lambda c: c["category"] == part["category"]) >= part["need"]
    for term in range(1, 9):
        assert sum(c["credits"] for t, c in rows if t == term) <= 18
    for term, c in rows:
        view = c | c.get("byTrack", {}).get(first(c), {})
        assert (term - 1) % 2 + 1 in view["terms"] and view["grade"] <= (term + 1) // 2, c["name"]


# ---------------------------------------------------------------- 시간표


def test_timetable(client, mock):
    r = client.get("/api/timetable", params={"year": 2027, "semester": 1, "track": "web", "grade": 2}).json()
    assert r["sample"] and r["items"]
    courses = {c["id"]: c for c in mock["courses"]}
    for x in r["items"]:
        assert "web" in courses[x["courseId"]]["tracks"] and x["grade"] == 2 and x["start"] < x["end"]
    one = client.get("/api/timetable", params={"year": 2027, "semester": 1, "course": ["GEN0925"]}).json()["items"]
    assert len({x["section"] for x in one}) == 31 and all(x["sample"] for x in one)
    assert client.get("/api/timetable", params={"year": 2030, "semester": 1}).json() == {"year": 2030, "semester": 1, "sample": False, "items": []}


def test_timetable_from_school_book(client, mock):
    """2026학년도는 학교 책자의 실제 시간표다. 교시를 시각으로 바꾼 결과를 책자에서 눈으로 본 값과 맞춰 본다."""
    def slots(year, semester, course, section):
        r = client.get("/api/timetable", params={"year": year, "semester": semester, "course": [course]}).json()
        return r["sample"], [(x["day"], x["start"], x["end"], x.get("room")) for x in r["items"] if x["section"] == section]
    assert slots(2026, 2, "GEN0925", "A") == (False, [("화", "09:00", "11:50", "상상관 701")])  # 화1-3M
    assert slots(2026, 2, "REQ0311", "A")[1] == [("월", "13:30", "14:45", "상상관 606"), ("수", "10:30", "11:45", "상상관 606")]  # 월5M-6M 수2M-3M
    assert slots(2026, 2, "GEN0924", "A")[1] == [("화", "10:00", "11:50", "탐구관 402")]  # 화2-3M
    real = [r for r in mock["timetable"] if not r.get("sample")]
    assert {(r["year"], r["semester"]) for r in real} == {(2026, 1), (2026, 2)} and len(real) > 2000
    assert all("09:00" <= r["start"] < r["end"] <= "22:30" for r in real if "day" in r)
    assert all(r.get("online") or "day" in r or r["section"] for r in real)
    ahead = {(r["courseId"], r["section"], r.get("day"), r.get("start")) for r in mock["timetable"] if r["year"] == 2027}
    assert ahead == {(r["courseId"], r["section"], r.get("day"), r.get("start")) for r in real if r["semester"] == 1}


def test_opened_courses_follow_the_book(client, mock):
    r = client.get("/api/courses", params={"year": 2026, "semester": 2}).json()
    assert r["source"] == "official" and {c["id"] for c in r["items"]} == {c["id"] for c in mock["courses"] if "2026-2" in c.get("opened", [])}
    assert client.get("/api/courses", params={"year": 2027, "semester": 1}).json()["source"] == "expected"


def test_programs_are_mostly_real(mock):
    fake = [p for p in mock["programs"] if p.get("sample")]
    guide = [p for p in mock["programs"] if p.get("source") == "guide2026"]
    assert len(fake) == 6 and len(guide) > 120 and len({p["id"] for p in mock["programs"]}) == len(mock["programs"])
    assert len({p["name"] for p in mock["programs"]}) == len(mock["programs"])
    contest = next(p for p in mock["programs"] if p["id"] == "hsu-writing-contest")
    assert contest["points"] == 25 and contest["terms"] == [1] and "note" not in contest


def test_real_timetable_replaces_sample(client, admin):
    head = ["연도", "학기", "과목아이디", "과목명", "분반", "요일", "시작", "끝", "교수", "강의실"]
    ask = {"year": 2027, "semester": 1, "course": ["GEN0925"]}
    done = upload(client, admin, "timetable", book("시간표", [head, [2027, 1, "GEN0925", "", "A", "월", dt.time(9), "10:30", "김교수", "우촌관 101"],
                                                          [2027, 1, "GEN0925", "", "A", "수", "9:00", "10:30", None, None]]))
    assert done["applied"], done
    r = client.get("/api/timetable", params=ask).json()
    assert not r["sample"] and [(x["day"], x["start"], x["end"]) for x in r["items"]] == [("월", "09:00", "10:30"), ("수", "09:00", "10:30")]
    assert client.get("/api/timetable", params=ask | {"course": ["GEN0926"]}).json()["items"]  # 다른 과목은 그대로
    bad = upload(client, admin, "timetable", book("시간표", [head, [2027, 1, "GEN0925", "", "A", "일", "11시", "10:00"], [2027, 1, "없는과목", "", "A", "월", "13:00", "12:00"]]))
    assert not bad["applied"] and bad["errorCount"] == 4
    assert client.get("/api/timetable", params=ask).json() == r


def test_student_timetable_is_checked_and_shared(client, login):
    auth = login("jiu")
    got = client.get("/api/me", headers=auth).json()
    s = got["student"]
    s["timetable"] = {"2027-1": [{"refId": "GEN0925", "section": "B"}]}
    s["shareScope"] = "전체"
    assert client.put("/api/me", headers=auth, json={"student": s, "version": got["version"]}).status_code == 200
    body = {"roadmapId": s["roadmaps"][0]["id"], "title": "내 계획"}
    assert "timetable" not in client.post("/api/roads", headers=auth, json=body).json()
    road = client.post("/api/roads", headers=auth, json=body | {"withTimetable": True}).json()
    assert road["timetable"] == s["timetable"]
    s["timetable"] = {"내년 봄": []}
    assert client.put("/api/me", headers=auth, json={"student": s, "version": got["version"] + 1}).status_code == 422


# ---------------------------------------------------------------- 알리미


def test_alerts_explain_why(client, login, day, mock):
    r = client.get("/api/me/alerts", headers=login("dohyun")).json()
    assert r["items"] and all(x["why"] for x in r["items"])
    assert not any("why" in x for x in r["others"])
    for x in r["items"] + r["others"]:
        assert x["due"] is None or x["due"] >= "2026-12-30"
    tagged = {n["id"] for n in mock["notices"] if {"web", "ux"} & set(n["tracks"]) and (n["due"] or "9") >= "2026-12-30"}
    assert tagged <= {x["id"] for x in r["items"]}
    # 같은 공지라도 트랙이 없는 1학년에게는 다르게 나온다
    other = client.get("/api/me/alerts", headers=login("minseo")).json()
    assert {x["id"] for x in other["items"]} != {x["id"] for x in r["items"]}


def test_alerts_follow_plan_and_history(client, login, day, db, mock):
    jiu = next(s for s in mock["exampleStudents"] if s["id"] == "jiu")
    db.add(Notice(id="n-test", title="발표 클리닉 신청", kind="비교과", due="2027-01-10", chips=[], tracks=[], ref_id="o-cert", posted_at="2026-12-29", extra={}))
    db.add(Notice(id="n-done", title="이미 한 것", kind="비교과", due="2027-01-10", chips=[], tracks=[], ref_id=next(h["refId"] for h in jiu["history"] if h["kind"] == "비교과"), posted_at="2026-12-29", extra={}))
    db.add(Notice(id="n-old", title="마감 없는 옛 공지", kind="안내", due=None, chips=[], tracks=["kic"], posted_at="2026-10-01", extra={}))
    db.commit()
    r = client.get("/api/me/alerts", headers=login("jiu")).json()
    test = next(x for x in r["items"] if x["id"] == "n-test")
    assert test["why"] == ["계획에 담아 둔 활동이에요"] and test["daysLeft"] == 11
    planned = ["계획에 담아 둔 활동이에요" in x["why"] for x in r["items"]]
    assert planned == sorted(planned, reverse=True)  # 담아 둔 활동의 소식이 맨 앞
    assert not {"n-done", "n-old"} & {x["id"] for x in r["items"] + r["others"]}
    day("2027-01-11")
    assert "n-test" not in str(client.get("/api/me/alerts", headers=login("jiu")).json())


def test_schedule_matches_grade_and_leave(client, login, day):
    titles = lambda who: {x["title"]: x["why"] for x in client.get("/api/me/alerts", headers=login(who)).json()["schedule"]}  # noqa: E731
    seoyeon, junho = titles("seoyeon"), titles("junho")
    assert "3학년 수강신청" in seoyeon and "2학년 수강신청" not in seoyeon and "4학년 수강신청" not in seoyeon
    assert seoyeon["휴·복학 신청"] and not titles("jiu")["휴·복학 신청"]
    assert any("학위수여" in t for t in junho) and not any("학위수여" in t for t in seoyeon)


def test_notice_upload(client, admin):
    head = ["아이디", "제목", "종류", "마감일", "게시일", "주소", "게시판", "트랙", "업무"]
    row = ["n-new", "기록 공모전", "공모전", dt.date(2027, 2, 1), "2026-12-30", "https://example.com", "학과", "kic,lit", "curate"]
    assert upload(client, admin, "notices", book("공지", [head, row]))["applied"]
    assert [n["due"] for n in client.get("/api/notices", params={"kind": "공모전"}).json()["items"]] == ["2027-02-01"]
    assert "n-new" in [n["id"] for n in client.get("/api/reference").json()["notices"]]
    for col, value in ((3, "2월 1일"), (5, "javascript:alert(1)"), (7, "없는트랙"), (8, "없는칩")):
        bad = list(row)
        bad[col] = value
        assert upload(client, admin, "notices", book("공지", [head, bad]))["errorCount"] == 1


# ---------------------------------------------------------------- 또래 통계


def test_peers_sample_then_real(client, login, db, mock):
    ask = lambda **q: client.get("/api/peers", headers=login("jiu"), params=q).json()  # noqa: E731
    r = ask()
    assert r["track"] == "kic" and r["source"] == "sample" and r["items"] and max(r["items"].values()) <= r["total"]
    assert client.get("/api/peers").status_code == 401
    base = mock["exampleStudents"][0]
    for n in range(20):
        s = base | {"id": f"real-{n}", "history": [{"id": "a", "kind": "교과", "refId": "GEN0925", "term": 1, "status": "done"}]
                    + ([{"id": "b", "kind": "교과", "refId": "GEN0926", "term": 1, "status": "done"}] if n < 4 else [])}
        create_student(db, s)
    db.commit()
    assert db.query(Student).filter(~Student.is_example).count() == 20
    assert ask() == {"track": "kic", "source": "real", "total": 20, "items": {"GEN0925": 20}}  # 4명뿐인 과목은 숨긴다
    assert client.get("/api/peers", headers=login("minseo")).json()["track"] is None


# ---------------------------------------------------------------- 센터 추천 계획

PLAN = ["계획아이디", "계획이름", "1트랙", "2트랙", "관심직업", "소개", "학기", "구분", "항목아이디", "직접적은이름"]


def test_center_plans(client, admin, login):
    rows = [PLAN, ["plan-1", "기록 전문가", "kic", "lit", "archivist", "", 5, "교과", "P010119", ""],
            ["plan-1", "", "", "", "", "", 3, "교외활동", "o-cert", "컴퓨터활용능력 1급"], ["plan-2", "둘째", "web", "ux", "webdev", "소개글", 1, "교과", "GEN0925", ""]]
    done = upload(client, admin, "plans", book("추천 계획", rows))
    assert done["applied"] and done["counts"]["추천 계획"]["added"] == 2
    shared = client.get("/api/shared", headers=login()).json()
    first = shared["centerPlans"][0]
    assert first["id"] == "center-plan-1" and first["badge"] == "센터 추천" and first["keywords"] == ["기록물관리사", "센터 추천"]
    assert first["leaves"] == [{"term": 3, "kind": "교외활동", "refId": "o-cert", "customName": "컴퓨터활용능력 1급"}, {"term": 5, "kind": "교과", "refId": "P010119"}]
    assert sum(first["colorMix"].values()) == pytest.approx(1, abs=.03) and first["story"]
    # 내려받은 파일을 그대로 올려도 바뀌지 않는다
    again = client.get("/api/admin/templates/plans.xlsx", headers=admin).content
    assert upload(client, admin, "plans", again, mode="replace")["counts"]["추천 계획"] == {"added": 0, "updated": 2, "retired": 0}
    assert client.get("/api/shared", headers=login()).json()["centerPlans"] == shared["centerPlans"]
    upload(client, admin, "plans", book("추천 계획", rows[:2]), mode="replace")
    assert [p["id"] for p in client.get("/api/shared", headers=login()).json()["centerPlans"]] == ["center-plan-1"]
    assert client.delete("/api/admin/center-plans", headers=admin).status_code == 204
    after = client.get("/api/shared", headers=login()).json()
    assert after["centerPlans"] == [] and len(after["seniorRoads"]) == len(shared["seniorRoads"])


@pytest.mark.parametrize("row", [
    ["p", "이름", "kic", "kic", "", "", 1, "교과", "GEN0925", ""],
    ["p", "이름", "없는트랙", "", "", "", 1, "교과", "GEN0925", ""],
    ["p", "이름", "", "", "없는직업", "", 1, "교과", "GEN0925", ""],
    ["p", "이름", "", "", "", "", 13, "교과", "GEN0925", ""],
    ["p", "이름", "", "", "", "", 1, "비교과", "GEN0925", ""],
    ["p", "이름", "", "", "", "", 1, "교과", "없는과목", ""],
    ["ok", "다른 이름", "", "", "", "", 2, "교과", "GEN0926", ""],
    ["ok", "", "", "", "", "", 3, "교과", "GEN0925", ""],
])
def test_bad_center_plan_changes_nothing(client, admin, login, row):
    r = upload(client, admin, "plans", book("추천 계획", [PLAN, ["ok", "이름", "", "", "", "", 1, "교과", "GEN0925", ""], row]))
    assert not r["applied"] and r["errors"][0]["row"] == 3
    assert client.get("/api/shared", headers=login()).json()["centerPlans"] == []


# ---------------------------------------------------------------- 재학생 계획, 고민 단계, 교양 나누기


def test_other_students_plans_show_as_peers(client, login, mock):
    shared = client.get("/api/shared", headers=login("jiu")).json()
    assert len(shared["published"]) == len(mock["peerRoads"]) and all(r["owner"] == "sample" for r in shared["published"])
    assert not any("owner" in r for r in shared["seniorRoads"])
    auth = login("dohyun")
    plan = client.get("/api/me", headers=auth).json()["student"]["roadmaps"][0]["id"]
    made = client.post("/api/roads", headers=auth, json={"roadmapId": plan, "title": "웹 개발자로"}).json()
    assert made["owner"] == "dohyun" and made["mine"]
    seen = next(r for r in client.get("/api/shared", headers=login("jiu")).json()["published"] if r["id"] == made["id"])
    assert seen["owner"] == "other" and not seen["mine"] and "dohyun" not in str(seen)


def test_stage_and_new_screen_fields(client, login):
    auth = login("jiu")
    got = client.get("/api/me", headers=auth).json()
    s = got["student"] | {"stage": "set", "candidates": [], "traitAnswers": {"curious": 4}, "prefs": {"breaks": [{"before": 6, "count": 1, "why": "휴학"}]}}
    s["roadmaps"][0]["leaves"][0]["customName"] = "직접 적은 이름"
    assert client.put("/api/me", headers=auth, json={"student": s, "version": got["version"]}).status_code == 200
    assert client.get("/api/me", headers=auth).json()["student"] == s
    assert client.put("/api/me", headers=auth, json={"student": s | {"stage": "몰라"}, "version": got["version"] + 1}).status_code == 422


def test_liberal_split_upload(client, admin):
    from openpyxl import load_workbook
    raw = client.get("/api/admin/templates/rules.xlsx", headers=admin).content
    wb = load_workbook(io.BytesIO(raw))
    sheet = wb["졸업요건"]
    at = {c.value: c.column for c in sheet[1]}
    assert [sheet.cell(2, at[k]).value for k in ("필수교양", "선필교양", "일반교양")] == [13, 15, 3]
    save = lambda: (out := io.BytesIO(), wb.save(out))[0].getvalue()  # noqa: E731
    sheet.cell(2, at["일반교양"], 5)
    assert "교양" in upload(client, admin, "rules", save())["errors"][0]["message"]
    for k in ("필수교양", "선필교양", "일반교양"):
        sheet.cell(2, at[k]).value = None
    assert upload(client, admin, "rules", save())["applied"]
    assert "liberalSplit" not in client.get("/api/reference").json()["ruleSets"][0]
