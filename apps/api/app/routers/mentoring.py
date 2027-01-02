"""멘토링: 선배의 계획을 보고 물어본다. 이름과 연락처는 서로 보이지 않는다.

진짜 졸업생의 답은 센터가 관리자 화면에서 대신 올린다. 지어낸 선배는 화면이 그 선배의 자료로 답을 만들어 저장한다(시연할 때만).
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import chat
from ..config import settings
from ..db import get_db
from ..models import Alumni, MentorMessage, MentorThread, Student
from ..schemas import MentorAnswerIn, MentorAskIn, MentorKeepIn
from ..security import light_student

router = APIRouter(prefix="/api/mentoring", tags=["멘토링"])
MAX_LINES = 400


def line_json(m: MentorMessage) -> dict:
    return {"id": m.id, "mine": m.by_student, "body": m.body, "at": chat.aware(m.created_at).isoformat()} | m.meta


def thread_json(t: MentorThread, lines: list[MentorMessage], example: bool) -> dict:
    return {"alumniId": t.alumni_id, "topic": t.topic, "showsPlan": t.shows_plan, "appointment": t.appointment, "kept": t.kept, "waiting": t.waiting,
            "example": example, "messages": [line_json(m) for m in lines]}


def lines_of(db: Session, thread_ids: list[int]) -> dict[int, list[MentorMessage]]:
    out: dict[int, list[MentorMessage]] = {i: [] for i in thread_ids}
    for m in db.scalars(select(MentorMessage).where(MentorMessage.thread_id.in_(thread_ids)).order_by(MentorMessage.id)):
        out[m.thread_id].append(m)
    return out


def _find(db: Session, alumni_id: str, student: Student, lock: bool = True) -> MentorThread | None:
    found = select(MentorThread).where(MentorThread.student_id == student.id, MentorThread.alumni_id == alumni_id)
    return db.scalar(found.with_for_update() if lock else found)


def _one(db: Session, t: MentorThread) -> dict:
    return thread_json(t, lines_of(db, [t.id])[t.id], db.get(Alumni, t.alumni_id).is_example)


@router.get("")
def mentoring(student: Student = Depends(light_student), db: Session = Depends(get_db)) -> dict:
    """내가 선배와 나눈 대화 전부."""
    threads = db.execute(select(MentorThread, Alumni.is_example).join(Alumni, Alumni.id == MentorThread.alumni_id)
                         .where(MentorThread.student_id == student.id).order_by(MentorThread.id)).all()
    lines = lines_of(db, [t.id for t, _ in threads])
    return {"items": [thread_json(t, lines[t.id], example) for t, example in threads]}


@router.post("/{alumni_id}/messages", status_code=201)
def ask(alumni_id: str, body: MentorAskIn, student: Student = Depends(light_student), db: Session = Depends(get_db)) -> dict:
    """선배에게 물어보기. 첫 질문이면 대화가 생긴다. 답을 기다리는 동안에는 더 보낼 수 없다."""
    alumni = db.get(Alumni, alumni_id)
    if alumni is None or not alumni.active or alumni.data.get("model"):
        raise HTTPException(404, "물어볼 수 있는 선배가 아닙니다")
    chat.no_contact(body.body)
    thread = _find(db, alumni_id, student)
    if thread is None:
        thread = MentorThread(student_id=student.id, alumni_id=alumni_id, topic=body.topic or "", kept=[])
        db.add(thread)
        try:
            db.flush()
        except IntegrityError as e:
            db.rollback()
            raise HTTPException(409, "방금 물어본 질문이 있습니다. 답을 기다려 주세요") from e
    elif thread.waiting:
        raise HTTPException(409, "선배의 답을 기다리는 중입니다")
    elif len(lines_of(db, [thread.id])[thread.id]) >= MAX_LINES:
        raise HTTPException(422, "대화가 너무 길어졌습니다. 대화를 지우고 새로 시작해 주세요")
    thread.waiting = True
    thread.shows_plan = body.plan or (thread.shows_plan if body.showsPlan is None else body.showsPlan)
    if body.appointment:
        thread.appointment = body.appointment.model_dump()
    meta = {k: v for k, v in (("question", body.question), ("plan", body.plan), ("appointment", thread.appointment if body.appointment else None)) if v}
    db.add(MentorMessage(thread_id=thread.id, by_student=True, body=body.body.strip(), meta=meta, created_at=chat.now()))
    db.commit()
    return _one(db, thread)


def add_answer(db: Session, thread: MentorThread, body: MentorAnswerIn) -> None:
    for x in body.messages:
        meta = {k: v for k, v in (("question", x.question), ("greeting", x.greeting), ("items", x.items)) if v}
        db.add(MentorMessage(thread_id=thread.id, by_student=False, body=x.body.strip(), meta=meta, created_at=chat.now()))
    thread.waiting = False


@router.post("/{alumni_id}/answers", status_code=201)
def example_answer(alumni_id: str, body: MentorAnswerIn, student: Student = Depends(light_student), db: Session = Depends(get_db)) -> dict:
    """지어낸 선배의 답을 저장한다. 시연할 때만 되고, 진짜 졸업생의 이름으로는 답할 수 없다."""
    thread, alumni = _find(db, alumni_id, student), db.get(Alumni, alumni_id)
    if thread is None:
        raise HTTPException(404, "나눈 대화가 없습니다")
    if not settings.demo_mode or not alumni.is_example:
        raise HTTPException(403, "선배의 답은 센터에서 전해 줍니다")
    if thread.waiting:  # 창 두 개에서 동시에 만들어도 먼저 온 답만 남긴다
        add_answer(db, thread, body)
        db.commit()
    return _one(db, thread)


@router.patch("/{alumni_id}")
def keep(alumni_id: str, body: MentorKeepIn, student: Student = Depends(light_student), db: Session = Depends(get_db)) -> dict:
    """내 기록에 남길 말을 고른다."""
    thread = _find(db, alumni_id, student)
    if thread is None:
        raise HTTPException(404, "나눈 대화가 없습니다")
    known = {m.id for m in lines_of(db, [thread.id])[thread.id] if not m.by_student}
    thread.kept = [i for i in dict.fromkeys(body.kept) if i in known]
    db.commit()
    return _one(db, thread)


@router.delete("/{alumni_id}", status_code=204)
def forget(alumni_id: str, student: Student = Depends(light_student), db: Session = Depends(get_db)) -> None:
    thread = _find(db, alumni_id, student)
    if thread is not None:
        db.query(MentorMessage).filter_by(thread_id=thread.id).delete()
        db.delete(thread)
        db.commit()
