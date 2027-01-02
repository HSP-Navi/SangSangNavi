"""기준 데이터 엑셀 8종: 양식 만들기, 검증, 반영.

오류가 한 줄이라도 있으면 아무것도 반영하지 않는다.
- merge  : 파일에 있는 항목만 추가·수정한다 (기본)
- replace: 파일에 없는 항목을 목록에서 뺀다. 이미 들은 학생이 있을 수 있어 지우지 않고 active=false로 둔다
"""
import datetime as dt
import io
import re
from collections import Counter
from dataclasses import dataclass, field
from typing import Any

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter
from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import (
    Chip, Course, CourseChip, Job, JobTask, Notice, Offering, Program, ProgramChip, ReferenceBlob, Road, RuleSet, Section, Track,
)

CATEGORIES = ["전공기초", "전공필수", "전공선택", "필수교양", "선필교양", "일반교양", "일반선택"]
LIBERAL_SPLIT = ["필수교양", "선필교양", "일반교양"]  # 교양 학점을 나눠 셀 때만 적는다
LEAF_KINDS = ["교과", "비교과", "학사제도", "교외활동"]
SHEETS: dict[str, dict[str, list[str]]] = {
    # 과목 열은 지금 화면에 있는 양식과 같다. '설명'과 '전체트랙'만 추가했다.
    "courses": {"과목": ["아이디", "과목명", "학점", "구분", "트랙", "공유트랙", "모듈", "권장학년", "개설학기", "업무", "필수",
                       "선수과목", "개설확인", "설명", "전체트랙"]},
    "offerings": {"개설과목": ["연도", "학기", "과목아이디", "과목명", "개설확인", "비고"]},
    "programs": {"비교과": ["아이디", "이름", "점수", "규모", "운영학기", "대상", "주관", "업무", "운영확인"]},
    "jobs": {"직업": ["아이디", "직업명", "분야색", "설명", "준비", "관련트랙", "출처"],
             "직업업무": ["직업아이디", "업무이름", "업무칩", "비중"]},
    "rules": {"졸업요건": ["아이디", "이름", "입학유형", "입학년도부터", "입학년도까지", "총학점", "1트랙", "2트랙", "교양",
                        "일반선택", "비교과점수", "학기상한", "안내", "출처", *LIBERAL_SPLIT],
              "트랙": ["아이디", "트랙명", "계열", "교육목표", "진로", "모듈", "졸업인증", "선발제한"]},
    "timetable": {"시간표": ["연도", "학기", "과목아이디", "과목명", "분반", "요일", "시작", "끝", "교수", "강의실", "예시", "온라인시간"]},
    "notices": {"공지": ["아이디", "제목", "종류", "마감일", "게시일", "주소", "게시판", "트랙", "업무", "비교과아이디"]},
    # 화면(운영 관리 > 추천 진로 계획)에서 내려받는 양식과 같다
    "plans": {"추천 계획": ["계획아이디", "계획이름", "1트랙", "2트랙", "관심직업", "소개", "학기", "구분", "항목아이디", "직접적은이름"]},
}
OPTIONAL_COLUMNS = {"설명", "전체트랙", "교수", "강의실", "예시", "온라인시간", "비교과아이디", *LIBERAL_SPLIT}
TITLES = {"courses": "교육과정", "offerings": "개설과목", "programs": "비교과", "jobs": "직업·업무", "rules": "졸업요건·트랙",
          "timetable": "시간표", "notices": "공지", "plans": "센터 추천 계획"}


@dataclass
class Result:
    errors: list[dict[str, Any]] = field(default_factory=list)
    counts: dict[str, dict[str, int]] = field(default_factory=dict)

    def error(self, sheet: str, row: int, message: str) -> None:
        self.errors.append({"sheet": sheet, "row": row, "message": message})

    def count(self, sheet: str, what: str) -> None:
        self.counts.setdefault(sheet, {"added": 0, "updated": 0, "retired": 0})[what] += 1


class BadFile(ValueError):
    pass


# ---------------------------------------------------------------- 셀 읽기


def text(v: Any) -> str:
    if v is None:
        return ""
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return str(v).strip()


