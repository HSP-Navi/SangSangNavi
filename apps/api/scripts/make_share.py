"""팀원에게 줄 묶음을 만든다: 화면별 API 명세, 화면별 응답 예시, 목데이터(엑셀과 JSON).

    uv run --with markdown python scripts/make_share.py ../share

서버나 DB를 켜지 않아도 된다. 빈 메모리 DB에 목데이터를 넣고 예시 학생 김지우를 하나 만들어 실제 응답을 받아 적는다.
"""
import json
import os
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = next(d for d in (ROOT / "docs", ROOT.parent / "docs") if d.is_dir())
os.environ |= {"DATABASE_URL": "sqlite://", "ADMIN_PASSWORD": "share", "LLM_PROVIDER": "none", "DEMO_MODE": "true", "SECRET_KEY": "share"}
sys.path.insert(0, str(ROOT))

import markdown  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from openpyxl import Workbook  # noqa: E402
from openpyxl.styles import Alignment, Font, PatternFill  # noqa: E402
from openpyxl.utils import get_column_letter  # noqa: E402

from app.db import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.seed import seed  # noqa: E402

NAME = "상상나비게이션_백엔드_공유"
STYLE = """body{font:16px/1.7 system-ui,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;max-width:860px;margin:0 auto;padding:24px 16px 80px;color:#1b1f33;background:#fff}
h1{font-size:26px}h2{font-size:21px;margin-top:44px;border-top:1px solid #dfe3ee;padding-top:22px}h3{font-size:17px;margin-top:26px}
table{border-collapse:collapse;width:100%;font-size:14px;display:block;overflow-x:auto}td,th{border:1px solid #dfe3ee;padding:7px 10px;text-align:left;vertical-align:top}th{background:#f3f5fb}
code{background:#f0f2f9;padding:1px 5px;border-radius:5px;font-size:13px;word-break:break-word}pre{background:#f0f2f9;padding:12px;border-radius:10px;overflow-x:auto}pre code{padding:0}
hr{display:none}blockquote{margin:14px 0;padding:8px 16px;border-left:4px solid #5046e5;background:#f5f4fe}
@media(prefers-color-scheme:dark){body{color:#e8eaf5;background:#14172a}h2{border-color:#333955}td,th{border-color:#333955}th,code,pre{background:#1f2440}blockquote{background:#1f2040}}"""


def short(value, keep: int = 3):
    """긴 목록은 앞의 몇 개만 남기고 몇 개를 줄였는지 적는다."""
    if isinstance(value, dict):
        return {k: short(v, keep) for k, v in value.items()}
    if isinstance(value, list):
        cut = [short(v, keep) for v in value[:keep]]
        return cut + ([f"… 모두 {len(value)}개"] if len(value) > keep else [])
    return value


