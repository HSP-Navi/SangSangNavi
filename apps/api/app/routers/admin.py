"""관리자: 기준 데이터 업로드, 운영 현황, 글·문장 관리, 일정."""
import datetime as dt
import hashlib
import hmac
import time
import uuid
from collections import Counter
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Response, UploadFile
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from .. import excel
from ..chat import title, touch
from ..config import settings
from ..db import get_db
from ..models import (
    AiCall, Alumni, Course, Friendship, HiddenText, Job, Mentor, MentorRequest, MentorThread, MessageReport, Notice, Post, Program, Report, Road, Roadmap, Room,
    RoomMember, RoomMessage, Schedule, Section, Student, Track, UploadLog, Visit,
)
from ..schemas import AdminLogin, MentorAnswerIn, ModerationIn, ScheduleIn
from ..security import issue_token, require_admin
from .me import kst, today
from .mentoring import add_answer, lines_of, thread_json
from .together import post_json, road_json, schedule_json

Kind = Literal["courses", "offerings", "programs", "jobs", "rules", "timetable", "notices", "plans"]
MAX_UPLOAD = 5 * 1024 * 1024
XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"

login_router = APIRouter(prefix="/api/admin", tags=["관리자"])
router = APIRouter(prefix="/api/admin", tags=["관리자"], dependencies=[Depends(require_admin)])


def alias(student_id: str) -> str:
    """관리자 화면에 이름 대신 보여 줄 고정 코드."""
    return "학생-" + hmac.new(settings.secret_key.encode(), student_id.encode(), hashlib.sha256).hexdigest()[:6]


@login_router.post("/login")
def login(body: AdminLogin) -> dict:
    if not settings.admin_password:
        raise HTTPException(503, "관리자 비밀번호(ADMIN_PASSWORD)가 설정되지 않았습니다")
    if not hmac.compare_digest(body.password.encode(), settings.admin_password.encode()):
        time.sleep(0.5)  # 무작위 대입을 늦춘다
        raise HTTPException(401, "비밀번호가 맞지 않습니다")
    return {"token": issue_token("admin", "admin", ttl=12 * 3600)}


# ---------------------------------------------------------------- 엑셀


@router.get("/templates/{kind}.xlsx")
def template(kind: Kind, blank: bool = False, db: Session = Depends(get_db)) -> Response:
    """양식 내려받기. 기본은 지금 등록된 값이 채워진 파일, blank=true면 빈 양식."""
    name = f"sangsang-navi_{kind}{'_blank' if blank else ''}.xlsx"
    return Response(excel.build_workbook(db, kind, blank), media_type=XLSX,
                    headers={"Content-Disposition": f'attachment; filename="{name}"'})


@router.post("/uploads/{kind}")
def upload(kind: Kind, file: UploadFile, mode: Literal["merge", "replace"] = "merge", dry_run: bool = False,
           db: Session = Depends(get_db)) -> dict:
    """엑셀 반영. 오류가 하나라도 있으면 아무것도 바꾸지 않는다. dry_run=true면 결과만 미리 본다."""
    content = file.file.read(MAX_UPLOAD + 1)
    if len(content) > MAX_UPLOAD:
        raise HTTPException(413, "파일이 5MB를 넘습니다")
    try:
        result = excel.run_import(db, kind, content, replace=mode == "replace")
    except excel.BadFile as e:
        db.rollback()
        raise HTTPException(400, str(e)) from e
    applied = not result.errors and not dry_run
    if applied:
        db.add(UploadLog(kind=kind, filename=(file.filename or "")[:200], mode=mode, summary=result.counts))
        db.commit()
    else:
        db.rollback()
    return {"applied": applied, "counts": result.counts, "errors": result.errors[:200], "errorCount": len(result.errors)}


@router.delete("/center-plans", status_code=204)
def clear_center_plans(db: Session = Depends(get_db)) -> None:
    """엑셀로 올린 센터 추천 계획을 모두 내린다."""
    db.query(Road).filter(Road.center).delete()
    db.commit()


