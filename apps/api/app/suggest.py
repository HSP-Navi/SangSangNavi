"""추천 시간표: 실제 분반으로 겹치지 않는 한 학기를 짠다.

- goal  목적지 위주: 목적지 직업에 필요한 일을 키우는 과목부터
- grad  졸업 위주: 꼭 들어야 하는데 아직 안 들은 과목부터
- free  금요일 공강: goal과 같게 고르되 금요일 수업을 뺀다. 그러면 학점이 많이 비는 학생은 금요일을 허용하고 relaxed로 알린다
"""
from collections import defaultdict
from dataclasses import dataclass, field

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import Course, Job, Section, Student
from .plans import bucket, course_tracks, current_plan, find_rule, load, view

NIGHT = "18:00"
MAX_COURSES = 16  # 점수가 높은 과목 이만큼만 놓고 짠다
MAX_SECTIONS = 6  # 과목마다 시간이 다른 분반을 이만큼까지 본다
MAX_NODES = 20000
MUST = 100.0
REQUIRED = ("전공기초", "전공필수", "필수교양")


@dataclass
class Pick:
    course: Course
    category: str
    bucket: str
    score: float
    why: list[str]
    sections: list[list[Section]] = field(default_factory=list)


def _slots(rows: list[Section]) -> list[tuple[str, str, str]]:
    return sorted((r.day, r.start, r.end) for r in rows if r.day)


def _clash(a: list, b: list) -> bool:
    return any(x[0] == y[0] and x[1] < y[2] and y[1] < x[2] for x in a for y in b)


def _suits(rows: list[Section], night: bool) -> bool:
    """주간 학생에게는 평일 낮, 야간 학생에게는 평일 저녁과 주말 수업만. 시간이 없는 분반은 온라인일 때만."""
    slots = _slots(rows)
    if not slots:
        return any(r.online for r in rows)
    if night:
        return all(day in "토일" or start >= NIGHT for day, start, _ in slots)
    return all(day not in "토일" and start < NIGHT for day, start, _ in slots)