def capture(out: Path, mock: dict) -> dict:
    """화면별로 실제 응답을 받아 JSON으로 적는다. 화면 모양 데이터는 돌려준다."""
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed(db, mock)
    with TestClient(app) as c:
        admin = c.post("/api/admin/login", json={"password": "share"}).json()["token"]
        steps: list[dict] = []

        def call(method: str, path: str, body=None, keep: int = 3, who: str = "", note: str = ""):
            r = c.request(method, path, json=body, headers={"Authorization": f"Bearer {who}"} if who else {})
            assert r.status_code < 300, (method, path, r.status_code, r.text[:300])
            got = r.json() if r.content else None
            seen = got | {"token": "<token>"} if isinstance(got, dict) and "token" in got else got
            steps.append({"부르는 것": f"{method} {path}", **({"설명": note} if note else {}), **({"보낸 내용": short(body, keep)} if body is not None else {}),
                          "상태": r.status_code, "받은 내용": short(seen, keep)})
            return got

        def page(name: str) -> None:
            (out / f"{name}.json").write_text(json.dumps(steps, ensure_ascii=False, indent=1), encoding="utf-8")
            steps.clear()

        start = call("POST", "/api/demo/start", keep=1, note="예시 학생으로 둘러보기. 누를 때마다 새로 하나 만들어진다")
        token = start["token"]
        call("GET", "/api/screen", keep=1, note="공통 자료 전체. 여기서는 목록마다 하나만 보여 준다. 전체는 목데이터/시안모양.json", who=token)
        call("POST", "/api/visits", {"screen": "map"}, who=token)
        page("01_로그인과_시작하기")
        me = call("GET", "/api/me", keep=2, who=token)
        page("02_진로_내비게이션")
        saved = call("PUT", "/api/me", {"student": me["student"], "version": me["version"]}, 1, token, "받은 student를 고쳐 통째로 보낸다")
        student = me["student"] | {"timetableWishes": {"off": [4], "ty": "대면", "pf": ""}, "noticeMarks": {"read": [mock["notices"][0]["id"]], "starred": []}}
        call("PUT", "/api/me", {"student": {k: student[k] for k in ("id", "profile", "history", "experiences", "roadmaps", "points", "timetable", "timetableWishes", "noticeMarks")}, "version": saved["version"]}, 1, token,
             "시간표 취향과 공지 읽음도 같은 주소로")
        page("03_학기_계획과_시간표")
        call("GET", "/api/me/plans", keep=9, who=token, note="졸업 계산을 서버에서 받고 싶을 때. 지금 화면은 스스로 계산한다")
        page("04_졸업")
        who = next(a["id"] for a in mock["alumni"] if not a["model"])
        call("POST", f"/api/mentoring/{who}/messages", {"body": "수업은 어떤 순서로 들었어요?", "topic": "수업 듣는 순서", "showsPlan": True}, 9, token)
        answered = call("POST", f"/api/mentoring/{who}/answers", {"messages": [{"body": "글 쓰는 수업부터 들었어요", "items": ["GEN1012"]}]}, 9, token, "지어낸 선배의 답. 시연할 때만 된다")
        call("PATCH", f"/api/mentoring/{who}", {"kept": [answered["messages"][-1]["id"]]}, 9, token)
        call("GET", "/api/mentoring", keep=9, who=token)
        page("10_선배와_멘토링")
        room = "/api/rooms/c:V020010"
        call("GET", "/api/rooms", keep=5, who=token)
        call("PUT", room + "/me", {"anon": True}, 2, token, "익명으로 참여하기")
        said = call("POST", room + "/messages", {"body": "시험 범위가 어디까지예요?", "kind": "ask"}, 9, token)
        seen = call("GET", room, keep=2, who=token)
        call("GET", f"{room}?rev={seen['rev']}", who=token, note="바뀐 것이 없으면 짧게 온다")
        other = next(m for m in seen["messages"] if not m["mine"] and m["friend"] is None)
        call("PUT", f"{room}/messages/{other['id']}/like", who=token)
        call("DELETE", f"{room}/messages/{said['id']}", who=token)
        page("11_꿀수다")
        friends = call("GET", "/api/friends", keep=9, who=token)
        call("POST", f"/api/friends/requests/{friends['received'][0]['id']}/accept", who=token)
        call("PATCH", f"/api/friends/{friends['friends'][0]['id']}", {"shows": True}, who=token)
        call("POST", "/api/friends/requests", {"messageId": other["id"]}, who=token, note="꿀수다에서 프로필을 눌러 친구 추가")
        call("POST", f"/api/rooms/d:{friends['friends'][0]['id']}/messages", {"body": "이번 주에 같이 공부할래요?"}, 9, token, "1:1 대화")
        call("GET", "/api/friends", keep=9, who=token, note="수락하고, 첫 친구에게 계획을 켜고, 신청한 뒤")
        page("12_친구")
        call("GET", "/api/admin/overview?examples=true", keep=9, who=admin)
        call("GET", "/api/admin/stats", who=admin)
        call("GET", "/api/admin/moderation", keep=1, who=admin)
        call("GET", "/api/admin/mentoring", keep=1, who=admin)
        page("13_관리자")
        call("POST", "/api/me/reset", keep=1, who=token, note="예시 학생을 처음으로 되돌린다")
        call("DELETE", "/api/me", who=token, note="내 기록 모두 지우기")
        page("09_설정")
        return c.get("/api/screen").json()


