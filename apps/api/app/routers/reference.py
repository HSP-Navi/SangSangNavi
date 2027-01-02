"""기준 데이터 조회. 로그인 없이 볼 수 있다."""
import gzip
import hashlib
import json

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import (
    Chip, Course, CourseChip, Job, JobTask, Notice, Offering, Program, ProgramChip, ReferenceBlob, RuleSet, Section, Track, UploadLog,
)
from ..plans import find_rule

router = APIRouter(prefix="/api", tags=["기준 데이터"])
SCREEN_NOTICES = ("비교과", "공모전", "학사일정")  # 지금 화면은 이 밖의 종류를 모두 '공모전 마감'으로 적는다


def rows(db: Session, model, *where) -> list[dict]:
    return [r.to_json() for r in db.scalars(select(model).where(*where).order_by(model.position, model.id))]


# 기준 데이터는 엑셀 업로드로만 바뀐다. 마지막 업로드가 그대로면 만들어 둔 응답을 다시 쓴다.
# (seed --reset으로 갈아 끼웠을 때는 서버를 다시 켠다)
_cache: dict[str, tuple[tuple, tuple[bytes, bytes, str]]] = {}


def big_json(name: str, extra: tuple, build, db: Session, if_none_match: str | None, accept_encoding: str) -> Response:
    """크고 잘 안 바뀌는 응답. 한 번 만들어 압축해 두고, 받아 둔 것이 그대로면 304만 보낸다."""
    last = db.execute(select(UploadLog.id, UploadLog.created_at).order_by(UploadLog.id.desc()).limit(1)).first()
    key = (*(last or ()), *extra)
    if name not in _cache or _cache[name][0] != key:
        body = json.dumps(build(db), ensure_ascii=False, separators=(",", ":")).encode()
        _cache[name] = key, (body, gzip.compress(body, 6), f'"{hashlib.sha256(body).hexdigest()[:20]}"')
    body, packed, etag = _cache[name][1]
    headers = {"ETag": etag, "Cache-Control": "no-cache", "Vary": "Accept-Encoding"}
    if if_none_match and etag in if_none_match:
        return Response(status_code=304, headers=headers)
    if "gzip" in accept_encoding:
        return Response(packed, media_type="application/json", headers=headers | {"Content-Encoding": "gzip"})
    return Response(body, media_type="application/json", headers=headers)


@router.get("/reference")
def reference(
    if_none_match: str | None = Header(None), accept_encoding: str = Header(""), db: Session = Depends(get_db),
) -> Response:
    """화면이 JS에 갖고 있던 고정 데이터 전체. 키 이름은 mock.json과 같다."""
    return big_json("reference", (), build_reference, db, if_none_match, accept_encoding)


def build_reference(db: Session) -> dict:
    out = {b.key: b.value for b in db.scalars(select(ReferenceBlob).where(ReferenceBlob.key != "peerSample"))}
    # 지금 화면은 마감일이 꼭 있어야 한다. 전체 공지는 /api/notices에 있다
    out["notices"] = rows(db, Notice, Notice.active, Notice.due.is_not(None), Notice.kind.in_(SCREEN_NOTICES))
    out |= {"chips": rows(db, Chip), "tracks": rows(db, Track), "ruleSets": rows(db, RuleSet)}
    retired = {}
    for key, model in {"courses": Course, "programs": Program, "jobs": Job}.items():
        out[key] = rows(db, model, model.active)
        retired[key] = rows(db, model, ~model.active)
    # 목록에서 빠졌지만 이미 들은 학생이 있을 수 있는 항목. 이름을 찾을 때만 쓴다.
    out["retired"] = retired
    return out