class Row:
    """한 줄을 읽으며 오류를 모은다."""

    def __init__(self, result: Result, sheet: str, number: int, cells: dict[str, Any]):
        self.result, self.sheet, self.number, self.cells = result, sheet, number, cells

    def fail(self, message: str) -> None:
        self.result.error(self.sheet, self.number, message)

    def txt(self, col: str, required: bool = False, limit: int = 2000) -> str | None:
        value = text(self.cells.get(col))
        if required and not value:
            self.fail(f"'{col}'이(가) 비어 있습니다")
        if len(value) > limit:
            self.fail(f"'{col}'이(가) {limit}자를 넘습니다")
        return value or None

    def num(self, col: str, low: float, high: float, whole: bool = False, required: bool = True) -> Any:
        raw = text(self.cells.get(col))
        if not raw and not required:
            return None
        try:
            value = float(raw)
        except ValueError:
            self.fail(f"'{col}'은(는) 숫자여야 합니다: {raw or '빈칸'}")
            return 0
        if not low <= value <= high or (whole and not value.is_integer()):
            self.fail(f"'{col}'은(는) {low:g}~{high:g} 사이{' 정수' if whole else ''}여야 합니다: {raw}")
            return 0
        return int(value) if whole else value

    def choice(self, col: str, options: set[str] | list[str], required: bool = True) -> str | None:
        value = text(self.cells.get(col))
        if not value and not required:
            return None
        if value not in options:
            self.fail(f"'{col}' 값을 쓸 수 없습니다: {value or '빈칸'}")
        return value

    def yes(self, col: str, default: bool) -> bool:
        value = text(self.cells.get(col)).upper()
        if value not in ("", "Y", "N"):
            self.fail(f"'{col}'은(는) Y 또는 N이어야 합니다: {value}")
        return default if not value else value == "Y"

    def date(self, col: str) -> str | None:
        value = text(self.cells.get(col))[:10]
        if value:
            try:
                dt.date.fromisoformat(value)
            except ValueError:
                self.fail(f"'{col}'은(는) 2027-01-20처럼 적어야 합니다: {value}")
        return value or None

    def clock(self, col: str) -> str:
        m = re.match(r"([01]?\d|2[0-3]):([0-5]\d)", text(self.cells.get(col)))  # 엑셀이 09:00을 09:00:00으로 바꿔도 읽는다
        if not m:
            self.fail(f"'{col}'은(는) 09:00처럼 적어야 합니다: {text(self.cells.get(col)) or '빈칸'}")
            return ""
        return f"{int(m[1]):02d}:{m[2]}"

    def items(self, col: str, sep: str = ",") -> list[str]:
        return [x.strip() for x in text(self.cells.get(col)).split(sep) if x.strip()]

    def terms(self, col: str) -> list[int]:
        # 엑셀이 '1,2'를 숫자 1.2나 12로 바꿔 저장하는 경우가 있다.
        raw = text(self.cells.get(col)).replace(".", ",")
        parts = [p.strip() for p in raw.split(",") if p.strip()]
        if not parts or any(p not in ("1", "2") for p in parts):
            self.fail(f"'{col}'은(는) 1, 2 또는 1,2 여야 합니다: {raw or '빈칸'}")
            return []
        return sorted({int(p) for p in parts})

    def chips(self, col: str, known: set[str]) -> list[tuple[str, float]]:
        out: dict[str, float] = {}
        for part in self.items(col, "|"):
            chip, _, weight = part.partition(":")
            chip = chip.strip()
            try:
                w = float(weight)
            except ValueError:
                w = 0
            if chip not in known:
                self.fail(f"없는 업무 칩입니다: {chip}")
            elif chip in out:
                self.fail(f"업무 칩이 두 번 나옵니다: {chip}")
            elif not 0 < w <= 1.05:
                self.fail(f"업무 비중은 0보다 커야 합니다: {part}")
            out[chip] = w
        if not out:
            self.fail(f"'{col}'이(가) 비어 있습니다. 예: research:0.6|data:0.4")
        elif abs(sum(out.values()) - 1) > 0.05:
            self.fail(f"업무 비중의 합이 1이어야 합니다: {sum(out.values()):.2f}")
        return list(out.items())