def workbook(mock: dict, path: Path) -> None:
    """엑셀로 훑어볼 수 있게 이름으로 풀어 쓴다."""
    name = {x["id"]: x["name"] for k in ("courses", "programs", "outsideItems", "systemItems", "tracks", "jobs", "chips") for x in mock[k]}
    of = lambda i: name.get(i, i or "")  # noqa: E731
    many = lambda ids: ", ".join(of(i) for i in ids or [])  # noqa: E731
    chips = lambda x: ", ".join(of(c["chip"]) for c in x.get("chips") or [])  # noqa: E731
    term = lambda n: f"{(n + 1) // 2}학년 {1 if n % 2 else 2}학기"  # noqa: E731
    yes = lambda v: "예시" if v else "실제"  # noqa: E731
    rooms = {"f": "트랙 고민방", "m": "편입생 모임방"}
    room_name = lambda k: rooms.get(k) or (of(k[2:]) + " 수업방" if k.startswith("c:") else " + ".join(of(t) for t in k[2:].split("+")) + " 트랙방")  # noqa: E731
    people = mock["exampleStudents"]
    nick = {f["id"]: f["nickname"] for f in mock["exampleFriends"]}
    status = {"done": "들음", "doing": "듣는 중", "planned": "계획", "failed": "못 마침"}
    sheets = {
        "안내": [["무엇", "실제인가요", "설명"],
               ["과목, 트랙", "실제", f"한성대 교육과정. 과목 {len(mock['courses'])}개, 트랙 {len(mock['tracks'])}개"],
               ["시간표", "실제 + 예상", "2026년 1·2학기는 학교 수강신청 책자. 2027년 1학기는 작년 같은 학기(교수·강의실도 작년 것)"],
               ["비교과", "실제 + 예시", "학교 비교과 가이드북. '실제/예시' 열을 보세요"],
               ["졸업 기준", "실제", "학교 홈페이지. 최종 확인은 학교에"],
               ["학사일정, 공지", "실제", "학교 홈페이지"],
               ["과목마다 해 보는 일(업무)", "초안", "과목 이름과 소개를 보고 AI가 적은 초안. 팀이 확인해야 해요"],
               ["직업", "시안 + 참고", f"시안의 직업 {len(mock['jobs'])}개. 하는 일은 시안에 적힌 것, 준비와 자격증은 커리어넷을 참고"],
               ["학생, 친구, 꿀수다, 게시판, 선배", "예시", "모두 지어낸 사람과 글. 진짜 학생 정보는 없어요"]],
        "예시 학생": [["아이디", "이름", "한 줄 소개", "입학", "유형", "지금", "1트랙", "2트랙", "목적지", "계획 수"]] + [
            [s["id"], s["persona"], s["tagline"], s["profile"]["entryYear"], s["profile"]["admission"], term(s["profile"]["currentTerm"]), of(s["profile"]["track1"]), of(s["profile"]["track2"]),
             of(s["roadmaps"][0]["destination"]) if s["roadmaps"] else "", len(s["roadmaps"])] for s in people],
        "학생이 들은 것": [["학생", "학기", "종류", "이름", "상태", "성적", "비교과 점수"]] + [
            [s["persona"], term(h["term"]) + (" 뒤 방학" if h.get("vac") else ""), h["kind"], h.get("customName") or of(h["refId"]), status[h["status"]], h.get("grade"), h.get("points")]
            for s in people for h in s["history"]],
        "학생의 계획": [["학생", "계획", "목적지", "학기", "종류", "이름"]] + [
            [s["persona"], r["name"], of(r["destination"]), term(x["term"]), x["kind"], x.get("customName") or of(x["refId"])] for s in people for r in s["roadmaps"] for x in r["leaves"]],
        "친구": [["별명", "코드", "입학", "1트랙", "2트랙", "목적지", "공개 범위", "이번 학기 수업"]] + [
            [f["nickname"], f["code"], f["profile"]["entryYear"], of(f["profile"]["track1"]), of(f["profile"]["track2"]), of(f["roadmaps"][0]["destination"]) if f["roadmaps"] else "", f["shareScope"],
             many(h["refId"] for h in f["history"])] for f in mock["exampleFriends"]],
        "꿀수다 대화": [["방", "별명", "종류", "말", "며칠 전", "달콤해요"]] + [
            [room_name(r["key"]), nick[m["by"]] + ("(익명)" if r["members"][m["by"]] else ""), {"talk": "이야기", "ask": "질문", "crew": "모집", "plan": "계획 공유", "info": "수업 정보"}[m.get("kind", "talk")], m["body"], m["daysAgo"], len(m.get("likes", []))]
            for r in mock["exampleRooms"] for m in r["messages"]],
        "선배(멘토링)": [["이름", "회사", "직업", "졸업", "트랙", "한마디", "하는 일"]] + [[a["name"], a["org"], a["job"], a["year"], many(a["tracks"]), a["quote"], a["work"]] for a in mock["alumni"]],
        "게시판": [["칸", "종류", "제목", "내용", "글쓴이", "댓글", "날짜"]] + [
            [next(b["name"] for b in mock["boards"] if b["id"] == p["board"]), p["tag"], p["title"], p["body"], p["author"], " / ".join(c["body"] for c in p.get("comments", [])), p["date"]] for p in mock["loungePosts"]],
        "선배 계획": [["별명", "제목", "1트랙", "2트랙", "목적지", "이야기", "들은 것"]] + [
            [r.get("nickname"), r["title"], of(r["track1"]), of(r["track2"]), of(r["destination"]), r["story"], many(x["refId"] for x in r["leaves"])] for r in mock["seniorRoads"]],
        "과목": [["아이디", "이름", "학점", "구분", "트랙", "학년", "학기", "먼저 들을 과목", "해 보는 일(초안)", "소개"]] + [
            [c["id"], c["name"], c["credits"], c["category"], many(c["tracks"]), c["grade"], ", ".join(map(str, c["terms"])), many(c.get("prereq")), chips(c), c.get("desc")] for c in mock["courses"]],
        "시간표": [["연도", "학기", "과목", "분반", "요일", "시작", "끝", "교수", "강의실", "온라인(시간)", "실제/예상"]] + [
            [r["year"], r["semester"], of(r["courseId"]), r["section"], r.get("day"), r.get("start"), r.get("end"), r.get("professor"), r.get("room"), r.get("online"), "예상" if r.get("sample") else "실제"]
            for r in mock["timetable"]],
        "비교과": [["아이디", "이름", "점수", "대상", "주관", "해 보는 일", "실제/예시"]] + [
            [p["id"], p["name"], p["points"], p.get("target"), p.get("host"), chips(p), yes(p.get("sample"))] for p in mock["programs"]],
        "교외활동": [["아이디", "이름", "해 보는 일", "설명"]] + [[o["id"], o["name"], chips(o), o["desc"]] for o in mock["outsideItems"]],
        "직업": [["아이디", "이름", "하는 일", "필요한 일", "준비", "관련 트랙", "자격증"]] + [
            [j["id"], j["name"], j["summary"], ", ".join(t["name"] for t in j["tasks"]), " → ".join(j.get("steps") or [j.get("prep") or ""]), many(j["tracks"]),
             ", ".join(mock["certificates"][c]["name"] + ("(꼭 필요)" if c in mock["requiredCertificates"].get(j["id"], []) else "") for c in mock["jobCertificates"].get(j["id"], []))] for j in mock["jobs"]],
        "트랙": [["아이디", "이름", "계열", "교육 목표"]] + [[t["id"], t["name"], t["college"], t["goal"]] for t in mock["tracks"]],
        "졸업 기준": [["누구", "전체 학점", "나누기", "비교과 점수", "학기 수", "설명", "출처"]] + [
            [r["name"], r["totalCredits"], ", ".join(f"{c['label']} {c['need']}" for c in r["categoryCredits"]), r["pointsNeed"], r["terms"], r["note"], r["source"]] for r in mock["ruleSets"]],
        "공지": [["제목", "종류", "마감", "주소"]] + [[n["title"], n["kind"], n["due"], n["url"]] for n in mock["notices"]],
        "학사일정": [["일정", "시작", "끝"]] + [[s["title"], s["from"], s["to"]] for s in mock["schedule"]],
        "진로검사 문항": [["번호", "문장", "유형"]] + [[q["id"], q["text"], mock["aptitudeTypes"][q["color"]]] for q in mock["aptitudeQuestions"]],
    }
    book = Workbook()
    book.remove(book.active)
    for title, rows in sheets.items():
        ws = book.create_sheet(title)
        for row in rows:
            ws.append(row)
        for cell in ws[1]:
            cell.font, cell.fill = Font(bold=True), PatternFill("solid", fgColor="E8EEF7")
        for i, head in enumerate(rows[0], 1):
            longest = max(len(str(r[i - 1] or "")) for r in rows[:300])
            ws.column_dimensions[get_column_letter(i)].width = min(60, max(9, longest * 1.6 + 2))
            if longest > 36:
                for (cell,) in ws.iter_rows(min_row=2, max_row=min(len(rows), 300), min_col=i, max_col=i):
                    cell.alignment = Alignment(wrap_text=True, vertical="top")
        ws.freeze_panes = "A2"
        ws.auto_filter.ref = ws.dimensions
    book.save(path)


