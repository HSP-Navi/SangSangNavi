"""시연용 예시 나비. DEMO_MODE가 켜져 있을 때만 움직인다.

예시 나비(seed가 만든 모카, 구름 …)는 사람이 쓰는 계정이 아니라서, 둘러보는 사람이 혼자여도 대화가 되도록 정해 둔 답을 한다.
따로 도는 일꾼은 없다. 화면이 방을 읽을 때 답할 때가 됐으면 그 자리에서 한 줄을 넣는다.
"""
import datetime as dt
import functools
import json
import secrets

from fastapi import HTTPException
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from .chat import aware, drop_friendship, drop_messages, now, touch
from .config import settings
from .models import (
    Friendship, MentorMessage, MentorRequest, MentorThread, MessageLike, MessageReport, Report, Room, RoomMember, RoomMessage, Showcase, ShowcaseLike, Student, Visit,
)
from .students import apply_student, create_student

GUEST = "jiwoo"  # 둘러보는 사람이 받는 예시 학생
KEEP, MOST = dt.timedelta(days=3), 500  # 둘러보려고 만든 학생은 사흘 뒤 지우고, 많아야 이만큼만 둔다
TYPES_AT, ANSWERS_AT, GIVES_UP = dt.timedelta(seconds=1.5), dt.timedelta(seconds=4), dt.timedelta(minutes=10)
GREETING = "친구 추가 고마워요! 편하게 말 걸어 주세요"
FRIEND_LINES = ("좋아요! 언제가 편해요?", "저도 그렇게 생각했어요", "오 그럼 수업 끝나고 상상파크에서 봐요", "고마워요. 덕분에 정했어요", "다음 학기에도 같이 들으면 좋겠어요")
ROOM_LINES = {
    "ask": ("저도 궁금했어요! 같이 기다려 봐요", "저는 학부 사무실에 물어보고 바로 답을 들었어요"), "crew": ("저 관심 있어요. 몇 명까지 모으세요?", "저도요! 요일만 맞으면 할래요"),
    "plan": ("우와 계획 깔끔해요. 저도 참고할게요", "저랑 겹치는 수업이 있어요. 반가워요!"), "info": ("저장해 둘게요",), "talk": ("맞아요, 저도 그래요", "반가워요! 자주 이야기해요"),
}


def is_bot(student: Student | None) -> bool:
    return student is not None and student.is_example and student.persona is None and student.demo_of is None


BOT = (Student.is_example, Student.persona.is_(None), Student.demo_of.is_(None))


@functools.lru_cache(1)
def example_people() -> dict:
    mock = json.loads(settings.mock_path.read_text(encoding="utf-8"))
    return {k: mock[k] for k in ("exampleStudents", "exampleFriends", "exampleLinks")}


def first_state(student_id: str) -> dict | None:
    """예시 학생의 처음 모습."""
    return next((s for s in example_people()["exampleStudents"] if s["id"] == student_id), None)


# ---------------------------------------------------------------- 정해 둔 답


def _turn(db: Session, key: str) -> tuple[RoomMessage, Student, RoomMember] | None:
    """예시 나비가 답할 차례면 (마지막 말, 답할 나비, 그 나비의 자리)."""
    last = db.scalar(select(RoomMessage).where(RoomMessage.room_key == key, ~RoomMessage.hidden).order_by(RoomMessage.id.desc()).limit(1))
    age = now() - aware(last.created_at) if last else None
    if last is None or not TYPES_AT < age < GIVES_UP or is_bot(db.get(Student, last.owner_id) if last.owner_id else None):
        return None
    bots = db.execute(select(RoomMember, Student).join(Student, Student.id == RoomMember.student_id)
                      .where(RoomMember.room_key == key, ~RoomMember.gone, *BOT).order_by(RoomMember.joined_at, RoomMember.student_id)).all()
    if bots and not key.startswith("d:"):  # 사람끼리 이야기하고 있으면 끼어들지 않는다
        talking = db.scalars(select(RoomMessage.owner_id).where(RoomMessage.room_key == key, ~RoomMessage.hidden, RoomMessage.owner_id.is_not(None), RoomMessage.owner_id != last.owner_id,
                                                                RoomMessage.created_at > now() - GIVES_UP).distinct()).all()
        if any(not is_bot(db.get(Student, i)) for i in talking):
            return None
    return (last, bots[last.id % len(bots)][1], bots[last.id % len(bots)][0]) if bots else None