def read_sheets(content: bytes, kind: str, result: Result) -> dict[str, list[Row]]:
    try:
        book = load_workbook(io.BytesIO(content), read_only=True, data_only=True)
    except Exception as exc:
        raise BadFile("엑셀(.xlsx) 파일을 읽을 수 없습니다") from exc
    out = {}
    for sheet, columns in SHEETS[kind].items():
        if sheet not in book.sheetnames:
            raise BadFile(f"'{sheet}' 시트가 없습니다. 양식을 내려받아 써 주세요")
        lines = book[sheet].iter_rows(values_only=True)
        header = [text(h) for h in next(lines, ())]
        missing = [c for c in columns if c not in header and c not in OPTIONAL_COLUMNS]
        if missing:
            raise BadFile(f"'{sheet}' 시트에 열이 없습니다: {', '.join(missing)}")
        rows = []
        for number, values in enumerate(lines, start=2):
            if number > 20001:
                raise BadFile("한 번에 20,000줄까지 올릴 수 있습니다")
            if any(text(v) for v in values):
                rows.append(Row(result, sheet, number, dict(zip(header, values))))
        out[sheet] = rows
    return out


# ---------------------------------------------------------------- 반영


def _upsert(db: Session, result: Result, sheet: str, model: type, parsed: list[tuple[Row, dict]], replace: bool) -> dict:
    """parsed의 값을 넣거나 고치고 {id: 객체}를 돌려준다."""
    existing = {r.id: r for r in db.scalars(select(model))}
    top = max((r.position for r in existing.values()), default=-1)
    seen: dict[str, Any] = {}
    for row, cols in parsed:
        key = cols["id"]
        if not key:
            continue
        if key in seen:
            row.fail(f"아이디가 파일 안에서 겹칩니다: {key}")
            continue
        obj = existing.get(key)
        if obj is None:
            top += 1
            obj = model(position=top, extra={}, **cols)
            db.add(obj)
            result.count(sheet, "added")
        else:
            for col, value in cols.items():
                setattr(obj, col, value)
            result.count(sheet, "updated")
        if hasattr(model, "active"):
            obj.active = True
        seen[key] = obj
    if replace and hasattr(model, "active"):
        for key, obj in existing.items():
            if key not in seen and obj.active:
                obj.active = False
                result.count(sheet, "retired")
    return seen


def _set_chips(obj: Course | Program, link: type, chips: list[tuple[str, float]]) -> None:
    current = {c.chip_id: c for c in obj.chips}
    links = []
    for n, (chip, w) in enumerate(chips):
        item = current.get(chip) or link(chip_id=chip)
        item.weight, item.position = w, n
        links.append(item)
    obj.chips = links


def _courses(db: Session, sheets: dict, result: Result, replace: bool) -> None:
    chips = set(db.scalars(select(Chip.id)))
    tracks = set(db.scalars(select(Track.id)))
    parsed, links, spread = [], {}, {}
    for r in sheets["과목"]:
        cols = {
            "id": r.txt("아이디", True, 60), "name": r.txt("과목명", True, 120), "credits": r.num("학점", 0.5, 30),
            "category": r.choice("구분", CATEGORIES), "track_id": r.choice("트랙", tracks, False),
            "shared_track_id": r.choice("공유트랙", tracks, False), "module": r.txt("모듈", limit=120),
            "grade": r.num("권장학년", 1, 4, True), "terms": r.terms("개설학기"),
            "required": True if r.yes("필수", False) else None, "prereq": r.items("선수과목") or None,
            "confirmed": r.yes("개설확인", True),
        }
        if "설명" in r.cells:  # 예전 양식으로 올리면 저장된 설명을 지우지 않는다
            cols["desc"] = r.txt("설명")
        links[cols["id"]] = r.chips("업무", chips)
        given = r.items("전체트랙")
        for t in given:
            if t not in tracks:
                r.fail(f"없는 트랙입니다: {t}")
        spread[cols["id"]] = given
        parsed.append((r, cols))
    known = {c["id"] for _, c in parsed} | (set() if replace else set(db.scalars(select(Course.id).where(Course.active))))
    for r, cols in parsed:
        for p in cols["prereq"] or []:
            if p not in known:
                r.fail(f"선수과목이 목록에 없습니다: {p}")
    if not result.errors:
        for key, obj in _upsert(db, result, "과목", Course, parsed, replace).items():
            _set_chips(obj, CourseChip, links[key])
            _set_tracks(obj, spread[key])


def _set_tracks(course: Course, given: list[str]) -> None:
    """이 과목을 인정하는 트랙 전체. 셋째 트랙부터는 '전체트랙' 열에만 적힌다."""
    main = [t for t in (course.track_id, course.shared_track_id) if t]
    extra = dict(course.extra or {})
    saved = extra.get("tracks", [])
    rest = given or (saved if set(main) <= set(saved) else [])  # 예전 양식이면 저장된 목록을 지킨다
    extra["tracks"] = list(dict.fromkeys([*main, *rest]))
    by_track = {t: v for t, v in extra.pop("byTrack", {}).items() if t in extra["tracks"]}
    if by_track:
        if course.track_id:
            by_track[course.track_id] = {"category": course.category, "grade": course.grade, "terms": course.terms,
                                         "required": bool(course.required)}
        extra["byTrack"] = by_track
    course.extra = extra


