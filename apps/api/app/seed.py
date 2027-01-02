"""표를 만들고 mock.json을 넣는다. 이미 데이터가 있으면 건드리지 않는다.

    uv run python -m app.seed          # 비어 있을 때만 넣기
    uv run python -m app.seed --refresh  # 과목, 비교과, 공지 같은 학교 자료만 새로 바꾸기 (학생 데이터는 그대로)
    uv run python -m app.seed --reset  # 전부 지우고 다시 넣기 (학생 데이터도 지워진다)
"""
import datetime as dt
import json
import sys

from sqlalchemy import MetaData, insert, select
from sqlalchemy.orm import Session

from . import chat, demo, migrate
from .config import settings
from .db import SessionLocal, engine
from .models import (
    Alumni, Chip, Comment, Course, CourseChip, Job, JobTask, Mentor, MessageLike, Notice, Offering, Post, Program, ProgramChip, ReferenceBlob, Road,
    Room, RoomMember, RoomMessage, RuleSet, Schedule, Section, Showcase, ShowcaseLike, Student, Track, UploadLog, Visit,
)
from .students import create_student

# 표로 옮긴 목록. 나머지는 reference_blobs에 통째로 넣는다.
TABLED = {
    "chips", "tracks", "courses", "programs", "jobs", "ruleSets", "exampleStudents", "seniorRoads", "mentors",
    "loungePosts", "schedule", "visits", "notices", "timetable", "peerRoads", "exampleFriends", "exampleLinks", "exampleRooms", "exampleShowcase", "alumni",
}
NOT_SERVED = {"_meta", "derivedReference", "unusedStreetSummaries"}
RULE_SCOPE = {"general": ("신입", 2016), "transfer": ("편입", 2016), "bachelor": ("학사편입", 2017)}
KST = dt.timezone(dt.timedelta(hours=9))


def _post_time(mmdd: str, order: int) -> dt.datetime:
    # 예시 글 날짜는 'MM.DD'라 연도가 없다. mock을 뽑은 2026년으로 본다.
    month, day = map(int, mmdd.split("."))
    return dt.datetime(2026, month, day, 9, tzinfo=KST) + dt.timedelta(minutes=order)


def seed(db: Session, mock: dict) -> None:
    _seed_school(db, mock)
    _seed_examples(db, mock)
    db.commit()


def refresh(db: Session, mock: dict) -> None:
    """학교 자료만 한 번에 갈아 끼운다. 도중에 잘못되면 아무것도 바뀌지 않는다. 관리자가 엑셀로 고친 값은 mock.json의 값으로 돌아간다."""
    for model in (Section, Offering, CourseChip, ProgramChip, JobTask, Course, Program, Job, Track, Chip, RuleSet, ReferenceBlob, Notice, Schedule):
        db.query(model).delete(synchronize_session=False)
    _seed_school(db, mock)
    db.add(UploadLog(kind="all", filename=settings.mock_path.name, mode="refresh", summary={}))  # 서버가 만들어 둔 답을 새로 만들게 한다
    db.commit()


def _seed_school(db: Session, mock: dict) -> None:
    for i, c in enumerate(mock["chips"]):
        db.add(Chip(**Chip.columns_from(c), position=i))
    for i, t in enumerate(mock["tracks"]):
        db.add(Track(**Track.columns_from(t), position=i))
    db.flush()
    for i, c in enumerate(mock["courses"]):
        links = [CourseChip(chip_id=x["chip"], weight=x["w"], position=n) for n, x in enumerate(c["chips"])]
        db.add(Course(**Course.columns_from(c, skip={"chips"}), position=i, chips=links))
        db.add_all(Offering(year=int(o[:4]), semester=int(o[5:]), course_id=c["id"]) for o in c.get("opened", []))
    for i, p in enumerate(mock["programs"]):
        links = [ProgramChip(chip_id=x["chip"], weight=x["w"], position=n) for n, x in enumerate(p["chips"])]
        db.add(Program(**Program.columns_from(p, skip={"chips"}), position=i, chips=links))
    for i, j in enumerate(mock["jobs"]):
        tasks = [JobTask(chip_id=t["chip"], name=t["name"], weight=t["w"], position=n) for n, t in enumerate(j["tasks"])]
        db.add(Job(**Job.columns_from(j, skip={"tasks"}), position=i, tasks=tasks))
    for i, r in enumerate(mock["ruleSets"]):
        cols = RuleSet.columns_from(r)
        cols["admission"], cols["entry_from"] = RULE_SCOPE[r["id"]]
        db.add(RuleSet(**cols, position=i))
    for key, value in mock.items():
        if key not in TABLED | NOT_SERVED:
            db.add(ReferenceBlob(key=key, value=value))
    for i, n in enumerate(mock["notices"]):
        db.add(Notice(**Notice.columns_from(n), position=i))
    empty = dict.fromkeys(("day", "start", "end", "online", "professor", "room"))
    db.execute(insert(Section), [
        empty | {"course_id" if k == "courseId" else k: v for k, v in row.items()} for row in mock["timetable"]])
    for s in mock["schedule"]:
        db.add(Schedule(id=s["id"], title=s["title"], start=dt.date.fromisoformat(s["from"]),
                        end=dt.date.fromisoformat(s["to"])))
    db.flush()


