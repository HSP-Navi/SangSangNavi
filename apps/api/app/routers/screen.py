"""화면이 js/data.js에 적어 둔 예시 값을 같은 뜻의 실제 값으로 준다.

누구에게나 같은 내용이고 로그인이 필요 없다. 한 번 만들어 압축해 두고 기준 데이터가 바뀔 때만 다시 만든다.
학생마다 다른 것(내 트랙에서의 이수구분, 들은 과목)은 화면(팀 저장소 apps/web/src/server)이 이 자료와 /api/me로 맞춘다.
과목과 시간표는 수가 많아서 이름표 없는 줄로 준다. 줄의 순서는 `columns`에 적혀 있다.
"""
from collections import Counter

from fastapi import APIRouter, Depends, Header, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Alumni, Chip, Course, Job, Notice, Program, ReferenceBlob, RuleSet, Section, Track
from ..plans import course_tracks, school_term
from . import me
from .reference import big_json

router = APIRouter(prefix="/api", tags=["새 화면"])
CATEGORY = {"필수교양": "교양필수", "선필교양": "선택필수교양", "일반교양": "자율교양"}
CATEGORIES = ("전공기초", "전공필수", "전공선택", "교양필수", "선택필수교양", "자율교양")
AREAS = ("인문학적 상상력", "사회과학적 상상력", "과학기술 상상력", "예술과 스포츠 상상력", "융합적 상상력")
RULE_KEYS = {"general": ("new", "신입학"), "transfer": ("gen", "일반편입"), "bachelor": ("bac", "학사편입")}
FIXED_NAMES = {"o-cert": "자격증 준비"}  # 화면이 이 이름으로 찾는다
DAYS = "월화수목금토일"
NOTICE_KINDS = {"채용": "채용·인턴", "인턴": "채용·인턴", "장학": "장학", "학사": "학사"}
COLUMNS = {
    "courses": ["id", "이름", "학점", "이수구분(categories의 순서)", "열리는 학기(0이면 둘 다)", "업무 코드", "교양 영역(areas의 순서, 없으면 -1)", "먼저 들을 과목 id",
                "트랙마다 [트랙(tracks의 순서), 이수구분, 학년]", "학년"],
    "programs": ["id", "이름", "열리는 학기", "업무 코드", "비교과 점수"],
    "outside": ["id", "이름", "종류", "업무 코드", "휴학 때 하기 좋은지"],
    "system": ["id", "이름", "업무 코드"],
    "sections": ["과목(courses의 순서)", "분반", "교수(professors의 순서)", "온라인", "[요일, 시작 분, 끝 분, 강의실(rooms의 순서)]"],
}


def _steps(job: Job) -> list[str]:
    """지금, 졸업 전, 지원할 때 할 일. 직업마다 적어 둔 것이 없으면 하는 일로 만든다."""
    if steps := (job.extra or {}).get("steps"):
        return steps
    doing = [t.name for t in job.tasks][:2]
    return [f"‘{doing[0]}’ 같은 일을 해 볼 수 있는 활동 찾기", f"‘{doing[-1]}’까지 이어지는 수업과 현장실습 챙기기", "채용 공고를 보고 해 본 일 가운데 맞는 것 고르기"]


def _minutes(clock: str) -> int:
    return int(clock[:2]) * 60 + int(clock[3:5])


class Index(dict):
    """처음 본 값에 번호를 붙인다."""

    def __missing__(self, key):
        self[key] = len(self)
        return self[key]


def _sections(db: Session, year: int, semester: int, at: dict[str, int], professors: Index, rooms: Index) -> dict:
    groups: dict[tuple, list[Section]] = {}
    for s in db.scalars(select(Section).where(Section.year == year, Section.semester == semester).order_by(Section.course_id, Section.section, Section.id)):
        if s.course_id in at:
            groups.setdefault((at[s.course_id], s.section), []).append(s)
    return {"sample": any(r[0].sample for r in groups.values()), "list": [
        [course, section, professors[rows[0].professor or ""], int(bool(rows[0].online)),
         [[DAYS.index(x.day), _minutes(x.start), _minutes(x.end), rooms[x.room or ""]] for x in rows if x.day]] for (course, section), rows in groups.items()]}


def _rules(db: Session) -> dict:
    out = {}
    for r in db.scalars(select(RuleSet).order_by(RuleSet.position)):
        if r.id in RULE_KEYS:
            key, label = RULE_KEYS[r.id]
            more = r.extra or {}
            base = more.get("baseCredits", 0)
            split = {x["category"]: x["need"] for x in more.get("liberalSplit") or []}
            out[key] = {"nm": label, "need": r.total_credits, "pt": r.points_need, "must": split.get("필수교양", 0), "pick": split.get("선필교양", 0),
                        "area": more.get("liberalAreas", 0), "tot": more.get("terms", 8), "base": base,
                        "d": (f"인정 {base}학점 포함 " if base else "") + f"{r.total_credits}학점, 비교과 {r.points_need}점"}
    return out