README = """# 상상나비게이션 백엔드 공유

2027-01-02에 받은 거의 최종본 ver1 시안에 맞춰 만든 서버의 설명서와 데이터예요. **서버를 안 켜도 다 볼 수 있어요.**

| 보고 싶은 것 | 여는 파일 |
|---|---|
| 화면마다 무엇을 부르는지 | `화면별_API_명세.html` (브라우저로 열기. 휴대폰도 돼요) |
| 서버가 실제로 주는 값 | `응답예시/` 폴더. 화면 번호가 명세와 같아요 |
| 데이터를 눈으로 훑어보기 | `목데이터/목데이터.xlsx` |
| 코드에 넣을 데이터 전체 | `목데이터/mock.json` |
| 시안의 `js/data.js`에 바로 끼워 넣을 값 | `목데이터/시안모양.json` |
| 주소마다 자세한 규칙 | `API_전체.md` |

## 서버 없이 화면부터 만들 때

`목데이터/mock.json`을 불러와 쓰면 `GET /api/reference`와 필드 이름이 같아요. 예시 학생은 그 안의 `exampleStudents`에 있어요(김지우는 `jiwoo`). 나중에 서버 주소로만 바꾸면 돼요.

## 실제인 것과 지어낸 것

과목, 트랙, 시간표, 졸업 기준, 학사일정, 공지는 한성대 공개 자료예요. 학생, 친구, 대화, 게시글, 선배는 모두 지어낸 거예요. 과목마다 "해 보는 일"은 AI가 적은 초안이라 확인이 필요해요. 엑셀의 `안내` 시트에 정리돼 있어요.
"""