def _offerings(db: Session, sheets: dict, result: Result, replace: bool) -> None:
    known = set(db.scalars(select(Course.id)))
    new: dict[tuple, dict] = {}
    for r in sheets["개설과목"]:
        key = (r.num("연도", 2000, 2100, True), r.num("학기", 1, 2, True), r.choice("과목아이디", known))
        if key in new:
            r.fail(f"같은 학기에 과목이 두 번 나옵니다: {key[2]}")
        new[key] = {"confirmed": r.yes("개설확인", True), "note": r.txt("비고")}
    if result.errors:
        return
    terms = {k[:2] for k in new}
    current = {(o.year, o.semester, o.course_id): o for o in db.scalars(select(Offering))}
    for key, values in new.items():
        obj = current.get(key)
        if obj is None:
            db.add(Offering(year=key[0], semester=key[1], course_id=key[2], **values))
            result.count("개설과목", "added")
        else:
            obj.confirmed, obj.note = values["confirmed"], values["note"]
            result.count("개설과목", "updated")
    if replace:  # 파일에 나온 학기 안에서만 바꾼다
        for key, obj in current.items():
            if key[:2] in terms and key not in new:
                db.delete(obj)
                result.count("개설과목", "retired")


def _programs(db: Session, sheets: dict, result: Result, replace: bool) -> None:
    chips = set(db.scalars(select(Chip.id)))
    parsed, links = [], {}
    for r in sheets["비교과"]:
        cols = {
            "id": r.txt("아이디", True, 60), "name": r.txt("이름", True, 120), "kind": "비교과",
            "points": r.num("점수", 0, 200, True),  # 학교 규정: 한 프로그램은 200포인트를 넘을 수 없다
            "scale": r.num("규모", 0, 5), "terms": r.terms("운영학기"), "target": r.txt("대상", limit=120),
            "host": r.txt("주관", limit=120), "confirmed": r.yes("운영확인", True),
        }
        links[cols["id"]] = r.chips("업무", chips)
        parsed.append((r, cols))
    if not result.errors:
        for key, obj in _upsert(db, result, "비교과", Program, parsed, replace).items():
            _set_chips(obj, ProgramChip, links[key])


def _jobs(db: Session, sheets: dict, result: Result, replace: bool) -> None:
    chips = {c.id: c.color for c in db.scalars(select(Chip))}
    tracks = set(db.scalars(select(Track.id)))
    parsed = []
    for r in sheets["직업"]:
        related = r.items("관련트랙")
        for t in related:
            if t not in tracks:
                r.fail(f"없는 트랙입니다: {t}")
        parsed.append((r, {
            "id": r.txt("아이디", True, 60), "name": r.txt("직업명", True, 120),
            "field": r.choice("분야색", set(chips.values())), "summary": r.txt("설명"), "prep": r.txt("준비"),
            "tracks": related, "source": r.txt("출처", limit=200),
        }))
    ids = {c["id"] for _, c in parsed}
    tasks: dict[str, list[tuple[Row, dict]]] = {}
    for r in sheets["직업업무"]:
        job = r.choice("직업아이디", ids)
        tasks.setdefault(job, []).append((r, {
            "name": r.txt("업무이름", True, 120), "chip_id": r.choice("업무칩", set(chips)),
            "weight": r.num("비중", 0.01, 1),
        }))
    for r, cols in parsed:
        total = sum(t["weight"] for _, t in tasks.get(cols["id"], []))
        if abs(total - 1) > 0.05:
            r.fail(f"'직업업무' 비중의 합이 1이어야 합니다: {cols['id']} = {total:.2f}")
    if not result.errors:
        for key, obj in _upsert(db, result, "직업", Job, parsed, replace).items():
            current = {t.position: t for t in obj.tasks}
            rows = []
            for n, (_, t) in enumerate(tasks[key]):
                item = current.get(n) or JobTask(position=n)
                for col, value in t.items():
                    setattr(item, col, value)
                rows.append(item)
            obj.tasks = rows