def answer(db: Session, key: str) -> str | None:
    """답할 때가 됐으면 답하고, 아직이면 쓰고 있는 나비의 이름을 준다."""
    if not settings.demo_mode or (turn := _turn(db, key)) is None:
        return None
    last, bot, member = turn
    if now() - aware(last.created_at) < ANSWERS_AT:
        return _name(db, key, bot, member)
    # 여러 명이 같은 순간에 읽어도 한 번만 답하도록 방을 잠그고 다시 본다
    if db.scalar(select(Room.key).where(Room.key == key).with_for_update(skip_locked=True)) and (turn := _turn(db, key)) is not None:
        last, bot, member = turn
        if key.startswith("d:"):
            n = db.scalar(select(func.count()).select_from(RoomMessage).where(RoomMessage.room_key == key, RoomMessage.owner_id == last.owner_id))
            body, kind = FRIEND_LINES[(n - 1) % len(FRIEND_LINES)], "talk"
        else:
            lines = ROOM_LINES[last.kind]
            body, kind = lines[last.id % len(lines)], "talk"
        sample = db.scalar(select(RoomMessage).where(RoomMessage.room_key == key, RoomMessage.owner_id == bot.id).order_by(RoomMessage.id.desc()).limit(1))
        db.add(RoomMessage(room_key=key, owner_id=bot.id, author=_name(db, key, bot, member), anon=member.anon, tags=sample.tags if sample else [], term=sample.term if sample else None,
                           kind=kind, body=body, reply_to=None if key.startswith("d:") else last.id, created_at=now()))
        touch(db, key)
    db.commit()
    return None


def _name(db: Session, key: str, bot: Student, member: RoomMember) -> str:
    if key.startswith("d:"):
        f = db.get(Friendship, int(key[2:]))
        return f.a_name if f.a_id == bot.id else f.b_name
    return member.nick if member.anon else bot.name


def befriend(db: Session, student: Student) -> None:
    """예시 나비에게 보낸 친구 요청은 5초 뒤에 받아 준다."""
    if not settings.demo_mode:
        return
    for f in db.scalars(select(Friendship).where(Friendship.asked_by == student.id, Friendship.status == "pending")).all():
        other = db.get(Student, f.b_id if f.a_id == student.id else f.a_id)
        if is_bot(other) and now() - aware(f.created_at) > dt.timedelta(seconds=5):
            f = db.get(Friendship, f.id, with_for_update=True, populate_existing=True)
            if f is not None and f.status == "pending":
                f.status = "accepted"
                open_dm(db, f)
                say(db, f, other.id, GREETING, now())
            db.commit()


def open_dm(db: Session, f: Friendship) -> None:
    """친구가 되면 1:1 대화방이 생긴다."""
    key = f"d:{f.id}"
    if db.get(Room, key) is None:
        db.add(Room(key=key, rev=0))
        db.flush()
        db.add_all(RoomMember(room_key=key, student_id=i, anon=False, joined_at=now()) for i in (f.a_id, f.b_id))
        db.flush()


def say(db: Session, f: Friendship, by: str, body: str, at: dt.datetime) -> None:
    first = f.a_id == by
    db.add(RoomMessage(room_key=f"d:{f.id}", owner_id=by, author=f.a_name if first else f.b_name, anon=f.a_anon if first else f.b_anon, kind="talk", body=body, created_at=at))
    touch(db, f"d:{f.id}")


# ---------------------------------------------------------------- 둘러보는 학생


