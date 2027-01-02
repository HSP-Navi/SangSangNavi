"""꿀수다와 친구 대화가 함께 쓰는 규칙: 누가 어느 방에 들어가는지, 어떤 이름으로 보이는지, 무엇을 돌려주는지."""
import datetime as dt
import hashlib
import hmac
import re

from fastapi import HTTPException
from sqlalchemy import func, or_, select, update
from sqlalchemy.dialects import postgresql, sqlite
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .config import settings
from .models import (
    Course, Friendship, MessageLike, MessageReport, Program, ReferenceBlob, Room, RoomMember, RoomMessage, Section, Student, Track,
)
from .plans import current_plan, load, school_term

KST = dt.timezone(dt.timedelta(hours=9))
PAGE, PER_MINUTE = 200, 20
HERE, TYPING = dt.timedelta(seconds=60), dt.timedelta(seconds=6)
FIRST = "파란 느린 조용한 반짝이는 졸린 씩씩한 노란 따뜻한 빠른 둥근 맑은 고운 하얀 포근한 느긋한 다정한 부지런한 궁금한 산뜻한 든든한".split()
SECOND = "연필 고양이 버스 우산 구름 도토리 자전거 라디오 계단 나침반 책갈피 종이배 솔방울 별빛 바람 지도 물감 풀잎 조약돌 등대".split()
CONTACT = re.compile(r"01[016-9][-.\s]?\d{3,4}[-.\s]?\d{4}|@[a-z0-9-]+\.[a-z]{2,}|open\.kakao", re.I)
COMMON = {"f": "트랙 고민방", "m": "편입생 모임방"}


def now() -> dt.datetime:
    return dt.datetime.now(KST)


def aware(t: dt.datetime) -> dt.datetime:
    return t.astimezone(KST) if t.tzinfo else t.replace(tzinfo=KST)


def no_contact(*texts: str) -> None:
    if any(CONTACT.search(t) for t in texts):
        raise HTTPException(422, "전화번호나 링크로 연락처를 올릴 수 없습니다")


# ---------------------------------------------------------------- 방과 사람


def track_room(student: Student) -> str | None:
    """내 트랙방의 열쇠. 트랙방은 2학년부터 열린다."""
    mine = sorted(t for t in (student.track1, student.track2) if t)
    return f"p:{'+'.join(mine)}" if mine and student.current_term > 2 else None


def friendship_of(db: Session, key: str, student: Student) -> Friendship | None:
    row = db.get(Friendship, int(key[2:])) if key[2:].isdigit() and len(key) < 12 else None
    return row if row and row.status == "accepted" and student.id in (row.a_id, row.b_id) else None


def check(db: Session, key: str, student: Student) -> None:
    """이 학생이 볼 수 있는 방인지. 아니면 404나 403."""
    kind = key[:2]
    if kind == "c:" and db.get(Course, key[2:]) is not None or key == "f":
        return
    if key == "m" or kind == "p:":
        if key == (track_room(student) if kind == "p:" else "m" if student.admission != "신입" else None):
            return
        raise HTTPException(403, "내 트랙의 방에만 들어갈 수 있습니다" if kind == "p:" else "편입생만 들어갈 수 있습니다")
    if kind == "d:" and friendship_of(db, key, student):
        return
    raise HTTPException(404, "없는 방입니다")


def title(db: Session, key: str) -> str:
    if key in COMMON:
        return COMMON[key]
    if key.startswith("c:"):
        course = db.get(Course, key[2:])
        return course.name if course else "수업방"
    if key.startswith("p:"):
        names = {t.id: t.name.removesuffix("트랙") for t in db.scalars(select(Track).where(Track.id.in_(key[2:].split("+"))))}
        return " + ".join(names.get(t, t) for t in key[2:].split("+"))
    return "1:1 대화"


def make_room(db: Session, key: str) -> None:
    """방이 없으면 만든다. 두 사람이 동시에 처음 들어와도 괜찮다."""
    dialect = postgresql if db.get_bind().dialect.name == "postgresql" else sqlite
    db.execute(dialect.insert(Room).values(key=key, rev=0).on_conflict_do_nothing())


def touch(db: Session, key: str) -> None:
    db.execute(update(Room).where(Room.key == key).values(rev=Room.rev + 1).execution_options(synchronize_session=False))