@router.get("/uploads")
def uploads(db: Session = Depends(get_db)) -> dict:
    logs = db.scalars(select(UploadLog).order_by(UploadLog.id.desc()).limit(50))
    return {"items": [{"kind": u.kind, "title": excel.TITLES[u.kind], "filename": u.filename, "mode": u.mode,
                       "counts": u.summary, "createdAt": u.created_at.isoformat()} for u in logs]}


# ---------------------------------------------------------------- 현황


@router.get("/stats")
def stats(db: Session = Depends(get_db)) -> dict:
    count = lambda *where: db.scalar(select(func.count()).where(*where))  # noqa: E731
    ai = db.execute(select(AiCall.source, func.count()).where(AiCall.day == today()).group_by(AiCall.source))
    return {
        "students": count(Student.id.is_not(None), ~Student.is_example),
        "examples": count(Student.is_example),
        "courses": count(Course.active), "coursesConfirmed": count(Course.active, Course.confirmed),
        "programs": count(Program.active), "programsConfirmed": count(Program.active, Program.confirmed),
        "notices": count(Notice.active), "centerPlans": count(Road.center),
        "sections": count(Section.id.is_not(None)), "sectionsSample": count(Section.sample),
        "reports": count(Report.id.is_not(None)),
        "friends": count(Friendship.status == "accepted"),
        "rooms": count(Room.key.is_not(None)), "roomMembers": count(~RoomMember.gone),
        "mentoring": count(MentorThread.id.is_not(None)), "mentoringWaiting": count(MentorThread.waiting),
        "messages": count(RoomMessage.id.is_not(None)), "messageReports": count(MessageReport.message_id.is_not(None)),
        "aiToday": {source: n for source, n in ai},
    }