def link_friends(db: Session, student: Student) -> None:
    """예시 학생의 친구와 나눈 대화, 받은 친구 요청."""
    links = example_people()["exampleLinks"]
    names = {f["id"]: f["nickname"] for f in example_people()["exampleFriends"]}
    for status, people in (("accepted", links["friends"]), ("pending", links["asked"])):
        for other in people:
            first = student.id < other
            a, b = (student.id, other) if first else (other, student.id)
            they, me = {"name": names[other], "anon": True, "about": links["met"][other]}, {"name": student.name, "anon": False, "about": links["met"][other]}
            left, right = (me, they) if first else (they, me)
            f = Friendship(a_id=a, b_id=b, asked_by=other, status=status, a_shows=not first, b_shows=first, created_at=now(),
                           **{f"a_{k}": v for k, v in left.items()}, **{f"b_{k}": v for k, v in right.items()})
            db.add(f)
            db.flush()
            if status == "accepted":
                open_dm(db, f)
                for by, body, minutes in links["messages"].get(other, []):
                    say(db, f, by, body, now() - dt.timedelta(minutes=minutes))
                db.flush()
                me_in = db.get(RoomMember, (f"d:{f.id}", student.id))
                me_in.last_read = db.scalar(select(func.max(RoomMessage.id)).where(RoomMessage.room_key == f"d:{f.id}")) or 0


def start(db: Session) -> Student:
    """둘러보는 사람마다 예시 학생을 하나씩 따로 준다. 서로의 연습이 섞이지 않는다."""
    sweep(db)
    first = first_state(GUEST)
    if first is None:
        raise HTTPException(503, "예시 학생을 준비하지 못했습니다")
    student = create_student(db, first | {"id": f"demo-{secrets.token_hex(8)}", "persona": None, "tagline": None}, is_example=True, demo_of=GUEST)
    db.flush()
    link_friends(db, student)
    db.commit()
    return student


def restart(db: Session, student: Student) -> None:
    """처음 상태로. 친구, 대화, 멘토링도 처음대로 돌린다."""
    first = first_state(student.demo_of or student.id)
    db.refresh(student, with_for_update=True)
    apply_student(student, first | {"id": student.id} | ({"persona": None, "tagline": None} if student.demo_of else {}))
    student.settings, student.version = {}, student.version + 1
    if student.demo_of:
        drop_traces(db, student.id)
        link_friends(db, student)
    db.commit()


def drop_traces(db: Session, student_id: str, messages: bool = True) -> None:
    """학생이 남긴 것 가운데 학생 표 밖에 있는 것. messages=False면 방에 쓴 말은 주인 없이 남긴다."""
    for f in db.scalars(select(Friendship).where(or_(Friendship.a_id == student_id, Friendship.b_id == student_id))).all():
        drop_friendship(db, f)
    db.flush()
    if messages:
        for key in db.scalars(select(RoomMessage.room_key).where(RoomMessage.owner_id == student_id).distinct()).all():
            touch(db, key)
        drop_messages(db, list(db.scalars(select(RoomMessage.id).where(RoomMessage.owner_id == student_id))))
    for key in db.scalars(select(RoomMember.room_key).where(RoomMember.student_id == student_id, ~RoomMember.gone)).all():
        touch(db, key)
    own = select(MentorThread.id).where(MentorThread.student_id == student_id)
    db.query(MentorMessage).filter(MentorMessage.thread_id.in_(own)).delete(synchronize_session=False)
    cards = select(Showcase.id).where(Showcase.student_id == student_id)
    db.query(ShowcaseLike).filter(ShowcaseLike.card_id.in_(cards)).delete(synchronize_session=False)
    for model in (MentorThread, MentorRequest, RoomMember, MessageLike, MessageReport, Report, ShowcaseLike, Showcase):
        db.query(model).filter(model.student_id == student_id).delete(synchronize_session=False)


def erase(db: Session, student: Student) -> None:
    db.query(Visit).filter(Visit.student_key == student.id).delete()
    drop_traces(db, student.id, messages=student.is_example)
    db.delete(student)
    db.flush()


def sweep(db: Session) -> None:
    """오래된 둘러보기 학생을 지운다. 한 번에 조금씩만 지워서 들어오는 사람을 기다리게 하지 않는다."""
    guests = select(Student).where(Student.demo_of.is_not(None))
    old = list(db.scalars(guests.where(Student.updated_at < now() - KEEP).order_by(Student.updated_at).limit(10)))
    if not old and (db.scalar(select(func.count()).select_from(Student).where(Student.demo_of.is_not(None))) or 0) >= MOST:
        old = list(db.scalars(guests.order_by(Student.updated_at).limit(2)))
    for s in old:
        erase(db, s)
