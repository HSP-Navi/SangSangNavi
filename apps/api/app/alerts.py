"""알리미: 학교 공지와 일정 중 이 학생에게 필요한 것을 고르고, 왜 골랐는지 함께 알려 준다.

보는 것은 트랙, 목표 직업(고민 중이면 후보 직업까지), 해 본 일과 또 하고 싶은 일, 담아 둔 계획이다.
활동 기록이 아직 적은 학생은 진로검사 결과도 함께 본다.
"""
import datetime as dt
import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import Chip, Job, JobTask, Notice, Schedule, Student, Track
from .plans import current_plan

NO_DUE_DAYS = 30  # 마감일이 없는 공지는 올라온 지 이만큼까지만 보여 준다
SCHEDULE_DAYS = 75
FEW = 3  # 기록이 이보다 적으면 진로검사 결과를 함께 쓴다


def _on_leave(student: Student) -> bool:
    breaks = ((student.extra or {}).get("prefs") or {}).get("breaks") or []
    return bool(breaks) or any(x.ref_id == "s-leave" for x in [*student.history, *(x for r in student.roadmaps for x in r.leaves)])


def pick_notices(db: Session, student: Student, today: dt.date) -> tuple[list[dict], list[dict]]:
    plan = current_plan(student)
    tracks = [t for t in ((plan.track1, plan.track2) if plan else (student.track1, student.track2)) if t]
    names = dict(db.execute(select(Track.id, Track.name)).all())
    rows = db.execute(select(Chip.id, Chip.name, Chip.color)).all()
    chips = {i: name for i, name, _ in rows}
    goals = [plan.destination] if plan and plan.destination else []
    if (student.extra or {}).get("stage") == "think":
        goals += (student.extra or {}).get("candidates") or []
    jobs: dict[str, list[str]] = {}
    for chip, job in db.execute(select(JobTask.chip_id, Job.name).join(Job).where(Job.id.in_(goals))):
        jobs.setdefault(chip, []).append(job)
    known = [e for e in student.experiences if e.confirmed]
    done = {c for e in known for c in e.chips}
    liked = {c for e in known if e.intention == "again" for c in e.chips} - {c for e in known if e.intention == "other" for c in e.chips}
    scores = ((student.extra or {}).get("aptitude") or {}).get("scores") or {}
    best = sorted(scores, key=scores.get, reverse=True)[:2] if len(known) < FEW else []
    suits = {i for i, _, color in rows if color in best}
    finished = {h.ref_id for h in student.history if h.status in ("done", "doing")}
    planned = {x.ref_id for x in plan.leaves} if plan else set()

    mine, others = [], []
    since = (today - dt.timedelta(days=NO_DUE_DAYS)).isoformat()
    for n in db.scalars(select(Notice).where(Notice.active).order_by(Notice.position)):
        if (n.due < today.isoformat() if n.due else (n.posted_at or "") < since) or n.ref_id in finished:
            continue
        why, score = [], 0
        if n.ref_id and n.ref_id in planned:
            why.append("계획에 담아 둔 활동이에요")
            score += 10  # 나머지를 다 더한 것보다 크게: 담아 둔 활동의 소식이 늘 맨 앞
        same = [names[t] for t in tracks if t in n.tracks]
        if same:
            why.append(f"{same[0]} 학생에게 맞는 공지예요")
            score += 3
        new = [c for c in n.chips if c in jobs and c not in done]
        if new:
            why.append(f"{jobs[new[0]][0]}에게 필요한데 아직 안 해 본 일이에요: {chips[new[0]]}")
            score += 3
        again = [c for c in n.chips if c in liked]
        if again:
            why.append(f"또 하고 싶다고 남긴 일이에요: {chips[again[0]]}")
            score += 2
        fit = [c for c in n.chips if c in suits]
        if fit:
            why.append(f"진로검사에서 높게 나온 일이에요: {chips[fit[0]]}")
            score += 1
        row = n.to_json() | {"daysLeft": (dt.date.fromisoformat(n.due) - today).days if n.due else None}
        if why:
            mine.append((score, row | {"why": why}))
        else:
            others.append(row)
    late = "9999"
    mine.sort(key=lambda x: (-x[0], x[1]["due"] or late))
    others.sort(key=lambda x: x["due"] or late)
    return [row for _, row in mine], others


def pick_schedule(db: Session, student: Student, today: dt.date) -> list[dict]:
    """학교 일정. 다른 학년의 수강신청과 졸업예정자 일정처럼 나와 상관없는 것은 뺀다."""
    next_grade = min(4, (student.current_term + 2) // 2)  # 수강신청은 다음 학기의 학년으로 한다
    out = []
    until = today + dt.timedelta(days=SCHEDULE_DAYS)
    for s in db.scalars(select(Schedule).where(Schedule.end >= today, Schedule.start <= until).order_by(Schedule.start)):
        why = None
        grade = re.match(r"(\d)학년 수강신청", s.title)
        if grade:
            if int(grade[1]) != next_grade:
                continue
            why = f"다음 학기에 {next_grade}학년이에요"
        elif "졸업" in s.title or "학위수여" in s.title:
            if student.current_term < 7:
                continue
            why = "졸업을 앞두고 있어요"
        elif "휴·복학" in s.title and _on_leave(student):
            why = "휴학 기록이나 계획이 있어요"
        elif "트랙 변경" in s.title and any(r.assume for r in student.roadmaps):
            why = "다른 트랙을 담은 계획이 있어요"
        out.append({"id": s.id, "title": s.title, "from": s.start.isoformat(), "to": s.end.isoformat(),
                    "daysLeft": max(0, (s.start - today).days), "why": [why] if why else []})
    return out
