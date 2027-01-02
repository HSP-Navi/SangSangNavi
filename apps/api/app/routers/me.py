"""가입, 로그인, 내 데이터 저장과 불러오기."""
import datetime as dt

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, or_, select, update
from sqlalchemy.dialects import postgresql, sqlite
from sqlalchemy.orm import Session

from .. import demo
from ..alerts import pick_notices, pick_schedule
from ..config import settings
from ..db import get_db
from ..models import Chip, History, Job, ReferenceBlob, Student, Track, Visit
from ..plans import compare, school_term
from ..schemas import AptitudeIn, DemoLogin, SaveIn, SignupIn, SuggestIn, VisitIn
from ..security import current_student, issue_token
from ..students import apply_student, create_student, nickname
from ..suggest import suggest

router = APIRouter(prefix="/api", tags=["학생"])
KST = dt.timezone(dt.timedelta(hours=9))
REAL_PEERS = 20  # 같은 트랙의 실제 학생이 이만큼 모이기 전에는 예시 숫자를 준다
HIDE_UNDER = 5  # 누구인지 짐작할 수 있는 작은 숫자는 빼고 준다


def today() -> dt.date:
    return dt.datetime.now(KST).date()


def kst(t: dt.datetime) -> dt.datetime:
    return t.astimezone(KST) if t.tzinfo else t.replace(tzinfo=KST)


def payload(student: Student) -> dict:
    """nickname은 학생이 안 정했어도 늘 있다(지어 준 별명). 정한 별명은 student.nickname에 들어 있다."""
    return {"student": student.to_json(), "settings": student.settings, "version": student.version, "nickname": nickname(student),
            "example": student.is_example}


@router.get("/demo/students")
def demo_students(db: Session = Depends(get_db)) -> dict:
    if not settings.demo_mode:
        return {"items": []}
    students = db.scalars(select(Student).where(Student.is_example, Student.persona.is_not(None)).order_by(Student.created_at, Student.id))
    names = dict(db.execute(select(Track.id, Track.name)).all())
    return {"items": [{"id": s.id, "persona": s.persona, "tagline": s.tagline, "about": _about(s, names)} for s in students]}


def _about(s: Student, names: dict[str, str]) -> str:
    """'2학년, 지식정보문화 + 빅데이터'"""
    tracks = " + ".join(names[t].removesuffix("트랙") for t in (s.track1, s.track2) if t in names)
    kind = "" if s.admission == "신입" else f" {'일반' if s.admission == '편입' else ''}{s.admission}"
    return f"{min(4, (s.current_term + 1) // 2)}학년{kind}, {tracks or (s.profile_extra or {}).get('dept', '') + ', 트랙 안 정함'}"


@router.post("/demo/login")
def demo_login(body: DemoLogin, db: Session = Depends(get_db)) -> dict:
    student = db.get(Student, body.studentId) if settings.demo_mode else None
    if student is None or not student.is_example or student.persona is None:
        raise HTTPException(404, "예시 학생이 아닙니다")
    return payload(student) | {"token": issue_token("student", student.id)}


@router.post("/demo/start", status_code=201)
def demo_start(db: Session = Depends(get_db)) -> dict:
    """예시 학생으로 둘러보기. 누를 때마다 새로 하나를 만들어 주어서, 여럿이 함께 둘러봐도 서로 섞이지 않는다."""
    if not settings.demo_mode:
        raise HTTPException(404, "둘러보기를 쓰지 않습니다")
    student = demo.start(db)
    return payload(student) | {"token": issue_token("student", student.id, demo.KEEP.days * 86400)}


@router.post("/students", status_code=201)
def signup(body: SignupIn, db: Session = Depends(get_db)) -> dict:
    if db.get(Student, body.student.id):
        raise HTTPException(409, "이미 있는 학생 id입니다")
    student = create_student(db, body.student.model_dump(exclude_unset=True), settings=body.settings)
    db.commit()
    return payload(student) | {"token": issue_token("student", student.id)}


@router.get("/me")
def read_me(student: Student = Depends(current_student)) -> dict:
    return payload(student)


