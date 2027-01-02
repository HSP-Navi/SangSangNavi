"""함께: 계획 갤러리, 멘토, 라운지, 일정."""
import datetime as dt
import uuid
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Comment, Course, HiddenText, Job, Mentor, MentorRequest, Post, Report, Road, Schedule, Showcase, ShowcaseLike, Student
from ..plans import current_plan, my_courses
from ..schemas import CommentIn, PostIn, PublishIn, ReportIn
from ..security import current_student
from ..students import nickname, top_colors, wing
from .me import KST, kst, today

router = APIRouter(prefix="/api", tags=["함께"])


def visible_roads(student: Student):
    return or_(Road.scope_college.is_(None), Road.scope_college == student.college, Road.owner_id == student.id)


def road_json(road: Road, viewer: Student | None = None) -> dict:
    out = road.data | {"imports": road.imports}
    out.pop("badge", None)
    if road.badge:
        out["badge"] = road.badge
    if road.owner_id:
        # 누가 올렸는지는 본인에게만 알려 준다.
        # 화면은 owner가 있으면 '재학생이 올린 계획'으로 보여 주므로 다른 사람 것에는 "other"만 넣는다.
        mine = viewer is not None and viewer.id == road.owner_id
        out |= {"mine": mine, "postedAt": road.posted_at.isoformat(), "owner": road.owner_id if mine else "other"}
    return out


def post_json(post: Post, viewer: Student | None = None) -> dict:
    mine = lambda x: viewer is not None and x.owner_id == viewer.id  # noqa: E731
    out = {
        "id": post.id, "board": post.board, "track1": post.track1, "track2": post.track2, "tag": post.tag, "title": post.title,
        "body": post.body, "author": post.author, "replies": post.base_replies + len(post.comments),
        "date": kst(post.created_at).strftime("%m.%d"), "createdAt": kst(post.created_at).isoformat(), "mine": mine(post),
        "comments": [{"id": c.id, "author": c.author, "body": c.body, "date": kst(c.created_at).strftime("%m.%d"), "mine": mine(c)}
                     for c in post.comments],
    } | ({"courseId": post.course_id} if post.course_id else {}) | ({"color": post.color} if post.color else {})
    return out | ({"finished": True} if post.finished else {})


def schedule_json(s: Schedule) -> dict:
    return {"id": s.id, "title": s.title, "from": s.start.isoformat(), "to": s.end.isoformat()}


def my_tracks(student: Student) -> tuple[str | None, str | None]:
    """대표 계획의 두 트랙. 계획에 없으면 학교 정보에 적은 것."""
    plan = current_plan(student)
    return (plan and plan.track1) or student.track1, (plan and plan.track2) or student.track2


def author_label(student: Student) -> str:
    kind = "재학생" if student.admission == "신입" else "편입생"
    return f"{nickname(student)} · {student.entry_year % 100:02d}학번 {kind}"


