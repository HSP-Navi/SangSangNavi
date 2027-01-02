"""친구: 코드를 적거나 꿀수다에서 프로필을 눌러 신청하고, 받아 주면 1:1로 이야기하고 계획을 볼 수 있다.

상대에게 주는 것은 그 사이에서 쓰는 이름, 목적지, 트랙, 이번 학기와 앞으로의 계획뿐이다. 학번, 성적, 지난 과목, 인정 학점은 주지 않는다.
꿀수다에서 익명으로 만난 사이면 익명 별명만 보인다.
"""
import secrets

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .. import chat, demo
from ..db import get_db
from ..models import Course, Friendship, Job, Program, RoomMember, RoomMessage, Student
from ..plans import current_plan, load
from ..schemas import FriendIn, ShowsIn
from ..security import current_student
from ..students import nickname

router = APIRouter(prefix="/api/friends", tags=["친구"])
MAX_SENT = 20


def my_code(db: Session, student: Student) -> str:
    """친구 코드는 숫자 네 자리라 겹치면 다시 뽑는다."""
    for _ in range(50):
        if student.friend_code:
            return student.friend_code
        code = f"NABI-{secrets.randbelow(10000):04d}"
        if db.scalar(select(Student.id).where(Student.friend_code == code)):
            continue
        try:
            student.friend_code = code
            db.commit()
        except IntegrityError:
            db.rollback()
            db.refresh(student)
    if not student.friend_code:
        raise HTTPException(503, "친구 코드를 만들지 못했습니다. 잠시 뒤 다시 해 주세요")
    return student.friend_code


def _mine(db: Session, friendship_id: int, student: Student) -> Friendship:
    row = db.get(Friendship, friendship_id, with_for_update=True)
    if row is None or student.id not in (row.a_id, row.b_id):
        raise HTTPException(404, "없는 친구입니다")
    return row


def _between(db: Session, one: str, other: str) -> Friendship | None:
    a, b = sorted((one, other))
    return db.scalar(select(Friendship).where(Friendship.a_id == a, Friendship.b_id == b).with_for_update())


def side(f: Friendship, student_id: str) -> dict:
    """이 사이에서 student_id가 상대에게 보이는 모습."""
    return {"name": f.a_name, "anon": f.a_anon, "about": f.a_about} if f.a_id == student_id else {"name": f.b_name, "anon": f.b_anon, "about": f.b_about}


def visible(owner: Student, shows: bool) -> bool:
    """'나만'이면 아무에게도, '모두'면 누구에게나, 그 사이면 보여 주기로 한 친구에게만 계획이 보인다."""
    return owner.share_scope == "전체" or (shows and owner.share_scope != "비공개")


def now_and_next(student: Student) -> list:
    """지금 듣는 것과 앞으로 할 것. 직접 적은 이름은 개인 정보가 섞일 수 있어 뺀다."""
    plan = current_plan(student)
    doing = [h for h in student.history if h.status == "doing"]
    later = [x for x in plan.leaves if x.status in ("planned", "doing") and x.term >= student.current_term] if plan else []
    seen: dict[str, object] = {}
    for x in [*doing, *later]:
        if not x.ref_id.startswith(("custom-", "prior-", "mini-")):
            seen.setdefault(x.ref_id, x)
    return list(seen.values())


def plan_of(db: Session, other: Student, mine: set[str]) -> dict:
    items = now_and_next(other)
    refs = [x.ref_id for x in items]
    names = {i: x.name for model in (Course, Program) for i, x in load(db, model, refs).items()}
    plan = current_plan(other)
    job = db.get(Job, plan.destination) if plan and plan.destination else None
    rows = [{"refId": x.ref_id, "kind": x.kind, "name": names[x.ref_id], "termsAhead": x.term - other.current_term, "same": x.ref_id in mine}
            for x in items if x.ref_id in names]
    tracks = [t for t in ((plan and plan.track1) or other.track1, (plan and plan.track2) or other.track2) if t]
    return {"destination": {"id": job.id, "name": job.name} if job else None, "tracks": tracks, "items": rows, "same": sum(r["same"] for r in rows)}


