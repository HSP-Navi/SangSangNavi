"""계획 계산: 학점, 비교과 점수, 목적지에 필요한 일. 여러 계획을 견주거나 시간표를 고를 때 쓴다."""
import datetime as dt
from collections import defaultdict

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from .models import Course, Job, Program, Roadmap, RuleSet, Student, Track

LIVE = ("planned", "doing", "done")


def school_term(day: dt.date) -> tuple[int, int]:
    """달력 날짜가 속한 학기. 3~8월은 1학기, 9월~다음 해 2월은 2학기로 본다."""
    if day.month < 3:
        return day.year - 1, 2
    return day.year, 1 if day.month < 9 else 2


def current_plan(student: Student) -> Roadmap | None:
    active = (student.settings or {}).get("activeRoadmap")
    active = active.get(student.id) if isinstance(active, dict) else active
    plans = student.roadmaps
    return (next((r for r in plans if r.id == active), None) or next((r for r in plans if r.starred), None)
            or next(iter(plans), None))


def my_courses(student: Student) -> list[str]:
    """이번 학기에 듣는 과목: 기록의 '듣는 중'과 대표 계획의 지금 학기."""
    plan = current_plan(student)
    now = [h.ref_id for h in student.history if h.kind == "교과" and h.status == "doing"]
    now += [x.ref_id for x in (plan.leaves if plan else []) if x.kind == "교과" and x.term == student.current_term and x.status in ("planned", "doing")]
    return list(dict.fromkeys(now))


def find_rule(db: Session, admission: str, entry_year: int) -> RuleSet | None:
    return db.scalar(
        select(RuleSet)
        .where(RuleSet.admission == admission, RuleSet.entry_from <= entry_year,
               or_(RuleSet.entry_to.is_(None), RuleSet.entry_to >= entry_year))
        .order_by(RuleSet.entry_from.desc()).limit(1))


def course_tracks(c: Course) -> list[str]:
    return (c.extra or {}).get("tracks") or [t for t in (c.track_id, c.shared_track_id) if t]


def view(c: Course, track: str | None) -> dict:
    """한 과목이 트랙마다 구분과 학년이 다를 수 있다. 그 트랙에서의 값을 준다."""
    return {"category": c.category, "grade": c.grade} | ((c.extra or {}).get("byTrack", {}).get(track, {}) if track else {})


def bucket(c: Course, track1: str | None, track2: str | None, count_as: str | None = None) -> str:
    """이 과목의 학점이 어디로 들어가는지: track1, track2, liberal(교양), free(자유선택)."""
    if count_as in ("track1", "track2"):
        return count_as
    mine = course_tracks(c)
    if track1 and track1 in mine:
        return "track1"
    if track2 and track2 in mine:
        return "track2"
    return "liberal" if c.category.endswith("교양") else "free"


def own_bucket(c: dict, track1: str | None, track2: str | None, names: dict[str, str], count_as: str | None = None) -> str:
    """직접 적었거나 성적표에서 읽은, 목록에 없는 과목의 학점이 들어가는 곳."""
    if count_as in ("track1", "track2"):
        return count_as
    kind = c.get("category") or ""
    if kind.startswith("전공"):
        return "track2" if track2 and c.get("tr") in (track2, names.get(track2)) else "track1" if track1 else "free"
    return "liberal" if "교양" in kind else "free"


def load(db: Session, model, ids) -> dict:
    return {x.id: x for x in db.scalars(select(model).where(model.id.in_(set(ids))))}


def compare(db: Session, student: Student) -> list[dict]:
    """계획마다 졸업 학점, 비교과 점수, 목적지에 필요한 일을 계산한다."""
    active, rule = current_plan(student), find_rule(db, student.admission, student.entry_year)
    refs = [x.ref_id for x in [*student.history, *(x for r in student.roadmaps for x in r.leaves)]]
    courses, programs = load(db, Course, refs), load(db, Program, refs)
    jobs = load(db, Job, [r.destination for r in student.roadmaps if r.destination])
    lived = {c for e in student.experiences if e.confirmed for c in e.chips}
    base = {x.ref_id for x in active.leaves} if active else set()
    taken = {h.ref_id for h in student.history if h.kind == "교과" and h.status in ("doing", "done")}
    own = {f"custom-{c['name']}": c for c in (student.extra or {}).get("ownCourses") or [] if c.get("credits")}
    names = {t.id: t.name for t in db.scalars(select(Track))} if own else {}
    out = []
    for r in student.roadmaps:
        track1, track2 = r.track1 or student.track1, r.track2 or student.track2
        credits = defaultdict(float, {k: v for k, v in (student.other_credits or {}).items()})
        by_term, seen = defaultdict(float), set()
        leaves = [x for x in r.leaves if x.status in LIVE]
        for x in [*(h for h in student.history if h.status in ("doing", "done")), *leaves]:
            c = courses.get(x.ref_id)
            if c is None and x.ref_id in own and x.ref_id not in seen:
                seen.add(x.ref_id)
                credits[own_bucket(own[x.ref_id], track1, track2, names, x.count_as)] += own[x.ref_id]["credits"]
                by_term[x.term] += own[x.ref_id]["credits"]
            if c is None or c.id in seen:
                continue
            seen.add(c.id)
            credits[bucket(c, track1, track2, x.count_as)] += c.credits
            by_term[x.term] += c.credits
        doing = {h.ref_id for h in student.history if h.kind == "비교과" and h.status == "doing"}  # 끝나면 점수가 된다
        future = ({x.ref_id for x in leaves} | doing) - taken
        points = student.points + sum(programs[i].points for i in future if i in programs)
        planned = {c.chip_id for i in future for c in (courses.get(i) or programs.get(i) or Course(chips=[])).chips}
        job = jobs.get(r.destination)
        tasks = [{"chip": t.chip_id, "name": t.name, "w": t.weight,
                  "state": "done" if t.chip_id in lived else "planned" if t.chip_id in planned else "missing"} for t in (job.tasks if job else [])]
        mine = {x.ref_id for x in r.leaves}
        need = {c["key"]: c for c in (rule.category_credits if rule else [])}
        total = sum(credits.values())
        out.append({
            "id": r.id, "name": r.name, "destination": r.destination, "track1": track1, "track2": track2,
            "active": r is active, "starred": r.starred,
            "credits": {"total": {"have": total, "need": rule.total_credits if rule else None},
                        **{k: {"label": n["label"], "have": credits.get(k, 0), "need": n["need"]} for k, n in need.items()}},
            "points": {"have": points, "need": rule.points_need if rule else None},
            "terms": [{"term": t, "credits": v} for t, v in sorted(by_term.items())],
            "tasks": tasks,
            "ready": round(sum(t["w"] for t in tasks if t["state"] == "done"), 2),
            "readyWithPlan": round(sum(t["w"] for t in tasks if t["state"] != "missing"), 2),
            "sameAsActive": len(mine & base), "onlyHere": [i for i in dict.fromkeys(x.ref_id for x in r.leaves) if i not in base] if r is not active else [],
        })
    return out
