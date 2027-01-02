"""학생 JSON을 표에 저장한다."""
import hashlib
import hmac
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings
from .models import Chip, Experience, History, Leaf, Roadmap, Student


def _sync(current: list, incoming: list[dict], model: type, base: dict[str, Any]) -> list:
    """id가 같은 줄은 고치고, 새 줄은 만들고, 빠진 줄은 지운다."""
    by_id = {row.id: row for row in current}
    rows = []
    for position, data in enumerate(incoming):
        cols = model.columns_from(data, skip={"leaves"}) | {"position": position}
        row = by_id.get(data["id"])
        if row is None:
            row = model(**base, **cols)
        else:
            for col, value in cols.items():
                if getattr(row, col) != value:
                    setattr(row, col, value)
        if model is Roadmap:
            row.leaves = _sync(list(row.leaves), data["leaves"], Leaf, base | {"roadmap_id": data["id"]})
        rows.append(row)
    return rows


def apply_student(student: Student, data: dict[str, Any]) -> Student:
    profile = data["profile"]
    skip = {"profile", "history", "experiences", "roadmaps"}
    for col, value in Student.columns_from(data, skip=skip).items():
        setattr(student, col, value)
    for key, col in Student.PROFILE.items():
        setattr(student, col, profile.get(key))
    student.profile_extra = {k: v for k, v in profile.items() if k not in Student.PROFILE}
    base = {"student_id": student.id}
    student.history = _sync(list(student.history), data["history"], History, base)
    student.experiences = _sync(list(student.experiences), data["experiences"], Experience, base)
    student.roadmaps = _sync(list(student.roadmaps), data["roadmaps"], Roadmap, base)
    return student


def create_student(db: Session, data: dict[str, Any], **attrs: Any) -> Student:
    student = apply_student(Student(id=data["id"]), data)
    for key, value in attrs.items():
        setattr(student, key, value)
    db.add(student)
    return student


# ---------------------------------------------------------------- 나비

COLORS = ("green", "blue", "purple", "rose", "orange", "yellow")  # 만드는, 파고드는, 표현하는, 함께하는, 이끄는, 정리하는 일


def wing(db: Session, student: Student) -> list[dict]:
    """나비 날개의 조각. 직접 한 일 하나가 조각 하나이고, 수업은 앞날개(front), 활동은 뒷날개(back)에 들어간다."""
    color = dict(db.execute(select(Chip.id, Chip.color)).all())
    known = [e for e in student.experiences if e.confirmed and e.term <= student.current_term]
    return [{"color": color[c], "side": "front" if e.kind == "교과" else "back"} for e in known for c in e.chips if c in color]


def top_colors(pieces: list[dict]) -> list[str]:
    """나비 색을 정하는, 가장 많은 두 가지 일."""
    count = {c: sum(p["color"] == c for p in pieces) for c in COLORS}
    return sorted((c for c in COLORS if count[c]), key=lambda c: -count[c])[:2]


# ---------------------------------------------------------------- 별명

FIRST = "맑은 고운 푸른 하얀 포근한 반짝이는 느긋한 씩씩한 조용한 다정한 부지런한 궁금한 산뜻한 든든한 상냥한 반가운".split()
SECOND = "나비 구름 새벽 연필 책갈피 종이배 솔방울 별빛 바람 나침반 지도 물감 우산 풀잎 조약돌 등대".split()


def nickname(student: Student) -> str:
    """수업방, 게시판, 친구에게 보이는 이름. 안 정했으면 학생마다 늘 같은 별명을 지어 준다(실명은 쓰지 않는다)."""
    chosen = (student.extra or {}).get("nickname")
    if chosen:
        return chosen
    seed = hmac.new(settings.secret_key.encode(), f"nickname:{student.id}".encode(), hashlib.sha256).digest()
    return f"{FIRST[seed[0] % len(FIRST)]} {SECOND[seed[1] % len(SECOND)]}"