def _rules(db: Session, sheets: dict, result: Result, replace: bool) -> None:
    labels = {"track1": "1트랙 전공", "track2": "2트랙 전공", "liberal": "교양", "free": "일반선택"}
    saved = {r.id: {c["key"]: c["label"] for c in r.category_credits} for r in db.scalars(select(RuleSet))}
    rules, split = [], {}
    for r in sheets["졸업요건"]:
        rid = r.txt("아이디", True, 40)
        needs = {"track1": r.num("1트랙", 0, 200), "track2": r.num("2트랙", 0, 200), "liberal": r.num("교양", 0, 200),
                 "free": r.num("일반선택", 0, 200)}
        total = r.num("총학점", 1, 200, True)
        if sum(needs.values()) != total:
            r.fail(f"영역별 학점의 합({sum(needs.values()):g})이 총학점({total})과 다릅니다")
        start = r.num("입학년도부터", 1990, 2100, True)
        end = r.num("입학년도까지", 1990, 2100, True, required=False)
        if end is not None and end < start:
            r.fail("'입학년도까지'가 '입학년도부터'보다 빠릅니다")
        names = labels | saved.get(rid, {})
        parts = {c: r.num(c, 0, 200, True, required=False) for c in LIBERAL_SPLIT}
        if any(v is not None for v in parts.values()):
            if sum(v or 0 for v in parts.values()) != needs["liberal"]:
                r.fail(f"필수·선필·일반교양의 합({sum(v or 0 for v in parts.values())})이 교양({needs['liberal']:g})과 다릅니다")
            split[rid] = [{"category": c, "need": v or 0} for c, v in parts.items()]
        elif LIBERAL_SPLIT[0] in r.cells:
            split[rid] = None
        rules.append((r, {
            "id": rid, "name": r.txt("이름", True, 120), "admission": r.choice("입학유형", ["신입", "편입", "학사편입"]),
            "entry_from": start, "entry_to": end, "total_credits": total,
            "category_credits": [{"key": k, "label": names[k], "need": int(v) if float(v).is_integer() else v}
                                 for k, v in needs.items()],
            "points_need": r.num("비교과점수", 0, 5000, True), "term_cap": r.num("학기상한", 1, 30, True),
            "note": r.txt("안내"), "source": r.txt("출처"),
        }))
    tracks = [(r, {
        "id": r.txt("아이디", True, 40), "name": r.txt("트랙명", True, 80), "college": r.txt("계열", True, 80),
        "goal": r.txt("교육목표"), "careers": r.items("진로", "|"), "modules": r.items("모듈", "|"),
        "certification": r.items("졸업인증", "|"), "selection_limit": r.txt("선발제한"),
    }) for r in sheets["트랙"]]
    if not result.errors:
        for key, obj in _upsert(db, result, "졸업요건", RuleSet, rules, replace).items():
            if key in split:
                rest = {k: v for k, v in (obj.extra or {}).items() if k != "liberalSplit"}
                obj.extra = rest | ({"liberalSplit": split[key]} if split[key] else {})
        _upsert(db, result, "트랙", Track, tracks, replace)


def _timetable(db: Session, sheets: dict, result: Result, replace: bool) -> None:
    """merge는 파일에 나온 과목만, replace는 파일에 나온 학기 전체를 새로 쓴다."""
    known, new = set(db.scalars(select(Course.id))), {}
    for r in sheets["시간표"]:
        untimed = not any(text(r.cells.get(c)) for c in ("요일", "시작", "끝"))  # 온라인이거나 시간이 아직 안 정해진 분반
        when = dict.fromkeys(("day", "start", "end")) if untimed else {
            "day": r.choice("요일", list("월화수목금토")), "start": r.clock("시작"), "end": r.clock("끝")}
        row = {"year": r.num("연도", 2000, 2100, True), "semester": r.num("학기", 1, 2, True), "course_id": r.choice("과목아이디", known),
               "section": r.txt("분반", True, 10) or "", **when, "online": r.num("온라인시간", 0, 20, required=False) or None,
               "professor": r.txt("교수", limit=60), "room": r.txt("강의실", limit=60), "sample": r.yes("예시", False)}
        if row["start"] and row["end"] and row["start"] >= row["end"]:
            r.fail(f"'끝'이 '시작'보다 빨라요: {row['start']}~{row['end']}")
        key = tuple(row[k] for k in ("year", "semester", "course_id", "section", "day", "start"))
        if key in new:
            r.fail("같은 분반의 같은 시간이 두 번 나옵니다")
        new[key] = row
    if result.errors:
        return
    terms, courses = {k[:2] for k in new}, {k[:3] for k in new}
    for obj in list(db.scalars(select(Section))):
        key = (obj.year, obj.semester, obj.course_id)
        if key in courses or (replace and key[:2] in terms):
            db.delete(obj)
            if key not in courses:
                result.count("시간표", "retired")
    db.flush()
    for row in new.values():
        db.add(Section(**row))
        result.count("시간표", "added")