def _candidates(db: Session, student: Student, year: int, semester: int, term: int, mode: str, include: set[str], exclude: set[str]) -> list[Pick]:
    plan = current_plan(student)
    track1, track2 = (plan.track1 or student.track1, plan.track2 or student.track2) if plan else (student.track1, student.track2)
    done = {h.ref_id for h in student.history if h.status in ("done", "doing")}
    done |= {x.ref_id for x in plan.leaves if x.term < term and x.status != "failed"} if plan else set()
    here = {x.ref_id for x in plan.leaves if x.term == term} if plan else set()
    later = {x.ref_id for x in plan.leaves if x.term > term} if plan else set()
    job = db.get(Job, plan.destination) if plan and plan.destination else None
    need = {t.chip_id: (t.weight, t.name) for t in job.tasks} if job else {}
    lived = {c for e in student.experiences if e.confirmed for c in e.chips}
    rule = find_rule(db, student.admission, student.entry_year)
    left = {c["key"]: c["need"] for c in (rule.category_credits if rule else [])}
    for key, value in (student.other_credits or {}).items():
        left[key] = left.get(key, 0) - value
    basics = next((x["need"] for x in ((rule.extra or {}).get("liberalSplit") or [] if rule else []) if x["category"] == "필수교양"), 0)
    for c in load(db, Course, done).values():
        key = bucket(c, track1, track2)
        left[key] = left.get(key, 0) - c.credits
        basics -= c.credits if c.category == "필수교양" else 0
    grade = min(4, (term + 1) // 2)

    groups: dict[str, dict[str, list[Section]]] = defaultdict(lambda: defaultdict(list))
    for s in db.scalars(select(Section).where(Section.year == year, Section.semester == semester).order_by(Section.section, Section.id)):
        groups[s.course_id][s.section].append(s)
    picks = []
    for c in db.scalars(select(Course).where(Course.active, Course.id.in_(groups.keys()))):
        if c.id in done | exclude:
            continue
        key = bucket(c, track1, track2)
        if key == "free" and c.id not in include | here:
            continue  # 다른 트랙 과목은 학생이 담아 둔 것만
        shown = view(c, {"track1": track1, "track2": track2}.get(key))
        if c.id not in include | here:
            if shown["grade"] > grade or any(p not in done for p in c.prereq or []):
                continue
            if c.category == "필수교양" and min(basics, left.get("liberal", 0)) <= 0:
                continue  # 교양필수를 이미 채웠으면 입학 뒤에 새로 생긴 과목까지 권하지 않는다
        score, why = 0.0, []
        if c.id in include:
            score, why = MUST, ["꼭 넣기로 한 과목이에요"]
        elif c.id in here:
            score, why = 40.0, ["이 학기에 담아 둔 과목이에요"]
        fit = sorted(((need[x.chip_id][0] * x.weight * (1 if x.chip_id in lived else 1.6), x.chip_id) for x in c.chips if x.chip_id in need), reverse=True)
        value = sum(v for v, _ in fit) * (30 if mode != "grad" else 6)
        if fit and value >= 1:
            why.append(f"{job.name}에게 필요한 일을 해 봐요: {need[fit[0][1]][1]}")
        must = shown["category"] in REQUIRED and key != "free"
        if must:
            value += 14 if mode == "grad" else 5
            why.append(f"꼭 들어야 하는 {shown['category']}" + ("이에요" if shown["category"].endswith("교양") else "예요"))
        if left.get(key, 0) > 0:
            value += (8 if mode == "grad" else 2) * min(1, left[key] / 20)
            if mode == "grad" and not must:
                why.append({"track1": "1트랙 전공", "track2": "2트랙 전공", "liberal": "교양"}.get(key, "자유선택") + f"이 {left[key]:g}학점 남았어요")
        elif not must:
            value *= 0.4
        if shown["grade"] < grade:
            value += 1
        if c.id in later:
            value -= 3
        if not why:
            why.append(f"{grade}학년에 들을 수 있는 {'교양' if key == 'liberal' else '전공'}이에요")
        if value + score > 0:
            picks.append(Pick(c, shown["category"], key, score + value, why, list(groups[c.id].values())))
    order = {i: n for n, i in enumerate(sorted(p.course.id for p in picks))}
    picks.sort(key=lambda p: (-p.score, order[p.course.id]))
    return picks


def _solve(picks: list[Pick], target: float, night: bool, no_friday: bool, liberals: int = 2) -> tuple[list[tuple[Pick, list[Section]]], float]:
    """점수 합이 가장 큰 조합을 찾는다. 찾는 횟수에 상한이 있어 항상 금방 끝난다."""
    options = []
    for p in picks:
        seen, kept = set(), []
        for rows in p.sections:
            slots = _slots(rows)
            if not _suits(rows, night) or (no_friday and any(s[0] == "금" for s in slots)) or tuple(slots) in seen:
                continue
            seen.add(tuple(slots))
            kept.append((rows, slots))
        if kept:
            options.append((p, kept[:MAX_SECTIONS]))
        if len(options) == MAX_COURSES:
            break
    best: tuple[float, list, float] = (0.0, [], 0.0)
    rest = [0.0] * (len(options) + 1)
    for i in range(len(options) - 1, -1, -1):
        rest[i] = rest[i + 1] + options[i][0].score
    nodes = 0

    def go(i: int, score: float, credits: float, liberal: int, chosen: list) -> None:
        nonlocal best, nodes
        nodes += 1
        if score > best[0]:
            best = score, list(chosen), credits
        if i == len(options) or nodes > MAX_NODES or score + rest[i] <= best[0]:
            return
        p, kept = options[i]
        extra = p.bucket == "liberal" and p.category != "필수교양" and p.score < MUST
        if credits + p.course.credits <= target and not (extra and liberal >= liberals):  # 고르는 교양은 한 학기에 두 개까지
            for rows, slots in kept:
                if all(not _clash(slots, s) for _, _, s in chosen):
                    go(i + 1, score + p.score, credits + p.course.credits, liberal + extra, [*chosen, (p, rows, slots)])
        go(i + 1, score, credits, liberal, chosen)

    go(0, 0.0, 0.0, 0, [])
    return [(p, rows) for p, rows, _ in best[1]], best[2]


def suggest(db: Session, student: Student, year: int, semester: int, term: int, mode: str, target: int, include: set[str], exclude: set[str]) -> dict:
    picks = _candidates(db, student, year, semester, term, mode, include, exclude)
    night = student.day_night == "야간"
    chosen, credits = _solve(picks, target, night, no_friday=mode == "free")
    if credits < min(12, target):  # 아직 들을 전공이 적은 학생은 교양을 더 넣는다
        chosen, credits = _solve(picks, target, night, no_friday=mode == "free", liberals=5)
    relaxed = False
    if mode == "free" and credits < min(12, target):
        again, more = _solve(picks, target, night, no_friday=False, liberals=5)
        if more >= credits + 3:
            chosen, credits, relaxed = again, more, True
    items = []
    for p, rows in chosen:
        first = rows[0]
        items.append({
            "refId": p.course.id, "name": p.course.name, "credits": p.course.credits, "category": p.category, "countsAs": p.bucket,
            "section": first.section, "professor": first.professor, "online": first.online, "sample": first.sample,
            "slots": [{"day": r.day, "start": r.start, "end": r.end, "room": r.room} for r in rows if r.day], "why": p.why[:2]})
    taken = {i["refId"] for i in items}
    names = {p.course.id: p.course.name for p in picks}
    missing = include - taken
    names |= {i: c.name for i, c in load(db, Course, missing).items()}
    return {"year": year, "semester": semester, "term": term, "mode": mode, "credits": credits, "relaxed": relaxed,
            "sample": any(i["sample"] for i in items),  # 아직 시간표가 안 나온 학기라 작년 같은 학기로 짐작했는지
            "freeDays": [d for d in "월화수목금" if all(s["day"] != d for i in items for s in i["slots"])],
            "items": items, "left": [{"refId": i, "name": names.get(i, i)} for i in sorted(missing)]}  # 꼭 넣고 싶지만 못 넣은 과목