def _seed_examples(db: Session, mock: dict) -> None:
    for i, a in enumerate(mock["alumni"]):
        db.add(Alumni(id=a["id"], position=i, is_example=bool(a.get("sample")), data=a))
    for s in mock["exampleStudents"]:
        create_student(db, s, is_example=True)
    _seed_people(db, mock)
    for i, r in enumerate(mock["seniorRoads"]):
        db.add(Road(id=r["id"], position=i, track1=r["track1"], track2=r["track2"], destination=r["destination"],
                    imports=r["imports"], badge=r.get("badge"), data=r))
    for i, r in enumerate(mock["peerRoads"]):
        db.add(Road(id=r["id"], position=900 + i, track1=r["track1"], track2=r["track2"], destination=r["destination"],
                    imports=r["imports"], data=r, posted_at=dt.date.fromisoformat(r["postedAt"])))
    for i, m in enumerate(mock["mentors"]):
        db.add(Mentor(id=m["id"], position=i, views=m["views"], data=m))
    for i, p in enumerate(mock["loungePosts"]):
        comments = [Comment(id=c["id"], author=c["author"], body=c["body"], created_at=_post_time(c["date"], n))
                    for n, c in enumerate(p.get("comments", []))]
        db.add(Post(id=p["id"], board=p["board"], course_id=p.get("courseId"), color=p.get("color"), track1=p["track1"], track2=p["track2"], tag=p["tag"], title=p["title"], body=p["body"],
                    author=p["author"], finished=p.get("finished"), base_replies=p["replies"] - len(comments),
                    created_at=_post_time(p["date"], -i), comments=comments))
    db.flush()
    # 화면은 (날짜, 학생, 화면)마다 하루 한 번만 남기는데 예시 데이터에는 겹치는 줄이 있어 하나로 합친다.
    visits = {(v["d"], v["s"], v["p"]): v for v in mock["visits"]}
    db.execute(insert(Visit), [
        {"day": dt.date.fromisoformat(v["d"]), "student_key": v["s"], "grade": v["g"], "screen": v["p"],
         "example": bool(v.get("ex"))} for v in visits.values()
    ])


def _seed_people(db: Session, mock: dict) -> None:
    """예시 나비와 그 친구, 꿀수다 대화. 대화의 시각은 넣는 날을 기준으로 '오늘, 어제'가 되게 한다."""
    people = {}
    for f in mock["exampleFriends"]:
        people[f["id"]] = create_student(db, {k: v for k, v in f.items() if k != "code"}, is_example=True, friend_code=f["code"])
    db.flush()
    guest = db.get(Student, demo.GUEST)
    guest.friend_code = mock["exampleLinks"]["code"]
    demo.link_friends(db, guest)
    for r in mock["exampleRooms"]:
        key, day, ids = r["key"], chat.now(), []
        db.add(Room(key=key, rev=1))
        db.flush()
        used: set[str] = set()
        for n, (who, anon) in enumerate(r["members"].items()):
            nick = next(x for x in chat.nicks(key, who) if x not in used)
            if anon:  # 시안에 나온 별명을 그대로 쓴다
                nick = people[who].name
            used.add(nick)
            db.add(RoomMember(room_key=key, student_id=who, nick=nick, anon=anon, joined_at=day - dt.timedelta(days=30, minutes=-n)))
        db.flush()
        for n, m in enumerate(r["messages"]):
            at = day - dt.timedelta(minutes=8 * (len(r["messages"]) - n)) if not m["daysAgo"] else (day - dt.timedelta(days=m["daysAgo"])).replace(hour=19, minute=3 * n % 60)
            course = key.startswith("c:")
            row = RoomMessage(
                room_key=key, owner_id=m["by"], author=people[m["by"]].name, anon=r["members"][m["by"]], kind=m["kind"], category=m.get("category"), body=m["body"],
                tags=[x for x in ([m.get("section")] if course else [m["label"], _tracks(mock, people[m["by"]]) if key.startswith("p:") else ""]) if x],
                term=m["label"] if course else None, plan={"name": m["plan"]["name"], "items": chat.named_items(db, m["plan"]["items"])} if m.get("plan") else None,
                reply_to=ids[m["reply"]] if "reply" in m else None, created_at=at)
            db.add(row)
            db.flush()
            ids.append(row.id)
            db.add_all(MessageLike(message_id=row.id, student_id=i) for i in m.get("likes", []))
    start = dt.datetime(2026, 12, 20, 9, tzinfo=KST)
    for n, card in enumerate(mock["exampleShowcase"]):
        db.add(Showcase(id=f"sc-{n + 1}", student_id=card["id"], created_at=start + dt.timedelta(hours=n)))
        db.flush()
        db.add_all(ShowcaseLike(card_id=f"sc-{n + 1}", student_id=i) for i in card["likes"])


def _tracks(mock: dict, s: Student) -> str:
    names = {t["id"]: t["name"].removesuffix("트랙") for t in mock["tracks"]}
    return " · ".join(f"{n}트랙 {names[t]}" for n, t in enumerate((s.track1, s.track2), 1) if t)


def wipe() -> None:
    old = MetaData()  # 표 구조가 바뀐 뒤에도 지워지도록, 지금 DB에 실제로 있는 표를 읽어서 지운다
    old.reflect(engine)
    old.drop_all(engine)


def main(mode: str = "") -> None:
    if mode == "--reset":
        wipe()
    migrate.upgrade(engine)
    with SessionLocal() as db:
        filled = db.scalar(select(Chip.id).limit(1))
        if filled and mode != "--refresh":
            print("이미 데이터가 있어 그대로 둡니다")
            return
        mock = json.loads(settings.mock_path.read_text(encoding="utf-8"))
        if filled:
            refresh(db, mock)
            print("학교 자료만 새로 바꿨습니다")
        else:
            seed(db, mock)
            print("mock 데이터를 넣었습니다")


if __name__ == "__main__":
    if sys.argv[1:] not in ([], ["--reset"], ["--refresh"]):
        sys.exit(__doc__)
    main(*sys.argv[1:])