def _notices(db: Session, code: dict[str, str], fields: list[dict]) -> list[dict]:
    """화면의 공지 모양. 사람이 적어 둔 기준이 없으면 이어진 트랙과 업무로 고르는 기준을 만든다."""
    out = []
    for n in db.scalars(select(Notice).where(Notice.active).order_by(Notice.posted_at.desc().nulls_last(), Notice.position)):
        more = n.extra or {}
        match = more.get("match")
        if match is None:
            near = [f["id"] for f in fields if set(f["tracks"]) & set(n.tracks)]
            match = ({"f": " ".join(near)} if 0 < len(near) < 6 else {}) | ({"ts": " ".join(code[c] for c in n.chips if c in code)} if n.chips else {})
        out.append({"i": n.id, "b": more.get("boardKey") or ("sch" if n.board == "한성공지" else "hsp"), "k": more.get("category") or NOTICE_KINDS.get(n.kind, "교육·행사"),
                    "t": n.title, "o": more.get("dept") or "", "d": n.posted_at or "", "e": n.due or "",
                    "m": match, "s": more.get("summary") or "", "u": n.url or ""})
    return [n for n in out if n["d"]]


def build_screen(db: Session, now: tuple[int, int], ahead: tuple[int, int]) -> dict:
    blob = {b.key: b.value for b in db.scalars(select(ReferenceBlob).where(ReferenceBlob.key.not_in(("peerSample", "visits", "streetJobs"))))}
    chips = {c.id: c for c in db.scalars(select(Chip).order_by(Chip.position))}
    code = {i: c.extra["code"] for i, c in chips.items()}
    color = {c["key"]: c["code"] for c in blob["colors"]}
    codes = lambda ids: " ".join(dict.fromkeys(code[x] for x in ids if x in code))  # noqa: E731
    of = lambda links: codes([x["chip"] if isinstance(x, dict) else x.chip_id for x in links])  # noqa: E731

    tracks = {t.id: t for t in db.scalars(select(Track).order_by(Track.position))}
    track_name = {i: t.name for i, t in tracks.items()}
    place = {i: n for n, i in enumerate(tracks)}
    listed = [(t["name"], t.get("appId"), c["name"]) for c in blob["majorCatalog"] for u in c["units"] for t in u["tracks"]]
    college = {i: c for _, i, c in listed if i}
    nowhere = {t["name"]: [t["name"], c["name"], codes(t.get("chips", [])), ""] for c in blob["majorCatalog"] for u in c["units"] for t in u["tracks"] if not t.get("appId")}  # 아직 과목 자료가 없는 트랙은 이름을 id로 쓴다

    courses = list(db.scalars(select(Course).where(Course.active).order_by(Course.position)))
    at = {c.id: n for n, c in enumerate(courses)}
    kind = lambda c: CATEGORIES.index(CATEGORY.get(c, c))  # noqa: E731
    mix: dict[str, Counter] = {}
    rows = []
    for c in courses:
        more = c.extra or {}
        mine = [t for t in course_tracks(c) if t in place]
        for t in mine:
            mix.setdefault(t, Counter()).update({x.chip_id: x.weight for x in c.chips})
        by = more.get("byTrack", {})
        rows.append([c.id, c.name, c.credits, kind(c.category), c.terms[0] if len(c.terms) == 1 else 0, of(c.chips),
                     AREAS.index(more["area"]) if c.category == "선필교양" and more.get("area") in AREAS else -1, [p for p in c.prereq or [] if p in at],
                     [[place[t], kind(by.get(t, {}).get("category", c.category)), by.get(t, {}).get("grade", c.grade)] for t in mine], c.grade])

    programs = list(db.scalars(select(Program).where(Program.active).order_by(Program.position)))
    jobs = list(db.scalars(select(Job).where(Job.active).order_by(Job.position)))
    must = blob["requiredCertificates"]
    row = {r[1]: i for i, r in reversed(list(enumerate(rows)))}  # 과목 이름이 몇 번째 줄인지
    road = lambda t: [j.name for j in jobs if t in j.tracks]  # noqa: E731
    professors, rooms = Index(), Index()
    sections = {f"{y}-{s}": _sections(db, y, s, at, professors, rooms) for y, s in (ahead, now)}
    fields = blob["portfolioFields"]
    names = {c.id: c.name for c in courses} | {p.id: p.name for p in db.scalars(select(Program))}
    names |= {x["id"]: FIXED_NAMES.get(x["id"], x["name"]) for k in ("outsideItems", "systemItems") for x in blob[k]}
    alumni = []
    for a in db.scalars(select(Alumni).where(Alumni.active).order_by(Alumni.position)):
        d = a.data
        alumni.append({k: v for k, v in {
            "id": a.id, "nm": d.get("name"), "org": d.get("org"), "tm": d.get("team"), "j": d["job"], "jt": d.get("jobTitle"), "jd": d.get("work"), "at": d.get("place"), "yr": d.get("year"), "bd": d.get("badge"),
            "mv": int(bool(d.get("transfer"))), "c": int(bool(d.get("model"))), "tr": [track_name.get(t, t) for t in d["tracks"]], "six": d["colors"], "w": codes(d["chips"]).split(), "h": d["headline"],
            "say": d.get("quote"), "p": [[x["term"], [names[i] for i in x["items"] if i in names]] for x in d["plan"]], "m": d.get("ways"), "t": d.get("topics"), "ex": int(a.is_example)}.items() if v})
    return {
        "columns": COLUMNS, "terms": {"now": now, "next": ahead}, "categories": CATEGORIES, "areas": AREAS,
        "tracks": [[i, n] for i, n in track_name.items()] + [[n, n] for n in nowhere],
        "courses": rows, "programs": [[p.id, p.name, p.terms[0] if len(p.terms) == 1 else 0, of(p.chips), p.points] for p in programs],
        "outside": [[x["id"], FIXED_NAMES.get(x["id"], x["name"]), x["kind"], of(x["chips"]), int(bool(x.get("leave")))] for x in blob["outsideItems"]],
        "system": [[x["id"], x["name"], of(x["chips"])] for x in blob["systemItems"] if x.get("chips")],
        "general": [x.name for x in [*courses, *programs] if (x.extra or {}).get("general")],
        "fields": {n: " ".join(f) for n, f in [*((p.name, (p.extra or {}).get("fields")) for p in programs), *((FIXED_NAMES.get(x["id"], x["name"]), x.get("fields")) for x in blob["outsideItems"])] if f},
        "jobFields": {j.name: " ".join(f["id"] for f in blob["interestFields"] if set(f["tracks"]) & set(j.tracks)) for j in jobs},
        "jobCourses": {j.name: [row[n] for n in (j.extra or {}).get("courses", []) if n in row] for j in jobs},
        "sections": sections, "professors": list(professors), "rooms": list(rooms),
        "W": {code[i]: [color[c.color], c.extra["label"]] for i, c in chips.items()}, "EASY": {code[i]: c.extra["easy"] for i, c in chips.items()},
        "J": {j.name: codes([t.chip_id for t in j.tasks][:4]) for j in jobs}, "JD": {j.name: (j.summary or "").rstrip(".") for j in jobs},
        "JT": {j.name: ",".join(track_name[t] for t in j.tracks if t in track_name) for j in jobs}, "PREP": {j.name: _steps(j) for j in jobs},
        "CERT": {i: [c["name"], c["what"], c["where"], c["url"], *([c["note"]] if c.get("note") else [])] for i, c in blob["certificates"].items()},
        "CJ": {j.name: " ".join(("!" if i in must.get(j.id, []) else "") + i for i in blob["jobCertificates"].get(j.id, [])) for j in jobs},
        "TRACK": [[t.name, college.get(i, t.college), codes([c for c, _ in mix.get(i, Counter()).most_common(4)]), ",".join(road(i)[:4])] for i, t in tracks.items()] + list(nowhere.values()),
        "DEPT": [{"c": c["name"], "d": [{"n": u["name"], "t": [t["name"] for t in u["tracks"]]} for u in c["units"]]} for c in blob["majorCatalog"]],
        "RULES": _rules(db), "CODE": blob["graduationCodes"], "SITE": [[s["name"], s["what"].removeprefix("{직업 이름} "), s["url"]] for s in blob["externalSites"]],
        "RULE": [[s["name"], s["desc"]] for s in blob["systemItems"] if s.get("chips")],
        "F7": [[f["key"], f["question"], f["example"]] for f in fields["items"]], "F7N": {f["key"]: f["label"] for f in fields["items"]},
        "FME": [[f["key"], f["question"], f["example"]] for f in fields["me"]] + [["name", "이름", "예: 김지우"], ["maj", "학교와 트랙", "예: 한성대학교 지식정보문화트랙"]],
        "FORM": [[w["id"], w["name"]] for w in blob["wings"]], "KIND6": {color[c]: n for c, n in blob["aptitudeTypes"].items()},
        "notices": _notices(db, code, blob["interestFields"]), "alumni": alumni,
        "jobIds": {j.name: j.id for j in jobs}, "chipIds": {v: k for k, v in code.items()},
    }


@router.get("/screen")
def screen(if_none_match: str | None = Header(None), accept_encoding: str = Header(""), db: Session = Depends(get_db)) -> Response:
    """화면의 고정 자료 전부. 이번 학기와 다음 학기 시간표도 들어 있다(다음 학기가 아직 안 나왔으면 작년 것으로 예상)."""
    year, semester = school_term(me.today())
    now, ahead = (year, semester), ((year + 1, 1) if semester == 2 else (year, 2))
    return big_json("screen", (*now,), lambda db: build_screen(db, now, ahead), db, if_none_match, accept_encoding)