@router.get("")
def friends(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """내 코드, 받은 신청, 보낸 신청, 친구. 친구와의 대화는 GET /api/rooms/d:{id}로 읽는다."""
    demo.befriend(db, student)
    code = my_code(db, student)
    rows = db.scalars(select(Friendship).where(or_(Friendship.a_id == student.id, Friendship.b_id == student.id)).order_by(Friendship.created_at, Friendship.id)).all()
    others = load(db, Student, [f.b_id if f.a_id == student.id else f.a_id for f in rows])
    talks = chat.summaries(db, student, RoomMember.room_key.startswith("d:"))
    out: dict[str, list] = {"received": [], "sent": [], "friends": []}
    mine = {x.ref_id for x in now_and_next(student)}
    for f in rows:
        first = f.a_id == student.id
        other = others[f.b_id if first else f.a_id]
        card = {"id": f.id} | side(f, other.id)
        if f.status == "accepted":
            i_show, they_show = (f.a_shows, f.b_shows) if first else (f.b_shows, f.a_shows)
            talk = talks.get(f"d:{f.id}", {})
            out["friends"].append(card | {
                "shows": i_show, "visible": visible(student, i_show), "plan": plan_of(db, other, mine) if visible(other, they_show) else None, "unread": talk.get("unread", 0), "last": talk.get("last")})
        elif f.asked_by == student.id and f.status != "cancelled":
            out["sent"].append(card)  # 거절됐는지는 알려 주지 않는다
        elif f.status == "pending":
            out["received"].append(card)
    return {"code": code, "scope": student.share_scope} | out


def _target(db: Session, body: FriendIn, student: Student) -> tuple[Student, dict, dict]:
    """(상대, 상대가 나에게 보이는 모습, 내가 상대에게 보이는 모습)"""
    if body.code is not None:
        other = db.scalar(select(Student).where(Student.friend_code == body.code.strip().upper()))
        if other is None:
            raise HTTPException(404, "그런 코드가 없습니다")
        return other, {"name": nickname(other), "anon": False, "about": "친구 코드로 만났어요"}, {"name": nickname(student), "anon": False, "about": "친구 코드로 만났어요"}
    message = db.get(RoomMessage, body.messageId)
    if message is None or message.hidden or message.owner_id is None or message.room_key.startswith("d:"):
        raise HTTPException(404, "없는 말입니다")
    other = db.get(Student, message.owner_id)
    if other is None:
        raise HTTPException(404, "떠난 나비입니다")
    chat.check(db, message.room_key, student)
    member, where = chat.member_of(db, message.room_key, student), chat.title(db, message.room_key)
    about = lambda tags: " · ".join([where, *tags])[:160]  # noqa: E731
    return (other, {"name": message.author, "anon": message.anon, "about": about(message.tags)},
            {"name": chat.shown(member, student), "anon": member.anon, "about": about(chat.introduce(db, message.room_key, student)[0])})


@router.post("/requests", status_code=201)
def ask(body: FriendIn, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """친구 신청. 상대가 먼저 신청해 둔 상태면 바로 친구가 된다."""
    other, they, me = _target(db, body, student)
    if other.id == student.id:
        raise HTTPException(422, "나에게는 신청할 수 없습니다")
    row = _between(db, student.id, other.id)
    if row is not None and row.asked_by != student.id and row.status in ("pending", "rejected"):
        row.status = "accepted"  # 내가 거절했던 사람이라도 내가 다시 신청하면 받아 준 것으로 본다
        demo.open_dm(db, row)
        db.commit()
        return {"id": row.id, "status": "accepted"} | side(row, other.id)
    if row is not None and row.status != "cancelled":
        if side(row, other.id)["name"] != they["name"] and body.code is None:
            return {"id": None, "status": "pending"} | they  # 이미 아는 사람이 다른 별명으로 쓴 말이다. 같은 사람이라고 알려 주지 않는다
        raise HTTPException(409, "이미 친구이거나 신청해 둔 나비입니다")
    sent = db.scalar(select(func.count()).select_from(Friendship).where(Friendship.asked_by == student.id, Friendship.status.in_(("pending", "rejected"))))
    if sent >= MAX_SENT:
        raise HTTPException(429, f"답을 기다리는 신청이 {MAX_SENT}개입니다. 먼저 보낸 신청을 취소해 주세요")
    if row is not None:  # 거절된 뒤 취소했던 신청. 같은 사람이 또 신청하면 상대에게 다시 알리지 않는다
        row.status = "rejected" if row.asked_by == student.id else "pending"
        row.asked_by, row.created_at = student.id, chat.now()
    else:
        a, b = sorted((student.id, other.id))
        row = Friendship(a_id=a, b_id=b, asked_by=student.id, status="pending", created_at=chat.now(), a_name="", b_name="")
        db.add(row)
    for letter, view in (("a", me if row.a_id == student.id else they), ("b", they if row.a_id == student.id else me)):
        for k, v in view.items():
            setattr(row, f"{letter}_{k}", v)
    try:
        db.commit()
    except IntegrityError as e:
        db.rollback()
        raise HTTPException(409, "이미 친구이거나 신청해 둔 나비입니다") from e
    return {"id": row.id, "status": "pending"} | they


@router.post("/requests/{friendship_id}/accept", status_code=204)
def accept(friendship_id: int, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    row = _mine(db, friendship_id, student)
    if row.status != "pending" or row.asked_by == student.id:
        raise HTTPException(404, "받은 신청이 없습니다")
    row.status = "accepted"
    demo.open_dm(db, row)
    db.commit()


@router.delete("/requests/{friendship_id}", status_code=204)
def refuse(friendship_id: int, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    """받은 신청은 거절하고, 보낸 신청은 취소한다. 거절된 것을 보낸 사람이 알 수 없게 두 경우의 답이 같다."""
    row = _mine(db, friendship_id, student)
    if row.status in ("accepted", "cancelled"):
        raise HTTPException(404, "신청이 없습니다")
    if row.asked_by != student.id:
        row.status = "rejected"
    elif row.status == "rejected":
        row.status = "cancelled"
    else:
        db.delete(row)
    db.commit()


@router.patch("/{friendship_id}", status_code=204)
def show_plan(friendship_id: int, body: ShowsIn, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    """이 친구에게 내 계획을 보여 줄지."""
    row = _mine(db, friendship_id, student)
    if row.status != "accepted":
        raise HTTPException(404, "친구가 아닙니다")
    setattr(row, "a_shows" if row.a_id == student.id else "b_shows", body.shows)
    db.commit()


@router.delete("/{friendship_id}", status_code=204)
def unfriend(friendship_id: int, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    """친구 끊기. 나눈 대화도 함께 사라진다."""
    row = _mine(db, friendship_id, student)
    if row.status != "accepted":
        raise HTTPException(404, "친구가 아닙니다")
    chat.drop_friendship(db, row)
    db.commit()