@router.put("/me")
def save_me(body: SaveIn, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """학생 데이터 전체 저장. version이 서버와 다르면 다른 기기에서 먼저 저장한 것이라 409를 준다."""
    if body.student.id != student.id:
        raise HTTPException(403, "다른 학생의 데이터는 저장할 수 없습니다")
    claimed = db.execute(
        update(Student).where(Student.id == student.id, Student.version == body.version)
        .values(version=Student.version + 1).execution_options(synchronize_session=False))
    if claimed.rowcount == 0:
        db.rollback()
        db.refresh(student)
        raise HTTPException(409, {"message": "다른 기기에서 먼저 저장했습니다", "version": student.version})
    db.refresh(student, ["version"])
    apply_student(student, body.student.model_dump(exclude_unset=True))
    if body.settings is not None:
        student.settings = body.settings
    db.commit()
    return {"version": student.version}


@router.delete("/me", status_code=204)
def delete_me(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    """탈퇴. 계획, 기록, 친구, 1:1 대화가 모두 지워진다. 꿀수다에 쓴 말은 별명만 남고 누구인지는 지워진다."""
    if student.is_example and student.demo_of is None:
        raise HTTPException(403, "예시 학생은 지울 수 없습니다")
    demo.erase(db, student)
    db.commit()


@router.post("/me/reset")
def reset_me(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """예시 학생을 처음 상태로 되돌린다."""
    if not student.is_example or demo.first_state(student.demo_of or student.id) is None:
        raise HTTPException(403, "예시 학생만 되돌릴 수 있습니다")
    demo.restart(db, student)
    return payload(student)


@router.get("/me/alerts")
def my_alerts(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """알리미. items는 나에게 맞는 공지와 그 까닭, others는 그 밖의 공지, schedule은 다가오는 학교 일정."""
    items, others = pick_notices(db, student, today())
    return {"items": items, "others": others, "schedule": pick_schedule(db, student, today())}


# ---------------------------------------------------------------- 진로검사


def _aptitude(db: Session, student: Student) -> dict:
    """여섯 색 점수를 큰 순서로, 그 색의 일이 많은 직업과 함께 준다."""
    saved = (student.extra or {}).get("aptitude") or {}
    scores = saved.get("scores")
    if not scores:
        return {"aptitude": None, "types": [], "jobs": [], "version": student.version}
    kinds = db.get(ReferenceBlob, "aptitudeTypes").value
    colors = dict(db.execute(select(Chip.id, Chip.color)).all())
    length = sum(v * v for v in scores.values()) ** 0.5 or 1
    found = []
    for job in db.scalars(select(Job).where(Job.active).order_by(Job.position)):
        mix: dict[str, float] = {}
        for t in job.tasks:
            mix[colors[t.chip_id]] = mix.get(colors[t.chip_id], 0) + t.weight
        size = sum(v * v for v in mix.values()) ** 0.5 or 1
        near = any(t and t in job.tracks for t in (student.track1, student.track2))
        found.append((sum(scores.get(c, 0) * v for c, v in mix.items()) / length / size + (0.15 if near else 0), job, near))
    found.sort(key=lambda x: -x[0])
    return {"aptitude": saved, "version": student.version,
            "types": [{"color": c, "name": kinds[c], "score": v} for c, v in sorted(scores.items(), key=lambda x: -x[1])],
            "jobs": [{"id": j.id, "name": j.name, "field": j.field, "myTrack": near} for _, j, near in found[:6]]}


@router.get("/me/aptitude")
def read_aptitude(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """진로검사 결과. 안 했으면 aptitude가 null이다."""
    return _aptitude(db, student)


@router.post("/me/aptitude")
def take_aptitude(body: AptitudeIn, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """검사 결과를 저장한다. 24문항 답(answers)이면 채점하고, 고용24 점수(scores)면 그대로 받는다.

    학생 데이터가 바뀌므로 돌려준 version을 다음 저장에 쓴다."""
    if body.scores is not None:
        if len(body.scores) != 6 or not all(body.scores.values()):
            raise HTTPException(422, "여섯 가지 점수를 모두 적어 주세요")
        saved = {c: round(v / 100, 2) for c, v in body.scores.items()}
        _save_extra(db, student, aptitude={"source": "고용24", "date": today().isoformat(), "scores": saved})
        return _aptitude(db, student)
    questions = db.get(ReferenceBlob, "aptitudeQuestions").value
    if set(body.answers) != {q["id"] for q in questions}:
        raise HTTPException(422, f"{len(questions)}문항에 모두 답해 주세요")
    by_color: dict[str, list[float]] = {}
    for q in questions:
        by_color.setdefault(q["color"], []).append((body.answers[q["id"]] - 1) / 4)
    scores = {c: round(sum(v) / len(v), 2) for c, v in by_color.items()}
    _save_extra(db, student, aptitude={"source": "간단 검사", "date": today().isoformat(), "scores": scores})
    return _aptitude(db, student)


@router.delete("/me/aptitude")
def drop_aptitude(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    _save_extra(db, student, aptitude=None)
    return _aptitude(db, student)


def _save_extra(db: Session, student: Student, **values) -> None:
    """화면이 통째로 저장하는 것과 겹쳐도 잃지 않도록 줄을 잠그고 version을 올린다."""
    db.refresh(student, with_for_update=True)
    student.extra = {k: v for k, v in ((student.extra or {}) | values).items() if v is not None}
    student.version += 1
    db.commit()


# ---------------------------------------------------------------- 계획


@router.get("/me/plans")
def my_plans(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """세워 둔 계획을 나란히 견준다. 만들기, 복사, 이름 바꾸기, 지우기는 PUT /api/me로 한다."""
    return {"items": compare(db, student)}


@router.post("/me/timetable/suggest")
def suggest_timetable(body: SuggestIn, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """추천 시간표. 저장하지 않는다. 마음에 들면 화면이 student.timetable에 넣어 PUT /api/me로 저장한다."""
    year, semester = school_term(today())
    if body.year or body.semester:
        if not (body.year and body.semester):
            raise HTTPException(422, "year와 semester는 함께 주세요")
        ahead = (body.year - year) * 2 + body.semester - semester
        year, semester = body.year, body.semester
    else:
        ahead = 1
        year, semester = (year + 1, 1) if semester == 2 else (year, 2)
    term = body.term or min(16, max(1, student.current_term + ahead))
    return suggest(db, student, year, semester, term, body.mode, body.credits, set(body.include), set(body.exclude))


@router.get("/peers")
def peers(track: str | None = None, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """같은 트랙 학생 가운데 몇 명이 무엇을 들었는지. track을 안 주면 내 1트랙."""
    track = track or student.track1
    if not track:
        return {"track": None, "source": None, "total": 0, "items": {}}
    same = [~Student.is_example, or_(Student.track1 == track, Student.track2 == track)]
    total = db.scalar(select(func.count()).select_from(Student).where(*same))
    if total < REAL_PEERS:
        saved = db.get(ReferenceBlob, "peerSample")
        return {"track": track, "source": "sample"} | (saved.value if saved else {}).get(track, {"total": 0, "items": {}})
    people = func.count(func.distinct(History.student_id))
    found = db.execute(select(History.ref_id, people).join(Student, Student.id == History.student_id)
                       .where(*same, History.status.in_(("done", "doing")), ~History.ref_id.startswith("custom-"), ~History.ref_id.startswith("prior-"))
                       .group_by(History.ref_id).having(people >= HIDE_UNDER).order_by(people.desc()))
    return {"track": track, "source": "real", "total": total, "items": dict(found.all())}


@router.post("/visits", status_code=204)
def visit(body: VisitIn, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    dialect = postgresql if db.get_bind().dialect.name == "postgresql" else sqlite
    db.execute(dialect.insert(Visit).values(
        day=today(), student_key=student.id, grade=min(4, (student.current_term + 1) // 2), screen=body.screen,
        example=student.is_example,
    ).on_conflict_do_nothing())
    db.commit()