@router.get("/overview")
def overview(examples: bool = False, db: Session = Depends(get_db)) -> dict:
    """학생 전체의 진로 고민 단계, 목적지, 트랙, 진로검사 분포. 이름 없이 숫자만 준다.

    examples=true면 예시 학생만 센다(시연용).
    """
    mine = Student.is_example if examples else ~Student.is_example
    rows = db.execute(select(Student.id, Student.track1, Student.track2, Student.current_term, Student.share_scope, Student.extra, Student.settings)
                      .where(mine)).all()
    plans: dict[str, list] = {}
    for r in db.execute(select(Roadmap.student_id, Roadmap.id, Roadmap.destination, Roadmap.starred).join(Student, Student.id == Roadmap.student_id)
                        .where(mine).order_by(Roadmap.student_id, Roadmap.position)):
        plans.setdefault(r.student_id, []).append(r)
    stages, goals, tracks, colors, grades, how_many, scopes = (Counter() for _ in range(7))
    for s in rows:
        own, extra = plans.get(s.id, []), s.extra or {}
        active = ((s.settings or {}).get("activeRoadmap") or {})
        active = active.get(s.id) if isinstance(active, dict) else active
        plan = next((r for r in own if r.id == active), None) or next((r for r in own if r.starred), None) or next(iter(own), None)
        goal = plan.destination if plan else None
        stages[extra.get("stage") or ("set" if goal else "none")] += 1
        if goal:
            goals[goal] += 1
        tracks.update(t for t in (s.track1, s.track2) if t)
        grades[min(4, (s.current_term + 1) // 2)] += 1
        how_many[min(3, len(own))] += 1
        scopes[s.share_scope] += 1
        if scores := (extra.get("aptitude") or {}).get("scores"):
            colors[max(scores, key=scores.get)] += 1
    names = {i: n for model in (Job, Track) for i, n in db.execute(select(model.id, model.name))}
    ranked = lambda c: [{"id": i, "name": names.get(i, i), "count": n} for i, n in c.most_common(20)]  # noqa: E731
    return {
        "students": len(rows), "source": "example" if examples else "real",
        "stages": {k: stages[k] for k in ("none", "think", "set")}, "grades": {str(g): grades[g] for g in (1, 2, 3, 4)},
        "destinations": ranked(goals), "tracks": ranked(tracks),
        "aptitude": {"done": colors.total(), "top": dict(colors.most_common())},
        "plansPerStudent": {"0": how_many[0], "1": how_many[1], "2": how_many[2], "3+": how_many[3]},
        "shareScope": dict(scopes.most_common()),
    }


@router.get("/students")
def students(limit: int = Query(200, ge=1, le=500), offset: int = Query(0, ge=0), db: Session = Depends(get_db)) -> dict:
    """통계와 내려받기용 학생 자료. 이름과 id는 고정 코드로 바꿔서 준다."""
    rows = db.scalars(select(Student).order_by(Student.created_at, Student.id).limit(limit).offset(offset))
    items = []
    for s in rows:
        data, code = s.to_json(), alias(s.id)
        for key in ("persona", "tagline", "nickname", "portfolio"):  # 별명과 포트폴리오(이름, 연락처)는 누구인지 알 수 있어 뺀다
            data.pop(key, None)
        items.append(data | {"id": code, "example": s.is_example, "profile": data["profile"] | {"name": code}})
    return {"total": db.scalar(select(func.count()).select_from(Student)), "items": items}


@router.get("/visits")
def visits(days: int = Query(90, ge=1, le=400), db: Session = Depends(get_db)) -> dict:
    since = today() - dt.timedelta(days=days)
    rows = db.scalars(select(Visit).where(Visit.day >= since).order_by(Visit.day, Visit.id))
    return {"items": [{"day": v.day.isoformat(), "studentId": alias(v.student_key), "grade": v.grade, "screen": v.screen,
                       "example": v.example} for v in rows]}


@router.get("/mentor-requests")
def mentor_requests(db: Session = Depends(get_db)) -> dict:
    rows = db.execute(select(MentorRequest, Mentor).join(Mentor, Mentor.id == MentorRequest.mentor_id)
                      .order_by(MentorRequest.created_at.desc()))
    return {"items": [{"student": alias(r.student_id), "createdAt": r.created_at.isoformat(), "mentor": m.data}
                      for r, m in rows]}


# ---------------------------------------------------------------- 글·문장 관리


def _reported_messages(db: Session) -> list[dict]:
    """꿀수다와 1:1 대화는 신고된 말만 관리자에게 보인다."""
    out: dict[int, dict] = {}
    for m, r in db.execute(select(RoomMessage, MessageReport).join(MessageReport, MessageReport.message_id == RoomMessage.id)
                           .order_by(RoomMessage.id.desc(), MessageReport.date)):
        row = out.setdefault(m.id, {"id": m.id, "room": title(db, m.room_key), "author": m.author, "student": alias(m.owner_id) if m.owner_id else None,
                                    "body": m.body, "at": kst(m.created_at).isoformat(), "hidden": m.hidden, "reasons": []})
        row["reasons"].append(r.reason)
    return list(out.values())


@router.get("/moderation")
def moderation(db: Session = Depends(get_db)) -> dict:
    reports = db.scalars(select(Report).order_by(Report.id.desc()))
    return {
        "roads": [road_json(r) for r in db.scalars(select(Road).order_by(Road.position, Road.posted_at.desc()))],
        "mentors": [m.data | {"views": m.views} for m in db.scalars(select(Mentor).order_by(Mentor.position))],
        "posts": [post_json(p) for p in db.scalars(select(Post).order_by(Post.created_at.desc()))],
        "roadBadges": {i: b for i, b in db.execute(select(Road.id, Road.badge))},
        "mentorOff": list(db.scalars(select(Mentor.id).where(Mentor.off))),
        "hiddenPosts": list(db.scalars(select(Post.id).where(Post.hidden))),
        "hiddenTexts": list(db.scalars(select(HiddenText.text).order_by(HiddenText.id))),
        "messages": _reported_messages(db),
        "reports": [{"id": r.id, "postId": r.post_id, "reason": r.reason, "date": r.date.isoformat()} for r in reports],
    }


@router.patch("/moderation")
def moderate(body: ModerationIn, db: Session = Depends(get_db)) -> dict:
    """roadBadges는 보낸 계획만, 나머지 목록은 보낸 목록으로 통째로 바꾼다."""
    for road_id, badge in (body.roadBadges or {}).items():
        db.execute(update(Road).where(Road.id == road_id).values(badge=badge))
    if body.mentorOff is not None:
        db.execute(update(Mentor).values(off=Mentor.id.in_(body.mentorOff)))
    if body.hiddenPosts is not None:
        db.execute(update(Post).values(hidden=Post.id.in_(body.hiddenPosts)))
    if body.hiddenMessages is not None:
        for key in db.scalars(select(RoomMessage.room_key).where(RoomMessage.id.in_(select(MessageReport.message_id))).distinct()):
            touch(db, key)
        db.execute(update(RoomMessage).where(RoomMessage.id.in_(select(MessageReport.message_id)))
                   .values(hidden=RoomMessage.id.in_(body.hiddenMessages)).execution_options(synchronize_session=False))
    if body.hiddenTexts is not None:
        db.query(HiddenText).delete()
        db.add_all(HiddenText(text=t) for t in dict.fromkeys(body.hiddenTexts))
    db.commit()
    return moderation(db)


@router.delete("/reports/{report_id}", status_code=204)
def dismiss_report(report_id: int, db: Session = Depends(get_db)) -> None:
    db.query(Report).filter_by(id=report_id).delete()
    db.commit()


@router.delete("/message-reports/{message_id}", status_code=204)
def dismiss_message_reports(message_id: int, db: Session = Depends(get_db)) -> None:
    """문제없는 말이면 신고를 지운다. 신고한 학생에게도 다시 보인다."""
    db.execute(update(RoomMessage).where(RoomMessage.id == message_id).values(hidden=False))
    if key := db.scalar(select(RoomMessage.room_key).where(RoomMessage.id == message_id)):
        touch(db, key)
    db.query(MessageReport).filter_by(message_id=message_id).delete()
    db.commit()


# ---------------------------------------------------------------- 멘토링


@router.get("/mentoring")
def mentoring(waiting: bool = True, db: Session = Depends(get_db)) -> dict:
    """졸업생에게 전할 질문. 학생이 누구인지는 고정 코드로만 보인다. 지어낸 선배에게 물은 것은 빼고 준다."""
    found = db.execute(select(MentorThread, Alumni).join(Alumni, Alumni.id == MentorThread.alumni_id)
                       .where(~Alumni.is_example, *([MentorThread.waiting] if waiting else [])).order_by(MentorThread.id)).all()
    lines = lines_of(db, [t.id for t, _ in found])
    return {"items": [{"id": t.id, "student": alias(t.student_id), "alumni": {"id": a.id, "name": a.data.get("name"), "org": a.data.get("org")}}
                      | {k: v for k, v in thread_json(t, lines[t.id], False).items() if k not in ("kept", "example")} for t, a in found]}


@router.post("/mentoring/{thread_id}/answers", status_code=204)
def answer_mentoring(thread_id: int, body: MentorAnswerIn, db: Session = Depends(get_db)) -> None:
    """졸업생에게 받은 답을 올린다."""
    thread = db.get(MentorThread, thread_id, with_for_update=True)
    if thread is None:
        raise HTTPException(404, "없는 대화입니다")
    add_answer(db, thread, body)
    db.commit()


# ---------------------------------------------------------------- 일정


@router.post("/schedule", status_code=201)
def add_schedule(body: ScheduleIn, db: Session = Depends(get_db)) -> dict:
    try:
        start, end = dt.date.fromisoformat(body.from_), dt.date.fromisoformat(body.to)
    except ValueError as e:
        raise HTTPException(422, "없는 날짜입니다") from e
    if end < start:
        raise HTTPException(422, "끝나는 날이 시작하는 날보다 빠릅니다")
    item = Schedule(id=f"sc-{uuid.uuid4().hex[:10]}", title=body.title, start=start, end=end)
    db.add(item)
    db.commit()
    return schedule_json(item)


@router.delete("/schedule/{schedule_id}", status_code=204)
def delete_schedule(schedule_id: str, db: Session = Depends(get_db)) -> None:
    db.query(Schedule).filter_by(id=schedule_id).delete()
    db.commit()