@router.get("/shared")
def shared(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """화면의 공유 저장소(sangsang-shared-v1)를 대신하는 묶음."""
    roads = db.scalars(select(Road).where(visible_roads(student)).order_by(Road.position, Road.posted_at.desc()))
    groups: dict[str, list] = {"seniorRoads": [], "published": [], "centerPlans": []}
    for r in roads:
        out = road_json(r, student)
        groups["centerPlans" if r.center else "published" if "owner" in out else "seniorRoads"].append(out)
    mentors = db.scalars(select(Mentor).where(~Mentor.off).order_by(Mentor.position))
    posts = db.scalars(select(Post).where(~Post.hidden).order_by(Post.created_at.desc()).limit(300))
    return groups | {
        "mentors": [m.data | {"views": m.views} for m in mentors],
        "mentorRequests": list(db.scalars(
            select(MentorRequest.mentor_id).where(MentorRequest.student_id == student.id))),
        "posts": [post_json(p, student) for p in posts],
        "schedule": [schedule_json(s) for s in db.scalars(select(Schedule).order_by(Schedule.start))],
        "hiddenTexts": list(db.scalars(select(HiddenText.text))),
    }


@router.post("/roads", status_code=201)
def publish(body: PublishIn, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """계획을 익명으로 공개한다. 이름, 성적, 개인 메모는 넣지 않는다."""
    if student.share_scope in ("비공개", "친구만"):
        raise HTTPException(403, f"공개 범위가 '{student.share_scope}'입니다. 내 학교 정보에서 먼저 바꿔 주세요")
    roadmap = next((r for r in student.roadmaps if r.id == body.roadmapId), None)
    if roadmap is None:
        raise HTTPException(404, "계획을 찾을 수 없습니다")
    road_id = f"pub-{student.id}-{roadmap.id}"
    public_id = f"pub-{uuid.uuid5(uuid.NAMESPACE_URL, road_id).hex[:16]}"  # 학생 id가 드러나지 않게
    history = [h for h in student.history if h.status in ("done", "doing")]
    leaves = [{"term": x.term, "kind": x.kind, "refId": x.ref_id} for x in [*history, *roadmap.leaves]
              if not x.ref_id.startswith(("custom-", "prior-"))]
    data = {
        "id": public_id, "title": body.title, "track1": roadmap.track1, "track2": roadmap.track2,
        "destination": roadmap.destination, "colorMix": body.colorMix, "keywords": body.keywords, "story": body.story,
        "leaves": leaves,
    }
    if body.withTimetable and (student.extra or {}).get("timetable"):
        data["timetable"] = student.extra["timetable"]  # 과목과 분반만 들어 있다
    road = db.get(Road, public_id) or Road(id=public_id, owner_id=student.id, position=1000, imports=0)
    road.track1, road.track2, road.destination = roadmap.track1, roadmap.track2, roadmap.destination
    road.scope_college = student.college if student.share_scope == "학과 안" else None
    road.data, road.posted_at = data, today()
    db.add(road)
    db.commit()
    return road_json(road, student)


@router.delete("/roads/{road_id}", status_code=204)
def unpublish(road_id: str, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    road = db.get(Road, road_id)
    if road is None or road.owner_id != student.id:
        raise HTTPException(404, "내가 올린 계획이 아닙니다")
    db.delete(road)
    db.commit()


@router.post("/roads/{road_id}/import")
def import_road(road_id: str, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """가져간 횟수를 올리고 계획 내용을 돌려준다. 내 계획에 넣는 일은 화면이 하고 PUT /api/me로 저장한다."""
    road = db.scalar(select(Road).where(Road.id == road_id, visible_roads(student)))
    if road is None:
        raise HTTPException(404, "계획을 찾을 수 없습니다")
    if road.owner_id != student.id:
        db.execute(update(Road).where(Road.id == road_id).values(imports=Road.imports + 1))
        db.commit()
        db.refresh(road)
    return road_json(road, student)


@router.post("/mentors/{mentor_id}/request", status_code=204)
def request_mentor(mentor_id: str, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    mentor = db.get(Mentor, mentor_id)
    if mentor is None or mentor.off:
        raise HTTPException(404, "멘토를 찾을 수 없습니다")
    db.merge(MentorRequest(student_id=student.id, mentor_id=mentor_id))
    db.commit()


@router.delete("/mentors/{mentor_id}/request", status_code=204)
def cancel_mentor(mentor_id: str, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    db.query(MentorRequest).filter_by(student_id=student.id, mentor_id=mentor_id).delete()
    db.commit()


def _open_post(db: Session, post_id: str) -> Post:
    post = db.get(Post, post_id)
    if post is None or post.hidden:
        raise HTTPException(404, "글을 찾을 수 없습니다")
    return post


@router.get("/posts")
def posts(board: Literal["new", "move", "track", "color", "class"], limit: int = Query(50, ge=1, le=100),
          student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """게시판 한 칸의 글. track은 내 1·2트랙 가운데 하나라도 걸린 글, color는 내 나비를 이루는 두 색, class는 듣고 있거나 들은 과목의 글만 준다."""
    where = [~Post.hidden, Post.board == board]
    if board == "track":
        mine = [t for t in my_tracks(student) if t]
        where.append(or_(Post.track1.in_(mine), Post.track2.in_(mine), Post.owner_id == student.id))
    if board == "color":
        where.append(or_(Post.color.in_(top_colors(wing(db, student))), Post.owner_id == student.id))
    if board == "class":
        taken = {*my_courses(student), *(h.ref_id for h in student.history if h.kind == "교과")}
        where.append(or_(Post.course_id.in_(taken), Post.owner_id == student.id))
    found = db.scalars(select(Post).where(*where).order_by(Post.created_at.desc(), Post.id).limit(limit))
    return {"board": board, "items": [post_json(p, student) for p in found]}


@router.post("/posts", status_code=201)
def write_post(body: PostIn, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    values = body.model_dump(exclude={"courseId"})
    if not body.title.strip():
        raise HTTPException(422, "제목을 적어 주세요")
    if body.board == "track":
        if not (body.track1 or body.track2):
            values |= dict(zip(("track1", "track2"), my_tracks(student), strict=True))
        if not (values["track1"] or values["track2"]):
            raise HTTPException(422, "아직 트랙이 없습니다. 어느 트랙 글인지 골라 주세요")
    else:
        values |= {"track1": None, "track2": None}
    if body.board == "class":
        if not body.courseId or db.get(Course, body.courseId) is None:
            raise HTTPException(422, "어느 수업 글인지 골라 주세요")
        values["course_id"] = body.courseId
    if body.board == "color":
        mine = top_colors(wing(db, student))
        if not mine:
            raise HTTPException(422, "아직 나비 색이 없습니다. 한 일을 하나 적으면 쓸 수 있습니다")
        values["color"] = mine[0]
    post = Post(id=f"lp-{uuid.uuid4().hex[:12]}", owner_id=student.id, author=author_label(student),
                created_at=dt.datetime.now(KST), hidden=False, base_replies=0, **values)
    db.add(post)
    db.commit()
    return post_json(post, student)


@router.delete("/posts/{post_id}", status_code=204)
def delete_post(post_id: str, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    post = db.get(Post, post_id)
    if post is None or post.owner_id != student.id:
        raise HTTPException(404, "내가 쓴 글이 아닙니다")
    db.query(Report).filter_by(post_id=post_id).delete()
    db.delete(post)
    db.commit()


@router.delete("/posts/{post_id}/comments/{comment_id}", status_code=204)
def delete_comment(post_id: str, comment_id: str, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    if not db.query(Comment).filter_by(id=comment_id, post_id=post_id, owner_id=student.id).delete():
        raise HTTPException(404, "내가 쓴 댓글이 아닙니다")
    db.commit()


@router.post("/posts/{post_id}/comments", status_code=201)
def write_comment(post_id: str, body: CommentIn, student: Student = Depends(current_student),
                  db: Session = Depends(get_db)) -> dict:
    post = _open_post(db, post_id)
    post.comments.append(Comment(id=f"lc-{uuid.uuid4().hex[:12]}", owner_id=student.id, author=author_label(student),
                                 body=body.body, created_at=dt.datetime.now(KST)))
    db.commit()
    return post_json(post, student)


@router.post("/posts/{post_id}/reports", status_code=204)
def report_post(post_id: str, body: ReportIn, student: Student = Depends(current_student),
                db: Session = Depends(get_db)) -> None:
    _open_post(db, post_id)
    db.add(Report(post_id=post_id, student_id=student.id, reason=body.reason, date=today()))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()  # 같은 글을 두 번 신고해도 한 번만 남긴다


# ---------------------------------------------------------------- 뽐내기


@router.get("/showcase")
def showcase(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """올린 사람들의 나비 카드. 별명, 나비, 목적지, 트랙만 보이고 멋짐이 많은 순서다. 올린 뒤에 바뀐 기록도 바로 보인다."""
    likes = dict(db.execute(select(ShowcaseLike.card_id, func.count()).group_by(ShowcaseLike.card_id)).all())
    liked = set(db.scalars(select(ShowcaseLike.card_id).where(ShowcaseLike.student_id == student.id)))
    items = []
    for card, owner in db.execute(select(Showcase, Student).join(Student, Student.id == Showcase.student_id).order_by(Showcase.created_at.desc(), Showcase.id).limit(200)):
        plan, pieces = current_plan(owner), wing(db, owner)
        job = db.get(Job, plan.destination) if plan and plan.destination else None
        items.append({"id": card.id, "nickname": nickname(owner), "mine": owner.id == student.id, "example": owner.is_example, "wing": pieces, "colors": top_colors(pieces),
                      "destination": {"id": job.id, "name": job.name} if job else None, "tracks": [t for t in my_tracks(owner) if t],
                      "likes": likes.get(card.id, 0), "liked": card.id in liked})
    return {"items": sorted(items, key=lambda x: (not x["mine"], -x["likes"]))}


@router.put("/me/showcase", status_code=204)
def show_off(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    """내 나비 카드를 올린다. 이미 올렸으면 그대로 둔다."""
    if db.scalar(select(Showcase.id).where(Showcase.student_id == student.id)) is None:
        db.add(Showcase(id=uuid.uuid4().hex, student_id=student.id))
        try:
            db.commit()
        except IntegrityError:
            db.rollback()  # 동시에 두 번 눌렀을 때


@router.delete("/me/showcase", status_code=204)
def take_down(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    card = db.scalar(select(Showcase).where(Showcase.student_id == student.id))
    if card:
        db.query(ShowcaseLike).filter_by(card_id=card.id).delete()
        db.delete(card)
        db.commit()


@router.put("/showcase/{card_id}/like", status_code=204)
def like(card_id: str, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    card = db.get(Showcase, card_id)
    if card is None:
        raise HTTPException(404, "내려간 카드입니다")
    if card.student_id == student.id:
        raise HTTPException(422, "내 카드에는 누를 수 없습니다")
    db.merge(ShowcaseLike(card_id=card_id, student_id=student.id))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()


@router.delete("/showcase/{card_id}/like", status_code=204)
def unlike(card_id: str, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> None:
    db.query(ShowcaseLike).filter_by(card_id=card_id, student_id=student.id).delete()
    db.commit()