@router.get("/courses")
def courses(
    year: int | None = None, semester: int | None = None, category: str | None = None, track: str | None = None,
    grade: int | None = None, chip: str | None = None, q: str | None = None, db: Session = Depends(get_db),
) -> dict:
    """학기별 과목. year와 semester를 함께 주면 실제 개설 목록을, 올린 목록이 없으면 교육과정상 예상 학기를 쓴다."""
    if semester not in (None, 1, 2):
        raise HTTPException(422, "semester는 1 또는 2입니다")
    where = [Course.active]
    if chip:
        where.append(Course.id.in_(select(CourseChip.course_id).where(CourseChip.chip_id == chip)))
    if q:
        where.append(Course.name.icontains(q, autoescape=True))
    items = rows(db, Course, *where)
    if track:  # 한 과목이 네 트랙까지 걸쳐 있어 전체 트랙 목록으로 찾고, 그 트랙에서의 구분과 학년으로 보여 준다
        items = [c | c.get("byTrack", {}).get(track, {}) for c in items if track in c["tracks"]]
    items = [c for c in items if category in (None, c["category"]) and grade in (None, c["grade"])]
    source = None
    if semester:
        source = "expected"
        if year:
            opened = {o.course_id: o for o in db.scalars(
                select(Offering).where(Offering.year == year, Offering.semester == semester))}
            if opened:
                source = "official"
                items = [c | {"confirmed": opened[c["id"]].confirmed} for c in items if c["id"] in opened]
        if source == "expected":
            items = [c for c in items if semester in c["terms"]]
    return {"source": source, "items": items}


@router.get("/timetable")
def timetable(
    year: int, semester: int, track: str | None = None, grade: int | None = None, course: list[str] | None = Query(None),
    db: Session = Depends(get_db),
) -> dict:
    """한 학기 시간표. sample이 true인 줄은 아직 확정되지 않아 작년 같은 학기의 실제 시간표로 예상한 것이다."""
    found = db.execute(select(Section, Course).join(Course, Course.id == Section.course_id)
                       .where(Section.year == year, Section.semester == semester, *([Section.course_id.in_(course)] if course else []))
                       .order_by(Course.position, Section.section, Section.id))
    items = []
    for s, c in found:
        view = (c.extra or {}).get("byTrack", {}).get(track, {}) if track else {}
        mine = (c.extra or {}).get("tracks") or [c.track_id, c.shared_track_id]
        level = view.get("grade", c.grade)
        if (track and track not in mine) or grade not in (None, level):
            continue
        items.append(s.to_json() | {"name": c.name, "credits": c.credits, "category": view.get("category", c.category), "grade": level})
    return {"year": year, "semester": semester, "sample": any(i.get("sample") for i in items), "items": items}


@router.get("/notices")
def notices(kind: str | None = None, track: str | None = None, q: str | None = None, db: Session = Depends(get_db)) -> dict:
    """학교 공지와 비교과 신청 마감. 지난 것도 함께 준다. 나에게 맞는 것만 고른 목록은 /api/me/alerts."""
    where = [Notice.active]
    if kind:
        where.append(Notice.kind == kind)
    if q:
        where.append(Notice.title.icontains(q, autoescape=True))
    return {"items": [n for n in rows(db, Notice, *where) if not track or track in n["tracks"]]}


@router.get("/programs")
def programs(semester: int | None = None, chip: str | None = None, db: Session = Depends(get_db)) -> dict:
    where = [Program.active]
    if chip:
        where.append(Program.id.in_(select(ProgramChip.program_id).where(ProgramChip.chip_id == chip)))
    items = rows(db, Program, *where)
    return {"items": [p for p in items if semester is None or semester in p["terms"]]}


@router.get("/track-programs")
def track_programs(track: str | None = None, db: Session = Depends(get_db)) -> dict:
    """트랙 학생만 신청하는 비교과. 전교생 추천에 섞이지 않도록 /api/programs와 나눴다."""
    saved = db.get(ReferenceBlob, "trackPrograms")
    return {"items": [p for p in (saved.value if saved else []) if not track or track in p["tracks"]]}


@router.get("/jobs")
def jobs(field: str | None = None, chip: str | None = None, q: str | None = None, db: Session = Depends(get_db)) -> dict:
    where = [Job.active]
    if field:
        where.append(Job.field == field)
    if chip:
        where.append(Job.id.in_(select(JobTask.job_id).where(JobTask.chip_id == chip)))
    if q:
        where.append(Job.name.icontains(q, autoescape=True))
    return {"items": rows(db, Job, *where)}


@router.get("/rule-sets/match")
def match_rule(admission: str, entry_year: int, db: Session = Depends(get_db)) -> dict:
    """입학 유형과 입학 연도에 맞는 졸업 규칙."""
    rule = find_rule(db, admission, entry_year)
    if rule is None:
        raise HTTPException(404, "맞는 졸업 규칙이 없습니다")
    return rule.to_json()