def _notices(db: Session, sheets: dict, result: Result, replace: bool) -> None:
    chips, tracks, programs = (set(db.scalars(select(m.id))) for m in (Chip, Track, Program))
    parsed = []
    for r in sheets["공지"]:
        cols = {"id": r.txt("아이디", True, 60), "title": r.txt("제목", True, 200), "kind": r.txt("종류", True, 20), "due": r.date("마감일"),
                "posted_at": r.date("게시일"), "url": r.txt("주소", limit=500), "board": r.txt("게시판", limit=60), "tracks": r.items("트랙"),
                "chips": r.items("업무"), "ref_id": r.choice("비교과아이디", programs, False)}
        if cols["url"] and not cols["url"].startswith(("https://", "http://")):
            r.fail(f"'주소'는 http로 시작해야 합니다: {cols['url']}")
        for col, options in (("tracks", tracks), ("chips", chips)):
            for x in cols[col]:
                if x not in options:
                    r.fail(f"없는 {'트랙' if col == 'tracks' else '업무 칩'}입니다: {x}")
        parsed.append((r, cols))
    if not result.errors:
        _upsert(db, result, "공지", Notice, parsed, replace)


def _items(db: Session) -> dict[str, dict]:
    """계획에 담을 수 있는 모든 항목. {id: {kind, name, desc, chips}}"""
    out = {c.id: {"kind": "교과", "name": c.name, "desc": f"{c.category} · {c.credits:g}학점", "chips": [(x.chip_id, x.weight) for x in c.chips]}
           for c in db.scalars(select(Course).where(Course.active).order_by(Course.position))}
    out |= {p.id: {"kind": "비교과", "name": p.name, "desc": p.host, "chips": [(x.chip_id, x.weight) for x in p.chips]}
            for p in db.scalars(select(Program).where(Program.active).order_by(Program.position))}
    for key in ("systemItems", "outsideItems"):
        for x in db.get(ReferenceBlob, key).value:
            out[x["id"]] = {"kind": x["kind"], "name": x["name"], "desc": x.get("desc"), "chips": [(c["chip"], c["w"]) for c in x.get("chips", [])]}
    return out


def _plans(db: Session, sheets: dict, result: Result, replace: bool) -> None:
    """센터 추천 계획. 한 줄이 계획 안의 항목 하나이고, 이름·트랙·직업·소개는 첫 줄에만 적어도 된다."""
    items, tracks = _items(db), set(db.scalars(select(Track.id)))
    jobs = {j.id: j.name for j in db.scalars(select(Job).where(Job.active))}
    jobs |= {j["id"]: j["name"] for j in getattr(db.get(ReferenceBlob, "streetJobs"), "value", [])}
    colors = {c.id: c.color for c in db.scalars(select(Chip))}
    plans: dict[str, dict] = {}
    heads = {"title": "계획이름", "track1": "1트랙", "track2": "2트랙", "destination": "관심직업", "story": "소개"}
    for r in sheets["추천 계획"]:
        key = r.txt("계획아이디", True, 80)
        head = {"title": r.txt("계획이름", limit=120), "track1": r.choice("1트랙", tracks, False), "track2": r.choice("2트랙", tracks, False),
                "destination": r.choice("관심직업", jobs.keys(), False), "story": r.txt("소개")}
        term, kind, ref = r.num("학기", 1, 12, True), r.choice("구분", LEAF_KINDS), r.choice("항목아이디", items.keys())
        custom = r.txt("직접적은이름", limit=200)
        plan = plans.setdefault(key, {"title": None, "track1": None, "track2": None, "destination": None, "story": None, "leaves": []})
        for k, value in head.items():
            if value and plan[k] and plan[k] != value and k != "story":
                r.fail(f"같은 계획인데 '{heads[k]}'이(가) 앞 줄과 다릅니다")
            plan[k] = plan[k] or value
        if plan["track1"] and plan["track1"] == plan["track2"]:
            r.fail("1트랙과 2트랙이 같습니다")
        if ref in items and items[ref]["kind"] != kind:
            r.fail(f"{ref}은(는) {items[ref]['kind']} 항목입니다")
        if any(x["refId"] == ref and (kind == "교과" or (x["term"] == term and x.get("customName") == custom)) for x in plan["leaves"]):
            r.fail(f"같은 항목이 이 계획에 이미 있습니다: {ref}")
        plan["leaves"].append({"term": term, "kind": kind, "refId": ref} | ({"customName": custom} if custom else {}))
    if result.errors:
        return
    current = {road.id: road for road in db.scalars(select(Road).where(Road.center))}
    for n, (key, plan) in enumerate(plans.items()):
        plan["leaves"].sort(key=lambda x: x["term"])
        mix: Counter = Counter()
        for x in plan["leaves"]:
            for chip, w in items[x["refId"]]["chips"]:
                mix[colors[chip]] += w
        rid, job = f"center-{key}", jobs.get(plan["destination"])
        data = {"id": rid, "title": plan["title"] or key, "track1": plan["track1"], "track2": plan["track2"], "destination": plan["destination"],
                "colorMix": {k: round(v / sum(mix.values()), 2) for k, v in mix.items()}, "keywords": [*([job] if job else []), "센터 추천"],
                "leaves": plan["leaves"], "story": plan["story"] or "진로센터가 추천하는 계획이에요."}
        road = current.get(rid) or Road(id=rid, imports=0, center=True)
        result.count("추천 계획", "updated" if rid in current else "added")
        road.position, road.badge, road.data = -1000 + n, "센터 추천", data
        road.track1, road.track2, road.destination = plan["track1"], plan["track2"], plan["destination"]
        db.add(road)
    if replace:
        for rid, road in current.items():
            if rid.removeprefix("center-") not in plans:
                db.delete(road)
                result.count("추천 계획", "retired")