def main(target: Path) -> None:
    mock = json.loads((ROOT / "data" / "mock.json").read_text(encoding="utf-8"))
    out = target / NAME
    if out.exists():
        shutil.rmtree(out)  # 이 스크립트가 만든 폴더만 지운다
    (out / "응답예시").mkdir(parents=True)
    (out / "목데이터").mkdir()
    screen = capture(out / "응답예시", mock)
    (out / "목데이터" / "시안모양.json").write_text(json.dumps(screen, ensure_ascii=False, indent=1), encoding="utf-8")
    shutil.copy(ROOT / "data" / "mock.json", out / "목데이터" / "mock.json")
    workbook(mock, out / "목데이터" / "목데이터.xlsx")
    spec = (DOCS / "SCREEN_API.md").read_text(encoding="utf-8")
    body = markdown.markdown(spec.replace("`API.md`", "`API_전체.md`"), extensions=["tables", "fenced_code", "sane_lists"])
    (out / "화면별_API_명세.html").write_text(
        f'<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>화면별 API 명세</title><style>{STYLE}</style><body>{body}</body></html>',
        encoding="utf-8")
    shutil.copy(DOCS / "API.md", out / "API_전체.md")
    (out / "읽어보기.md").write_text(README, encoding="utf-8")
    print(shutil.make_archive(str(target / NAME), "zip", target, NAME))


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