def nicks(key: str, student_id: str):
    """이 방에서 쓸 익명 별명 후보. 늘 같은 순서로 나온다."""
    seed = int.from_bytes(hmac.new(settings.secret_key.encode(), f"{key}|{student_id}".encode(), hashlib.sha256).digest()[:8])
    total = len(FIRST) * len(SECOND)
    for i in range(total * 50):
        at = (seed + i * 7) % total  # 7은 400과 서로소라 모든 별명을 한 번씩 지난다
        yield FIRST[at // len(SECOND)] + SECOND[at % len(SECOND)] + (str(i // total + 1) if i >= total else "")


def suggest_nick(db: Session, key: str, student: Student) -> str:
    used = set(db.scalars(select(RoomMember.nick).where(RoomMember.room_key == key)))
    return next(n for n in nicks(key, student.id) if n not in used)


def join(db: Session, key: str, student: Student, anon: bool) -> RoomMember:
    make_room(db, key)
    for _ in range(5):
        member = db.get(RoomMember, (key, student.id))
        fresh = member is None or member.gone
        if member is None:
            last = db.scalar(select(func.max(RoomMessage.id)).where(RoomMessage.room_key == key)) or 0
            member = RoomMember(room_key=key, student_id=student.id, nick=suggest_nick(db, key, student), last_read=last, joined_at=now())
            db.add(member)
        elif member.gone:
            member.gone, member.joined_at = False, now()
        member.anon = anon
        try:
            db.flush()
        except IntegrityError:  # 같은 순간에 같은 별명을 받은 사람이 있다. 다시 고른다
            db.rollback()
            make_room(db, key)
            continue
        if fresh:
            touch(db, key)
        return member
    raise HTTPException(503, "잠시 뒤에 다시 들어와 주세요")


def member_of(db: Session, key: str, student: Student) -> RoomMember:
    member = db.get(RoomMember, (key, student.id))
    if member is None or member.gone:
        raise HTTPException(403, "먼저 방에 참여해 주세요")
    return member


def shown(member: RoomMember, student: Student) -> str:
    return member.nick if member.anon and member.nick else student.name


# ---------------------------------------------------------------- 말 앞에 붙는 소개


def mask(professor: str | None) -> str:
    """교수님 성함은 성만 보인다."""
    first = (professor or "").split(",")[0].strip()
    return f"{first[0]}OO 교수님" if re.match(r"[가-힣]{2,4}$", first) else ""


def took(student: Student, course_id: str) -> tuple[str, str] | None:
    """이 과목을 언제 들었는지: ('now', '') 지금, ('past', '25년 2학기'), ('next', '27년 1학기 예정'). 기록에도 계획에도 없으면 None."""
    plan = current_plan(student)
    year, semester = school_term(now().date())
    for x in [*student.history, *(plan.leaves if plan else [])]:
        if x.ref_id != course_id or x.status == "failed":
            continue
        when = str((x.extra or {}).get("when") or "")  # 화면이 휴학까지 따져 적어 둔 학기
        if not re.fullmatch(r"\d{4}-[12]", when):
            n = year * 2 + semester - 1 + x.term - student.current_term
            when = f"{n // 2}-{n % 2 + 1}"
        label = f"{when[2:4]}년 {when[5]}학기"
        if x.status == "done" or (int(when[:4]), int(when[5])) < (year, semester):
            return "past", label
        return ("now", "") if x.term == student.current_term else ("next", label + " 예정")
    return None


def introduce(db: Session, key: str, student: Student) -> tuple[list[str], str | None]:
    """수업방이면 분반과 교수, 다른 방이면 학년과 트랙. 둘째 값은 그 수업을 언제 들었는지."""
    if key.startswith("d:"):
        return [], None
    if not key.startswith("c:"):
        kind = "" if student.admission == "신입" else f" · {'일반편입' if student.admission == '편입' else student.admission}"
        grade = f"{min(4, (student.current_term + 1) // 2)}학년{kind if key == 'm' else ''}"
        names = {t.id: t.name.removesuffix("트랙") for t in load(db, Track, [t for t in (student.track1, student.track2) if t]).values()}
        pair = " · ".join(f"{n}트랙 {names[t]}" for n, t in enumerate((student.track1, student.track2), 1) if t in names)
        return [grade, *([pair] if pair and key != "m" else [])], None
    course_id, when = key[2:], took(student, key[2:])
    if when is None:
        return [], "관심 있어요"
    if when[0] == "next":
        return [], when[1]
    year, semester = school_term(now().date()) if when[0] == "now" else (2000 + int(when[1][:2]), int(when[1][4]))
    slots = ((student.extra or {}).get("timetable") or {}).get(f"{year}-{semester}") or []
    section = next((s.get("section") for s in slots if s.get("refId") == course_id), None)
    if not section:
        return [], when[1]
    row = db.scalar(select(Section).where(Section.year == year, Section.semester == semester, Section.course_id == course_id, Section.section == section).limit(1))
    return [f"{section}분반", *([m] if row and (m := mask(row.professor)) else [])], when[1]


# ---------------------------------------------------------------- 돌려주는 모양


def message_json(m: RoomMessage, student: Student, likes: dict[int, tuple[int, bool]], friends: dict[str, Friendship]) -> dict:
    mine = m.owner_id == student.id
    out = {"id": m.id, "kind": m.kind, "body": m.body, "author": m.author, "anon": m.anon, "tags": m.tags, "term": m.term, "at": aware(m.created_at).isoformat(),
           "mine": mine, "likes": likes.get(m.id, (0, False))[0], "liked": likes.get(m.id, (0, False))[1], "replyTo": m.reply_to, "category": m.category, "plan": m.plan}
    if not mine:  # 그 이름으로 이미 친구인지만 알려 준다. 다른 이름으로 아는 사이라는 것은 말하지 않는다
        f = friends.get(m.owner_id) if m.owner_id else None
        same = f is not None and (f.a_name if f.a_id == m.owner_id else f.b_name) == m.author
        out |= {"friend": f.id if same and f.status == "accepted" else None, "asked": bool(same and f.status in ("pending", "rejected") and f.asked_by == student.id)}
    return out


def messages(db: Session, key: str, student: Student) -> list[dict]:
    """마지막 200개. 내가 신고한 말과 관리자가 가린 말은 뺀다."""
    reported = select(MessageReport.message_id).where(MessageReport.student_id == student.id)
    found = db.scalars(select(RoomMessage).where(RoomMessage.room_key == key, ~RoomMessage.hidden, RoomMessage.id.not_in(reported))
                       .order_by(RoomMessage.id.desc()).limit(PAGE)).all()[::-1]
    if not found:
        return []
    likes: dict[int, tuple[int, bool]] = {}
    for message_id, who in db.execute(select(MessageLike.message_id, MessageLike.student_id).where(MessageLike.message_id.in_([m.id for m in found]))):
        n, mine = likes.get(message_id, (0, False))
        likes[message_id] = n + 1, mine or who == student.id
    friends = {} if key.startswith("d:") else {
        (f.b_id if f.a_id == student.id else f.a_id): f
        for f in db.scalars(select(Friendship).where(or_(Friendship.a_id == student.id, Friendship.b_id == student.id)))}
    return [message_json(m, student, likes, friends) for m in found]


def room_json(db: Session, key: str, student: Student, rev: int | None = None) -> dict:
    """방 하나. 가진 rev가 그대로면 지금 있는 사람과 쓰는 중인 사람만 준다."""
    # rev를 먼저 읽는다. 읽는 사이에 바뀌면 다음에 한 번 더 받을 뿐 놓치지는 않는다
    current, t = db.scalar(select(Room.rev).where(Room.key == key)) or 0, now()
    members = db.execute(select(RoomMember, Student.name).join(Student, Student.id == RoomMember.student_id)
                         .where(RoomMember.room_key == key, ~RoomMember.gone, or_(RoomMember.seen_at > t - HERE, RoomMember.student_id == student.id))).all()
    me = next((m for m, _ in members if m.student_id == student.id), None)
    busy = [m.nick if m.anon and m.nick else name for m, name in members if m is not me and m.typing_at and aware(m.typing_at) > t - TYPING]
    out = {"key": key, "rev": current, "here": sum(m is not me and aware(m.seen_at) > t - HERE for m, _ in members if m.seen_at) + (me is not None), "typing": busy, "changed": rev != current}
    if out["changed"]:
        out["messages"] = messages(db, key, student)
        if not key.startswith("d:"):
            tags, term = introduce(db, key, student)
            out |= {"title": title(db, key), "people": db.scalar(select(func.count()).select_from(RoomMember).where(RoomMember.room_key == key, ~RoomMember.gone)),
                    "me": {"anon": me.anon, "nick": me.nick, "joinedAt": aware(me.joined_at).isoformat()} if me else None,
                    "suggest": me.nick if me else suggest_nick(db, key, student), "myTags": tags, "myTerm": term,
                    "canInform": key.startswith("c:") and term is not None and not re.search("예정|관심", term)}
    if me is not None:
        last = max((m["id"] for m in out.get("messages", [])), default=0)
        if last > me.last_read or me.seen_at is None or aware(me.seen_at) < t - dt.timedelta(seconds=20):  # 볼 때마다 쓰지 않는다
            me.last_read, me.seen_at = max(me.last_read, last), t
            db.commit()
    return out


def summaries(db: Session, student: Student, where) -> dict[str, dict]:
    """들어가 있는 방마다 안 읽은 수와 마지막 말."""
    mine = {m.room_key: m for m in db.scalars(select(RoomMember).where(RoomMember.student_id == student.id, ~RoomMember.gone, where))}
    if not mine:
        return {}
    reported = select(MessageReport.message_id).where(MessageReport.student_id == student.id)
    ok = (RoomMessage.room_key.in_(mine), ~RoomMessage.hidden, RoomMessage.id.not_in(reported))
    unread = dict(db.execute(select(RoomMessage.room_key, func.count()).join(RoomMember, RoomMember.room_key == RoomMessage.room_key).where(
        *ok, RoomMember.student_id == student.id, RoomMessage.id > RoomMember.last_read,
        or_(RoomMessage.owner_id.is_(None), RoomMessage.owner_id != student.id)).group_by(RoomMessage.room_key)).all())
    newest = select(func.max(RoomMessage.id)).where(*ok).group_by(RoomMessage.room_key)
    last = {m.room_key: m for m in db.scalars(select(RoomMessage).where(RoomMessage.id.in_(newest)))}
    return {k: {"key": k, "anon": m.anon, "nick": m.nick, "joinedAt": aware(m.joined_at).isoformat(), "unread": unread.get(k, 0),
                "last": {"id": x.id, "author": x.author, "body": x.body, "at": aware(x.created_at).isoformat(), "mine": x.owner_id == student.id} if (x := last.get(k)) else None}
            for k, m in mine.items()}


# ---------------------------------------------------------------- 쓰기와 지우기


def slow_down(db: Session, student: Student) -> None:
    recent = db.scalar(select(func.count()).select_from(RoomMessage).where(RoomMessage.owner_id == student.id, RoomMessage.created_at > now() - dt.timedelta(minutes=1)))
    if recent >= PER_MINUTE:
        raise HTTPException(429, "잠깐 쉬었다가 보내 주세요")


def named_items(db: Session, refs: list[str]) -> list[dict]:
    """함께 올리는 계획의 과목과 활동. 직접 적은 것은 개인 정보가 섞일 수 있어 뺀다."""
    known = {i: x.name for model in (Course, Program) for i, x in load(db, model, refs).items()}
    for blob in db.scalars(select(ReferenceBlob).where(ReferenceBlob.key.in_(("outsideItems", "systemItems")))):
        known |= {x["id"]: x["name"] for x in blob.value}
    return [{"refId": r, "name": known[r]} for r in dict.fromkeys(refs) if r in known]


def drop_room(db: Session, key: str) -> None:
    own = select(RoomMessage.id).where(RoomMessage.room_key == key)
    for model in (MessageLike, MessageReport):
        db.query(model).filter(model.message_id.in_(own)).delete(synchronize_session=False)
    db.query(RoomMessage).filter_by(room_key=key).delete(synchronize_session=False)
    db.query(RoomMember).filter_by(room_key=key).delete(synchronize_session=False)
    db.query(Room).filter_by(key=key).delete(synchronize_session=False)


def drop_messages(db: Session, ids) -> None:
    for model in (MessageLike, MessageReport):
        db.query(model).filter(model.message_id.in_(ids)).delete(synchronize_session=False)
    db.execute(update(RoomMessage).where(RoomMessage.reply_to.in_(ids)).values(reply_to=None).execution_options(synchronize_session=False))
    db.query(RoomMessage).filter(RoomMessage.id.in_(ids)).delete(synchronize_session=False)


def drop_friendship(db: Session, row: Friendship) -> None:
    drop_room(db, f"d:{row.id}")
    db.delete(row)