IMPORTERS = {"courses": _courses, "offerings": _offerings, "programs": _programs, "jobs": _jobs, "rules": _rules,
             "timetable": _timetable, "notices": _notices, "plans": _plans}


def run_import(db: Session, kind: str, content: bytes, replace: bool) -> Result:
    """검증하고 세션에 반영한다. commit이나 rollback은 부른 쪽에서 한다."""
    result = Result()
    sheets = read_sheets(content, kind, result)
    if not any(sheets.values()):
        raise BadFile("내용이 비어 있습니다")
    IMPORTERS[kind](db, sheets, result, replace)
    if not result.errors:
        db.flush()
    return result


# ---------------------------------------------------------------- 양식


def _chips_text(chips: list) -> str:
    return "|".join(f"{c.chip_id}:{c.weight:g}" for c in chips)


def _yn(value: Any) -> str:
    return "Y" if value else "N"


def current_rows(db: Session, kind: str) -> dict[str, list[list]]:
    def every(model):
        where = [model.active] if hasattr(model, "active") else []
        return list(db.scalars(select(model).where(*where).order_by(model.position)))

    terms = lambda t: ",".join(map(str, t))  # noqa: E731
    if kind == "courses":
        return {"과목": [[c.id, c.name, c.credits, c.category, c.track_id, c.shared_track_id, c.module, c.grade,
                        terms(c.terms), _chips_text(c.chips), _yn(c.required), ",".join(c.prereq or []),
                        _yn(c.confirmed), c.desc, ",".join((c.extra or {}).get("tracks", []))] for c in every(Course)]}
    if kind == "offerings":
        saved = db.execute(select(Offering, Course.name).join(Course).order_by(Offering.year, Offering.semester, Course.position))
        return {"개설과목": [[o.year, o.semester, o.course_id, name, _yn(o.confirmed), o.note] for o, name in saved]}
    if kind == "programs":
        return {"비교과": [[p.id, p.name, p.points, p.scale, terms(p.terms), p.target, p.host, _chips_text(p.chips),
                         _yn(p.confirmed)] for p in every(Program)]}
    if kind == "jobs":
        jobs = every(Job)
        return {"직업": [[j.id, j.name, j.field, j.summary, j.prep, ",".join(j.tracks), j.source] for j in jobs],
                "직업업무": [[j.id, t.name, t.chip_id, t.weight] for j in jobs for t in j.tasks]}
    if kind == "timetable":
        saved = db.execute(select(Section, Course.name).join(Course).order_by(Section.year, Section.semester, Course.position, Section.section, Section.id))
        return {"시간표": [[x.year, x.semester, x.course_id, name, x.section, x.day, x.start, x.end, x.professor, x.room, _yn(x.sample), x.online] for x, name in saved]}
    if kind == "notices":
        return {"공지": [[n.id, n.title, n.kind, n.due, n.posted_at, n.url, n.board, ",".join(n.tracks), ",".join(n.chips), n.ref_id] for n in every(Notice)]}
    if kind == "plans":
        lines = []
        for road in db.scalars(select(Road).where(Road.center).order_by(Road.position)):
            d = road.data
            for n, x in enumerate(d["leaves"]):
                head = [d["title"], d["track1"], d["track2"], d["destination"], d["story"]] if n == 0 else [None] * 5
                lines.append([road.id.removeprefix("center-"), *head, x["term"], x["kind"], x["refId"], x.get("customName")])
        return {"추천 계획": lines}
    split = lambda r: [next((x["need"] for x in (r.extra or {}).get("liberalSplit") or [] if x["category"] == c), None) for c in LIBERAL_SPLIT]  # noqa: E731
    need = lambda r, k: next(c["need"] for c in r.category_credits if c["key"] == k)  # noqa: E731
    return {
        "졸업요건": [[r.id, r.name, r.admission, r.entry_from, r.entry_to, r.total_credits, need(r, "track1"),
                  need(r, "track2"), need(r, "liberal"), need(r, "free"), r.points_need, r.term_cap, r.note, r.source, *split(r)]
                 for r in every(RuleSet)],
        "트랙": [[t.id, t.name, t.college, t.goal, "|".join(t.careers), "|".join(t.modules), "|".join(t.certification),
                t.selection_limit] for t in every(Track)],
    }


