"""꿀수다: 수업방, 트랙방, 트랙 고민방, 편입생 모임방. 친구와의 1:1 대화(d:번호)도 같은 주소로 읽고 쓴다."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import chat, demo
from ..config import settings
from ..db import get_db
from ..models import MessageLike, MessageReport, RoomMember, RoomMessage, Student
from ..schemas import JoinIn, MessageIn, ReportIn
from ..security import light_student
from .me import today

router = APIRouter(prefix="/api/rooms", tags=["꿀수다"])
HIDE_AT = 3  # 이만큼 신고가 모이면 가린다


def room(key: str, student: Student = Depends(light_student), db: Session = Depends(get_db)) -> str:
    chat.check(db, key, student)
    return key


def _message(db: Session, key: str, message_id: int) -> RoomMessage:
    message = db.get(RoomMessage, message_id)
    if message is None or message.room_key != key or message.hidden:
        raise HTTPException(404, "없는 말입니다")
    return message


@router.get("")
def rooms(student: Student = Depends(light_student), db: Session = Depends(get_db)) -> dict:
    """방마다 몇 명이 있는지(people), 내가 들어가 있는 방의 안 읽은 수와 마지막 말(mine). exampleAnswers가 true면 예시 나비가 저절로 답한다."""
    people = db.execute(select(RoomMember.room_key, func.count()).where(~RoomMember.gone, ~RoomMember.room_key.startswith("d:")).group_by(RoomMember.room_key))
    mine = chat.summaries(db, student, ~RoomMember.room_key.startswith("d:"))
    own = chat.track_room(student)
    return {"trackRoom": own, "people": {k: n for k, n in people if not k.startswith("p:") or k == own}, "mine": list(mine.values()), "exampleAnswers": settings.demo_mode}


@router.get("/{key}")
def read(key: str = Depends(room), rev: int | None = Query(None, ge=0), student: Student = Depends(light_student), db: Session = Depends(get_db)) -> dict:
    """방의 대화. 참여하지 않아도 읽을 수 있다. 가지고 있는 rev를 보내면 바뀐 것이 없을 때 changed=false와 사람 상태만 준다."""
    typing = demo.answer(db, key)
    out = chat.room_json(db, key, student, rev)
    return out | {"typing": [*out["typing"], typing]} if typing else out


@router.put("/{key}/me")
def join(body: JoinIn, key: str = Depends(room), student: Student = Depends(light_student), db: Session = Depends(get_db)) -> dict:
    """참여하기. 익명(지어 준 별명) 또는 이름으로. 이미 들어가 있으면 보이는 이름만 바꾼다."""
    if key.startswith("d:"):
        raise HTTPException(422, "1:1 대화에는 참여가 따로 없습니다")
    chat.join(db, key, student, body.anon)
    db.commit()
    return chat.room_json(db, key, student)


@router.delete("/{key}/me", status_code=204)
def leave(key: str = Depends(room), student: Student = Depends(light_student), db: Session = Depends(get_db)) -> None:
    member = db.get(RoomMember, (key, student.id))
    if member is not None and not member.gone and not key.startswith("d:"):
        member.gone = True
        chat.touch(db, key)
        db.commit()


@router.post("/{key}/typing", status_code=204)
def typing(key: str = Depends(room), student: Student = Depends(light_student), db: Session = Depends(get_db)) -> None:
    """쓰는 중이라고 알린다. 몇 초 뒤 저절로 꺼진다."""
    chat.member_of(db, key, student).typing_at = chat.now()
    db.commit()


@router.post("/{key}/messages", status_code=201)
def say(body: MessageIn, key: str = Depends(room), student: Student = Depends(light_student), db: Session = Depends(get_db)) -> dict:
    """한마디 보내기. 분반, 교수, 학년, 트랙은 서버가 내 기록에서 붙인다."""
    member, text, direct = chat.member_of(db, key, student), body.body.strip(), key.startswith("d:")
    chat.no_contact(text, body.plan.name if body.plan else "")
    chat.slow_down(db, student)
    tags, term = chat.introduce(db, key, student)
    if direct and body.kind != "talk" or key.startswith("c:") and body.kind in ("crew", "plan"):
        raise HTTPException(422, "이 방에서는 올릴 수 없는 종류입니다")
    if body.kind == "info":
        if not key.startswith("c:") or body.category is None:
            raise HTTPException(422, "수업 정보는 수업방에서 갈래를 골라 올려 주세요")
        if term is None or "예정" in term or "관심" in term:
            raise HTTPException(403, "그 수업을 들은 사람만 수업 정보를 올릴 수 있습니다")
    if body.replyTo is not None:
        _message(db, key, body.replyTo)
    plan = None
    if body.kind == "plan" and body.plan and (items := chat.named_items(db, body.plan.items)):
        plan = {"name": body.plan.name, "items": items}
    if direct:
        f = chat.friendship_of(db, key, student)
        author, anon = (f.a_name, f.a_anon) if f.a_id == student.id else (f.b_name, f.b_anon)
    else:
        author, anon = chat.shown(member, student), member.anon
    message = RoomMessage(room_key=key, owner_id=student.id, author=author, anon=anon, tags=tags, term=term, kind=body.kind, category=body.category if body.kind == "info" else None,
                          body=text, plan=plan, reply_to=body.replyTo, created_at=chat.now())
    db.add(message)
    member.typing_at = None
    chat.touch(db, key)
    db.commit()
    return chat.message_json(message, student, {}, {})


@router.delete("/{key}/messages/{message_id}", status_code=204)
def erase(message_id: int, key: str = Depends(room), student: Student = Depends(light_student), db: Session = Depends(get_db)) -> None:
    """내가 쓴 말을 지운다. 다른 사람에게도 안 보인다."""
    if _message(db, key, message_id).owner_id != student.id:
        raise HTTPException(403, "내가 쓴 말만 지울 수 있습니다")
    chat.drop_messages(db, [message_id])
    chat.touch(db, key)
    db.commit()


@router.put("/{key}/messages/{message_id}/like", status_code=204)
def like(message_id: int, key: str = Depends(room), student: Student = Depends(light_student), db: Session = Depends(get_db)) -> None:
    """달콤해요. 수업 정보에서는 '맞아요'."""
    if _message(db, key, message_id).owner_id == student.id:
        raise HTTPException(422, "내가 쓴 말에는 누를 수 없습니다")
    db.add(MessageLike(message_id=message_id, student_id=student.id))
    try:
        db.flush()
    except IntegrityError:
        db.rollback()  # 이미 눌렀다
        return
    chat.touch(db, key)
    db.commit()


@router.delete("/{key}/messages/{message_id}/like", status_code=204)
def unlike(message_id: int, key: str = Depends(room), student: Student = Depends(light_student), db: Session = Depends(get_db)) -> None:
    _message(db, key, message_id)
    if db.query(MessageLike).filter_by(message_id=message_id, student_id=student.id).delete():
        chat.touch(db, key)
    db.commit()


@router.post("/{key}/messages/{message_id}/reports", status_code=204)
def report(message_id: int, body: ReportIn | None = None, key: str = Depends(room), student: Student = Depends(light_student), db: Session = Depends(get_db)) -> None:
    """신고하면 나에게는 바로 안 보이고 관리자 화면에 올라간다. 서로 다른 세 명이 신고하면 관리자가 볼 때까지 모두에게 가린다."""
    message = _message(db, key, message_id)
    if message.owner_id == student.id:
        raise HTTPException(422, "내가 쓴 말은 신고할 수 없습니다")
    db.add(MessageReport(message_id=message_id, student_id=student.id, reason=(body or ReportIn()).reason, date=today()))
    try:
        db.flush()
    except IntegrityError:
        db.rollback()  # 두 번 눌러도 한 번만 남긴다
        return
    if not key.startswith("d:") and db.query(MessageReport).filter_by(message_id=message_id).count() >= HIDE_AT:
        message.hidden = True
        chat.touch(db, key)
    db.commit()


@router.delete("/{key}/messages/{message_id}/reports", status_code=204)
def undo_report(message_id: int, key: str = Depends(room), student: Student = Depends(light_student), db: Session = Depends(get_db)) -> None:
    _message(db, key, message_id)
    db.query(MessageReport).filter_by(message_id=message_id, student_id=student.id).delete()
    db.commit()