def build_workbook(db: Session, kind: str, blank: bool) -> bytes:
    book = Workbook()
    book.remove(book.active)
    data = {} if blank else current_rows(db, kind)
    helpers = {
        "업무 목록": [["업무칩", "이름", "색"]] + [[c.id, c.name, c.color] for c in db.scalars(select(Chip).order_by(Chip.position))],
        "트랙 목록": [["트랙아이디", "이름"]] + [[t.id, t.name] for t in db.scalars(select(Track).order_by(Track.position))],
    }
    if kind in ("offerings", "timetable"):
        helpers = {"과목 목록": [["과목아이디", "과목명"]] + [
            [c.id, c.name] for c in db.scalars(select(Course).where(Course.active).order_by(Course.position))]}
    if kind == "plans":
        helpers = {
            "적는 법": [["칸", "설명"], ["계획아이디", "같은 계획의 줄은 같은 아이디로 적어요 (예: plan-1)"],
                     ["계획이름 · 1트랙 · 2트랙 · 관심직업 · 소개", "계획의 첫 줄에만 적어도 돼요"], ["학기", "1~12 (1학년 1학기 = 1)"],
                     ["구분", " / ".join(LEAF_KINDS)], ["항목아이디", "'항목 목록' 시트의 아이디"], ["직접적은이름", "교외 활동에 구체적인 이름을 붙일 때 (예: 컴퓨터활용능력 1급)"]],
            "항목 목록": [["항목아이디", "이름", "구분", "설명"]] + [[i, x["name"], x["kind"], x["desc"]] for i, x in _items(db).items()],
            "트랙 목록": helpers["트랙 목록"],
            "직업 목록": [["직업아이디", "이름"]] + [[j.id, j.name] for j in db.scalars(select(Job).where(Job.active).order_by(Job.position))],
        }
    pages = {name: [cols, *data.get(name, [])] for name, cols in SHEETS[kind].items()} | helpers
    for name, lines in pages.items():
        sheet = book.create_sheet(name)
        for line in lines:
            sheet.append(line)
        for i, head in enumerate(lines[0], start=1):
            cell = sheet.cell(1, i)
            cell.font, cell.fill = Font(bold=True), PatternFill("solid", fgColor="E8EEF7")
            letter = get_column_letter(i)
            sheet.column_dimensions[letter].width = 28 if head in ("업무", "설명", "교육목표", "안내", "출처", "과목명", "이름", "제목", "주소", "소개") else 14
            if head in ("개설학기", "운영학기"):  # '1,2'가 숫자로 바뀌지 않게 글자 서식으로 둔다
                for n in range(2, max(len(lines), 200) + 1):
                    sheet.cell(n, i).number_format = "@"
        sheet.freeze_panes = "A2"
    out = io.BytesIO()
    book.save(out)
    return out.getvalue()
