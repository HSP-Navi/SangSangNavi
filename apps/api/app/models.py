"""DB 테이블.

화면(React)이 쓰는 JSON 모양과 표를 `JsonRow`가 서로 바꾼다.
- FIELDS: JSON 키 -> 열 이름
- OPTIONAL: 값이 없으면 JSON에서 키를 빼는 필드
- 모르는 키는 extra 열에 그대로 보관해서, 화면에 필드가 늘어도 데이터를 잃지 않는다.
"""
import datetime as dt
from typing import Any, ClassVar

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


class JsonRow:
    FIELDS: ClassVar[dict[str, str]] = {}
    OPTIONAL: ClassVar[set[str]] = set()

    @classmethod
    def columns_from(cls, data: dict[str, Any], skip: set[str] = frozenset()) -> dict[str, Any]:
        cols = {col: data[key] if key in data else cls._default(col) for key, col in cls.FIELDS.items()}
        cols["extra"] = {k: v for k, v in data.items() if k not in cls.FIELDS and k not in skip}
        return cols

    @classmethod
    def _default(cls, col: str) -> Any:
        """보내지 않은 칸에 넣을 값. 표에 정해 둔 기본값이 있으면 그 값이고, 없으면 빈칸이다."""
        default = cls.__table__.c[col].default
        if default is None:
            return None
        return default.arg(None) if default.is_callable else default.arg

    def to_json(self) -> dict[str, Any]:
        out = {}
        for key, col in self.FIELDS.items():
            value = getattr(self, col)
            if value is None and key in self.OPTIONAL:
                continue
            out[key] = value
        return out | (self.extra or {})


# ---------------------------------------------------------------- 기준 데이터


class Chip(JsonRow, Base):
    __tablename__ = "chips"
    FIELDS = {"id": "id", "name": "name", "color": "color", "desc": "desc"}
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    name: Mapped[str] = mapped_column(String(80))
    color: Mapped[str] = mapped_column(String(20))
    desc: Mapped[str | None] = mapped_column(Text)
    extra: Mapped[dict] = mapped_column(JSON, default=dict)


class Track(JsonRow, Base):
    __tablename__ = "tracks"
    FIELDS = {
        "id": "id", "name": "name", "college": "college", "goal": "goal", "careers": "careers",
        "modules": "modules", "certification": "certification", "selectionLimit": "selection_limit",
    }
    OPTIONAL = {"selectionLimit"}
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    name: Mapped[str] = mapped_column(String(80))
    college: Mapped[str] = mapped_column(String(80))
    goal: Mapped[str | None] = mapped_column(Text)
    careers: Mapped[list] = mapped_column(JSON, default=list)
    modules: Mapped[list] = mapped_column(JSON, default=list)
    certification: Mapped[list] = mapped_column(JSON, default=list)
    selection_limit: Mapped[str | None] = mapped_column(Text)
    extra: Mapped[dict] = mapped_column(JSON, default=dict)


class CourseChip(Base):
    __tablename__ = "course_chips"
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id", ondelete="CASCADE"), primary_key=True)
    chip_id: Mapped[str] = mapped_column(ForeignKey("chips.id"), primary_key=True, index=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    weight: Mapped[float] = mapped_column(Float)


class ProgramChip(Base):
    __tablename__ = "program_chips"
    program_id: Mapped[str] = mapped_column(ForeignKey("programs.id", ondelete="CASCADE"), primary_key=True)
    chip_id: Mapped[str] = mapped_column(ForeignKey("chips.id"), primary_key=True, index=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    weight: Mapped[float] = mapped_column(Float)


class JobTask(Base):
    __tablename__ = "job_tasks"
    job_id: Mapped[str] = mapped_column(ForeignKey("jobs.id", ondelete="CASCADE"), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, primary_key=True)
    chip_id: Mapped[str] = mapped_column(ForeignKey("chips.id"), index=True)
    name: Mapped[str] = mapped_column(String(120))
    weight: Mapped[float] = mapped_column(Float)


class Course(JsonRow, Base):
    __tablename__ = "courses"
    FIELDS = {
        "id": "id", "name": "name", "credits": "credits", "category": "category", "track": "track_id",
        "sharedTrack": "shared_track_id", "module": "module", "grade": "grade", "terms": "terms",
        "required": "required", "prereq": "prereq", "confirmed": "confirmed", "desc": "desc",
    }
    OPTIONAL = {"sharedTrack", "module", "required", "prereq", "desc"}
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    name: Mapped[str] = mapped_column(String(120))
    credits: Mapped[float] = mapped_column(Float)
    category: Mapped[str] = mapped_column(String(20))
    track_id: Mapped[str | None] = mapped_column(ForeignKey("tracks.id"), index=True)
    shared_track_id: Mapped[str | None] = mapped_column(ForeignKey("tracks.id"))
    module: Mapped[str | None] = mapped_column(String(120))
    grade: Mapped[int] = mapped_column(Integer)
    terms: Mapped[list] = mapped_column(JSON, default=list)
    required: Mapped[bool | None] = mapped_column(Boolean)
    prereq: Mapped[list | None] = mapped_column(JSON(none_as_null=True))
    confirmed: Mapped[bool] = mapped_column(Boolean, default=True)
    desc: Mapped[str | None] = mapped_column(Text)
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    extra: Mapped[dict] = mapped_column(JSON, default=dict)
    chips: Mapped[list[CourseChip]] = relationship(
        order_by=CourseChip.position, cascade="all, delete-orphan", lazy="selectin")

    def to_json(self) -> dict[str, Any]:
        out = super().to_json() | {"chips": [{"chip": c.chip_id, "w": c.weight} for c in self.chips]}
        out.setdefault("tracks", [t for t in (self.track_id, self.shared_track_id) if t])
        return out


class Offering(Base):
    """특정 연도·학기에 실제로 열린 과목. 올린 적 없는 학기는 courses.terms로 예상한다."""
    __tablename__ = "offerings"
    year: Mapped[int] = mapped_column(Integer, primary_key=True)
    semester: Mapped[int] = mapped_column(Integer, primary_key=True)
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id", ondelete="CASCADE"), primary_key=True)
    confirmed: Mapped[bool] = mapped_column(Boolean, default=True)
    note: Mapped[str | None] = mapped_column(Text)


class Section(Base):
    """시간표의 분반. 한 분반이 일주일에 두 번 모이면 두 줄이 된다.

    요일이 없는 줄은 전부 온라인이거나 아직 시간이 안 정해진 분반이다. online은 온라인으로 듣는 시간(주당)."""
    __tablename__ = "sections"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    year: Mapped[int] = mapped_column(Integer)
    semester: Mapped[int] = mapped_column(Integer)
    course_id: Mapped[str] = mapped_column(ForeignKey("courses.id", ondelete="CASCADE"))
    section: Mapped[str] = mapped_column(String(10))
    day: Mapped[str | None] = mapped_column(String(2))
    start: Mapped[str | None] = mapped_column(String(5))  # '09:00'
    end: Mapped[str | None] = mapped_column(String(5))
    online: Mapped[float | None] = mapped_column(Float)
    professor: Mapped[str | None] = mapped_column(String(60))
    room: Mapped[str | None] = mapped_column(String(60))
    sample: Mapped[bool] = mapped_column(Boolean, default=False)  # 요일과 시간이 예시인 줄
    __table_args__ = (Index("ix_sections_term", "year", "semester", "course_id"),)

    def to_json(self) -> dict[str, Any]:
        out = {"courseId": self.course_id, "section": self.section}
        return out | {k: v for k in ("day", "start", "end", "online", "professor", "room", "sample") if (v := getattr(self, k))}


class Notice(JsonRow, Base):
    """알리미에 쓰는 학교 공지와 비교과 신청 마감."""
    __tablename__ = "notices"
    FIELDS = {
        "id": "id", "title": "title", "kind": "kind", "due": "due", "chips": "chips", "tracks": "tracks",
        "postedAt": "posted_at", "url": "url", "board": "board", "refId": "ref_id",
    }
    OPTIONAL = {"refId"}
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    title: Mapped[str] = mapped_column(String(200))
    kind: Mapped[str] = mapped_column(String(20), index=True)
    due: Mapped[str | None] = mapped_column(String(10))  # '2027-01-20'
    chips: Mapped[list] = mapped_column(JSON, default=list)
    tracks: Mapped[list] = mapped_column(JSON, default=list)
    posted_at: Mapped[str | None] = mapped_column(String(10))
    url: Mapped[str | None] = mapped_column(String(500))
    board: Mapped[str | None] = mapped_column(String(60))
    ref_id: Mapped[str | None] = mapped_column(String(120))  # 비교과 신청이면 그 비교과의 id
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    extra: Mapped[dict] = mapped_column(JSON, default=dict)


class Program(JsonRow, Base):
    __tablename__ = "programs"
    FIELDS = {
        "id": "id", "name": "name", "kind": "kind", "points": "points", "scale": "scale", "terms": "terms",
        "target": "target", "confirmed": "confirmed", "host": "host",
    }
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    name: Mapped[str] = mapped_column(String(120))
    kind: Mapped[str] = mapped_column(String(20), default="비교과")
    points: Mapped[int] = mapped_column(Integer)
    scale: Mapped[float] = mapped_column(Float)
    terms: Mapped[list] = mapped_column(JSON, default=list)
    target: Mapped[str | None] = mapped_column(String(120))
    confirmed: Mapped[bool] = mapped_column(Boolean, default=True)
    host: Mapped[str | None] = mapped_column(String(120))
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    extra: Mapped[dict] = mapped_column(JSON, default=dict)
    chips: Mapped[list[ProgramChip]] = relationship(
        order_by=ProgramChip.position, cascade="all, delete-orphan", lazy="selectin")

    def to_json(self) -> dict[str, Any]:
        return super().to_json() | {"chips": [{"chip": c.chip_id, "w": c.weight} for c in self.chips]}


class Job(JsonRow, Base):
    __tablename__ = "jobs"
    FIELDS = {
        "id": "id", "field": "field", "name": "name", "summary": "summary", "prep": "prep",
        "tracks": "tracks", "source": "source",
    }
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    field: Mapped[str] = mapped_column(String(20), index=True)
    name: Mapped[str] = mapped_column(String(120))
    summary: Mapped[str | None] = mapped_column(Text)
    prep: Mapped[str | None] = mapped_column(Text)
    tracks: Mapped[list] = mapped_column(JSON, default=list)
    source: Mapped[str | None] = mapped_column(String(200))
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    extra: Mapped[dict] = mapped_column(JSON, default=dict)
    tasks: Mapped[list[JobTask]] = relationship(
        order_by=JobTask.position, cascade="all, delete-orphan", lazy="selectin")

    def to_json(self) -> dict[str, Any]:
        tasks = [{"name": t.name, "chip": t.chip_id, "w": t.weight} for t in self.tasks]
        return super().to_json() | {"tasks": tasks}


class RuleSet(JsonRow, Base):
    __tablename__ = "rule_sets"
    FIELDS = {
        "id": "id", "name": "name", "totalCredits": "total_credits", "categoryCredits": "category_credits",
        "pointsNeed": "points_need", "termCap": "term_cap", "note": "note", "source": "source",
        "admission": "admission", "entryFrom": "entry_from", "entryTo": "entry_to",
    }
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    name: Mapped[str] = mapped_column(String(120))
    total_credits: Mapped[int] = mapped_column(Integer)
    category_credits: Mapped[list] = mapped_column(JSON)
    points_need: Mapped[int] = mapped_column(Integer)
    term_cap: Mapped[int] = mapped_column(Integer)
    note: Mapped[str | None] = mapped_column(Text)
    source: Mapped[str | None] = mapped_column(Text)
    admission: Mapped[str] = mapped_column(String(20))
    entry_from: Mapped[int] = mapped_column(Integer, default=2016)
    entry_to: Mapped[int | None] = mapped_column(Integer)
    extra: Mapped[dict] = mapped_column(JSON, default=dict)


class ReferenceBlob(Base):
    """표로 나눌 필요가 없는 고정 목록(거리 직업, 전공 지도, 검사 문항 등)을 통째로 둔다."""
    __tablename__ = "reference_blobs"
    key: Mapped[str] = mapped_column(String(60), primary_key=True)
    value: Mapped[Any] = mapped_column(JSON)


# ---------------------------------------------------------------- 학생


class History(JsonRow, Base):
    __tablename__ = "histories"
    FIELDS = {
        "id": "id", "kind": "kind", "refId": "ref_id", "term": "term", "status": "status", "grade": "grade",
        "points": "points", "countAs": "count_as", "customName": "custom_name",
    }
    OPTIONAL = {"grade", "points", "countAs", "customName"}
    student_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), primary_key=True)
    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    kind: Mapped[str] = mapped_column(String(20))
    ref_id: Mapped[str] = mapped_column(String(120), index=True)  # mini-, prior-, custom- 이 있어 외래 키로 묶지 않는다
    term: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(20))
    grade: Mapped[str | None] = mapped_column(String(40))
    points: Mapped[float | None] = mapped_column(Float)
    count_as: Mapped[str | None] = mapped_column(String(20))
    custom_name: Mapped[str | None] = mapped_column(String(200))
    extra: Mapped[dict] = mapped_column(JSON, default=dict)


class Experience(JsonRow, Base):
    __tablename__ = "experiences"
    FIELDS = {
        "id": "id", "refId": "ref_id", "kind": "kind", "title": "title", "term": "term", "chips": "chips",
        "intention": "intention", "confirmed": "confirmed", "scale": "scale", "required": "required",
        "role": "role", "result": "result", "memo": "memo", "cat": "cat",
    }
    OPTIONAL = {"required", "role", "result", "memo", "cat"}
    student_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), primary_key=True)
    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    ref_id: Mapped[str] = mapped_column(String(120))
    kind: Mapped[str] = mapped_column(String(20))
    title: Mapped[str] = mapped_column(String(200))
    term: Mapped[int] = mapped_column(Integer)
    chips: Mapped[list] = mapped_column(JSON, default=list)
    intention: Mapped[str] = mapped_column(String(20))
    confirmed: Mapped[bool] = mapped_column(Boolean)
    scale: Mapped[float] = mapped_column(Float)
    required: Mapped[bool | None] = mapped_column(Boolean)
    role: Mapped[str | None] = mapped_column(Text)
    result: Mapped[str | None] = mapped_column(Text)
    memo: Mapped[str | None] = mapped_column(Text)
    cat: Mapped[str | None] = mapped_column(String(20))
    extra: Mapped[dict] = mapped_column(JSON, default=dict)


class Leaf(JsonRow, Base):
    __tablename__ = "leaves"
    __table_args__ = (
        ForeignKeyConstraint(["student_id", "roadmap_id"], ["roadmaps.student_id", "roadmaps.id"], ondelete="CASCADE"),
    )
    FIELDS = {
        "id": "id", "kind": "kind", "refId": "ref_id", "term": "term", "status": "status", "countAs": "count_as",
    }
    OPTIONAL = {"countAs"}
    student_id: Mapped[str] = mapped_column(String(60), primary_key=True)
    roadmap_id: Mapped[str] = mapped_column(String(80), primary_key=True)
    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    kind: Mapped[str] = mapped_column(String(20))
    ref_id: Mapped[str] = mapped_column(String(120), index=True)
    term: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(20))
    count_as: Mapped[str | None] = mapped_column(String(20))
    extra: Mapped[dict] = mapped_column(JSON, default=dict)


class Roadmap(JsonRow, Base):
    __tablename__ = "roadmaps"
    FIELDS = {
        "id": "id", "name": "name", "destination": "destination", "track1": "track1", "track2": "track2",
        "starred": "starred", "future": "future", "assume": "assume", "branch": "branch",
    }
    OPTIONAL = {"assume", "branch"}
    student_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), primary_key=True)
    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    name: Mapped[str] = mapped_column(String(120))
    destination: Mapped[str | None] = mapped_column(String(120), index=True)
    track1: Mapped[str | None] = mapped_column(String(40))
    track2: Mapped[str | None] = mapped_column(String(40))
    starred: Mapped[bool] = mapped_column(Boolean, default=False)
    future: Mapped[dict] = mapped_column(JSON, default=dict)
    assume: Mapped[dict | None] = mapped_column(JSON(none_as_null=True))
    branch: Mapped[dict | None] = mapped_column(JSON(none_as_null=True))
    extra: Mapped[dict] = mapped_column(JSON, default=dict)
    leaves: Mapped[list[Leaf]] = relationship(
        order_by=Leaf.position, cascade="all, delete-orphan", lazy="selectin")

    def to_json(self) -> dict[str, Any]:
        return super().to_json() | {"leaves": [leaf.to_json() for leaf in self.leaves]}


class Student(JsonRow, Base):
    __tablename__ = "students"
    FIELDS = {"id": "id", "persona": "persona", "tagline": "tagline", "points": "points", "shareScope": "share_scope"}
    OPTIONAL = {"persona", "tagline"}
    PROFILE: ClassVar[dict[str, str]] = {
        "name": "name", "entryYear": "entry_year", "admission": "admission", "unit": "unit", "college": "college",
        "dayNight": "day_night", "track1": "track1", "track2": "track2", "currentTerm": "current_term",
        "otherCredits": "other_credits", "otherCreditsLabel": "other_credits_label",
    }
    PROFILE_OPTIONAL: ClassVar[set[str]] = {"otherCredits", "otherCreditsLabel"}

    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    persona: Mapped[str | None] = mapped_column(String(40))
    tagline: Mapped[str | None] = mapped_column(String(200))
    points: Mapped[float] = mapped_column(Float, default=0)
    share_scope: Mapped[str] = mapped_column(String(20), default="비공개")
    name: Mapped[str] = mapped_column(String(40))
    entry_year: Mapped[int] = mapped_column(Integer, index=True)
    admission: Mapped[str] = mapped_column(String(20))
    unit: Mapped[str] = mapped_column(String(40))
    college: Mapped[str] = mapped_column(String(80))
    day_night: Mapped[str] = mapped_column(String(10))
    track1: Mapped[str | None] = mapped_column(String(40))
    track2: Mapped[str | None] = mapped_column(String(40))
    current_term: Mapped[int] = mapped_column(Integer)
    other_credits: Mapped[dict | None] = mapped_column(JSON(none_as_null=True))
    other_credits_label: Mapped[str | None] = mapped_column(String(120))
    profile_extra: Mapped[dict] = mapped_column(JSON, default=dict)
    extra: Mapped[dict] = mapped_column(JSON, default=dict)  # nickname, aptitude, portfolio, prefs, termChecks 등
    friend_code: Mapped[str | None] = mapped_column(String(9), unique=True)  # 'NABI-1206'. 처음 필요할 때 만든다
    settings: Mapped[dict] = mapped_column(JSON, default=dict)  # activeRoadmap, dark, patterns, themeLock
    is_example: Mapped[bool] = mapped_column(Boolean, default=False)
    demo_of: Mapped[str | None] = mapped_column(String(60), index=True)  # 둘러보는 사람마다 따로 만든 예시 학생이면 본뜬 학생의 id
    version: Mapped[int] = mapped_column(Integer, default=1)
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    history: Mapped[list[History]] = relationship(
        order_by=History.position, cascade="all, delete-orphan", lazy="selectin")
    experiences: Mapped[list[Experience]] = relationship(
        order_by=Experience.position, cascade="all, delete-orphan", lazy="selectin")
    roadmaps: Mapped[list[Roadmap]] = relationship(
        order_by=Roadmap.position, cascade="all, delete-orphan", lazy="selectin")

    def to_json(self) -> dict[str, Any]:
        profile = {
            key: getattr(self, col) for key, col in self.PROFILE.items()
            if not (key in self.PROFILE_OPTIONAL and getattr(self, col) is None)
        } | (self.profile_extra or {})
        return super().to_json() | {
            "profile": profile,
            "history": [h.to_json() for h in self.history],
            "experiences": [e.to_json() for e in self.experiences],
            "roadmaps": [r.to_json() for r in self.roadmaps],
        }


# ---------------------------------------------------------------- 공유·운영


class Road(Base):
    """갤러리에 보이는 계획. 선배(예시) 계획과 재학생이 공개한 계획을 함께 둔다."""
    __tablename__ = "roads"
    id: Mapped[str] = mapped_column(String(160), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    owner_id: Mapped[str | None] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    scope_college: Mapped[str | None] = mapped_column(String(80))  # 값이 있으면 같은 계열 학생에게만 보인다
    track1: Mapped[str | None] = mapped_column(String(40), index=True)
    track2: Mapped[str | None] = mapped_column(String(40))
    destination: Mapped[str | None] = mapped_column(String(120))
    imports: Mapped[int] = mapped_column(Integer, default=0)
    badge: Mapped[str | None] = mapped_column(String(40))
    center: Mapped[bool] = mapped_column(Boolean, default=False)  # 센터가 엑셀로 올린 추천 계획
    data: Mapped[dict] = mapped_column(JSON)
    posted_at: Mapped[dt.date | None] = mapped_column(Date)


class Mentor(Base):
    __tablename__ = "mentors"
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    off: Mapped[bool] = mapped_column(Boolean, default=False)
    views: Mapped[int] = mapped_column(Integer, default=0)
    data: Mapped[dict] = mapped_column(JSON)


class MentorRequest(Base):
    __tablename__ = "mentor_requests"
    student_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), primary_key=True)
    mentor_id: Mapped[str] = mapped_column(ForeignKey("mentors.id", ondelete="CASCADE"), primary_key=True)
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Comment(Base):
    __tablename__ = "comments"
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    post_id: Mapped[str] = mapped_column(ForeignKey("posts.id", ondelete="CASCADE"), index=True)
    owner_id: Mapped[str | None] = mapped_column(ForeignKey("students.id", ondelete="SET NULL"))
    author: Mapped[str] = mapped_column(String(40))
    body: Mapped[str] = mapped_column(Text)
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True))


class Post(Base):
    __tablename__ = "posts"
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    owner_id: Mapped[str | None] = mapped_column(ForeignKey("students.id", ondelete="SET NULL"))
    board: Mapped[str] = mapped_column(String(10), default="track", index=True)  # new 신입생, move 편입생, track 내 트랙, color 같은 나비 색, class 내 수업
    track1: Mapped[str | None] = mapped_column(String(40), index=True)
    track2: Mapped[str | None] = mapped_column(String(40))
    course_id: Mapped[str | None] = mapped_column(String(60), index=True)  # '내 수업' 글이면 그 과목
    color: Mapped[str | None] = mapped_column(String(20))  # '같은 나비 색' 글이면 쓸 때의 내 나비 색
    tag: Mapped[str] = mapped_column(String(20))
    title: Mapped[str] = mapped_column(String(120))
    body: Mapped[str] = mapped_column(Text)
    author: Mapped[str] = mapped_column(String(40))
    finished: Mapped[bool | None] = mapped_column(Boolean)
    base_replies: Mapped[int] = mapped_column(Integer, default=0)  # 예시 글의 댓글 수(본문 없는 댓글 포함)
    hidden: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True))
    comments: Mapped[list[Comment]] = relationship(
        order_by=Comment.created_at, cascade="all, delete-orphan", lazy="selectin")


class Report(Base):
    __tablename__ = "reports"
    __table_args__ = (UniqueConstraint("post_id", "student_id"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    post_id: Mapped[str] = mapped_column(ForeignKey("posts.id", ondelete="CASCADE"))
    student_id: Mapped[str | None] = mapped_column(ForeignKey("students.id", ondelete="SET NULL"))
    reason: Mapped[str] = mapped_column(String(40))
    date: Mapped[dt.date] = mapped_column(Date)


class Friendship(Base):
    """친구 사이 한 줄. 두 사람 가운데 id가 앞서는 쪽이 a다.

    꿀수다에서 익명으로 만난 사이일 수 있어, 상대에게 보이는 이름(a_name은 b에게 보이는 a)을 사이마다 따로 둔다.
    """
    __tablename__ = "friendships"
    __table_args__ = (UniqueConstraint("a_id", "b_id"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    a_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"))
    b_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    asked_by: Mapped[str] = mapped_column(String(60))
    status: Mapped[str] = mapped_column(String(10), default="pending")  # pending, accepted, rejected, cancelled(거절된 뒤 보낸 쪽이 취소)
    a_shows: Mapped[bool] = mapped_column(Boolean, default=False)  # a가 b에게 내 계획을 보여 주는지
    b_shows: Mapped[bool] = mapped_column(Boolean, default=False)
    a_name: Mapped[str] = mapped_column(String(40))
    b_name: Mapped[str] = mapped_column(String(40))
    a_anon: Mapped[bool] = mapped_column(Boolean, default=False)
    b_anon: Mapped[bool] = mapped_column(Boolean, default=False)
    a_about: Mapped[str] = mapped_column(String(160), default="")  # 어디서 만난 누구인지: '알고리즘 · A분반'
    b_about: Mapped[str] = mapped_column(String(160), default="")
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Room(Base):
    """꿀수다 방과 친구 대화. key가 방의 종류를 말해 준다.

    c:과목id 수업방, p:트랙+트랙 트랙방, f 트랙 고민방, m 편입생 모임방, d:친구사이id 1:1 대화.
    방 안에서 무엇이든 바뀌면 rev가 오른다. 화면은 가진 rev를 보내고, 그대로면 짧은 답만 받는다.
    """
    __tablename__ = "rooms"
    key: Mapped[str] = mapped_column(String(90), primary_key=True)
    rev: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class RoomMember(Base):
    """방마다 익명 별명을 하나 지어 준다. 나갔다 들어와도 같은 별명이라 한 사람이 여러 사람인 척할 수 없다."""
    __tablename__ = "room_members"
    __table_args__ = (UniqueConstraint("room_key", "nick"),)
    room_key: Mapped[str] = mapped_column(ForeignKey("rooms.key", ondelete="CASCADE"), primary_key=True)
    student_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), primary_key=True, index=True)
    nick: Mapped[str | None] = mapped_column(String(20))  # 1:1 대화에는 없다
    anon: Mapped[bool] = mapped_column(Boolean, default=True)
    gone: Mapped[bool] = mapped_column(Boolean, default=False)  # 나간 사람
    joined_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True))
    last_read: Mapped[int] = mapped_column(Integer, default=0)
    seen_at: Mapped[dt.datetime | None] = mapped_column(DateTime(timezone=True))
    typing_at: Mapped[dt.datetime | None] = mapped_column(DateTime(timezone=True))


class RoomMessage(Base):
    __tablename__ = "room_messages"
    __table_args__ = (Index("ix_room_messages_room", "room_key", "id"), Index("ix_room_messages_owner", "owner_id", "created_at"))
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    room_key: Mapped[str] = mapped_column(ForeignKey("rooms.key", ondelete="CASCADE"))
    owner_id: Mapped[str | None] = mapped_column(ForeignKey("students.id", ondelete="SET NULL"))
    author: Mapped[str] = mapped_column(String(40))  # 쓸 때 보인 이름
    anon: Mapped[bool] = mapped_column(Boolean, default=True)
    tags: Mapped[list] = mapped_column(JSON, default=list)  # 쓸 때의 분반과 교수, 또는 학년과 트랙
    term: Mapped[str | None] = mapped_column(String(20))  # 수업방: 언제 들었는지. 지금 듣고 있으면 ''
    kind: Mapped[str] = mapped_column(String(8), default="talk")  # talk 이야기, ask 질문, info 수업 정보, crew 모집, plan 계획 공유
    category: Mapped[str | None] = mapped_column(String(10))  # 수업 정보의 갈래
    body: Mapped[str] = mapped_column(String(500))
    plan: Mapped[dict | None] = mapped_column(JSON(none_as_null=True))  # {name, items: [{refId, name}]}
    reply_to: Mapped[int | None] = mapped_column(ForeignKey("room_messages.id", ondelete="SET NULL"), index=True)
    hidden: Mapped[bool] = mapped_column(Boolean, default=False)  # 관리자가 가린 글
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True))


class MessageLike(Base):
    __tablename__ = "message_likes"
    message_id: Mapped[int] = mapped_column(ForeignKey("room_messages.id", ondelete="CASCADE"), primary_key=True)
    student_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), primary_key=True, index=True)


class MessageReport(Base):
    """신고한 사람에게는 그 말이 바로 안 보인다."""
    __tablename__ = "message_reports"
    message_id: Mapped[int] = mapped_column(ForeignKey("room_messages.id", ondelete="CASCADE"), primary_key=True)
    student_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), primary_key=True)
    reason: Mapped[str] = mapped_column(String(40))
    date: Mapped[dt.date] = mapped_column(Date)


class Alumni(Base):
    """계획을 나눠 준 졸업생과 센터의 추천 경로. is_example이면 지어낸 사람이다."""
    __tablename__ = "alumni"
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_example: Mapped[bool] = mapped_column(Boolean, default=False)
    data: Mapped[dict] = mapped_column(JSON)


class MentorThread(Base):
    """학생 한 명과 선배 한 명의 멘토링 대화."""
    __tablename__ = "mentor_threads"
    __table_args__ = (UniqueConstraint("student_id", "alumni_id"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    student_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"))
    alumni_id: Mapped[str] = mapped_column(ForeignKey("alumni.id", ondelete="CASCADE"), index=True)
    topic: Mapped[str] = mapped_column(String(40), default="")
    shows_plan: Mapped[bool] = mapped_column(Boolean, default=False)
    appointment: Mapped[dict | None] = mapped_column(JSON(none_as_null=True))  # {way, when}
    kept: Mapped[list] = mapped_column(JSON, default=list)  # 남기기로 고른 말의 id
    waiting: Mapped[bool] = mapped_column(Boolean, default=True)  # 선배의 답을 기다리는 중
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class MentorMessage(Base):
    __tablename__ = "mentor_messages"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    thread_id: Mapped[int] = mapped_column(ForeignKey("mentor_threads.id", ondelete="CASCADE"), index=True)
    by_student: Mapped[bool] = mapped_column(Boolean)
    body: Mapped[str] = mapped_column(String(1000))
    meta: Mapped[dict] = mapped_column(JSON, default=dict)  # question, plan, greeting, items
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True))


class Showcase(Base):
    """뽐내기에 올린 나비 카드. 카드 내용은 볼 때마다 지금 기록으로 만든다. id는 학생 id와 관계없는 값이다."""
    __tablename__ = "showcases"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    student_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), unique=True)
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ShowcaseLike(Base):
    __tablename__ = "showcase_likes"
    card_id: Mapped[str] = mapped_column(ForeignKey("showcases.id", ondelete="CASCADE"), primary_key=True)
    student_id: Mapped[str] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), primary_key=True, index=True)


class Schedule(Base):
    __tablename__ = "schedules"
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    title: Mapped[str] = mapped_column(String(120))
    start: Mapped[dt.date] = mapped_column(Date)
    end: Mapped[dt.date] = mapped_column(Date)


class HiddenText(Base):
    __tablename__ = "hidden_texts"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    text: Mapped[str] = mapped_column(Text)


class Visit(Base):
    __tablename__ = "visits"
    __table_args__ = (
        UniqueConstraint("day", "student_key", "screen"),
        Index("ix_visits_day", "day"),
    )
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    day: Mapped[dt.date] = mapped_column(Date)
    student_key: Mapped[str] = mapped_column(String(80))
    grade: Mapped[int] = mapped_column(Integer)
    screen: Mapped[str] = mapped_column(String(60))
    example: Mapped[bool] = mapped_column(Boolean, default=False)


class UploadLog(Base):
    __tablename__ = "upload_logs"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    kind: Mapped[str] = mapped_column(String(20))
    filename: Mapped[str] = mapped_column(String(200))
    mode: Mapped[str] = mapped_column(String(20))
    summary: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class AiCache(Base):
    __tablename__ = "ai_cache"
    key: Mapped[str] = mapped_column(String(64), primary_key=True)
    task: Mapped[str] = mapped_column(String(40))
    model: Mapped[str] = mapped_column(String(80))
    value: Mapped[Any] = mapped_column(JSON)
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class AiCall(Base):
    """AI 호출 기록. 입력 내용은 저장하지 않는다."""
    __tablename__ = "ai_calls"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    student_id: Mapped[str | None] = mapped_column(ForeignKey("students.id", ondelete="SET NULL"), index=True)
    task: Mapped[str] = mapped_column(String(40))
    source: Mapped[str] = mapped_column(String(20))
    reason: Mapped[str | None] = mapped_column(String(80))
    ms: Mapped[int] = mapped_column(Integer, default=0)
    input_tokens: Mapped[int] = mapped_column(Integer, default=0)
    output_tokens: Mapped[int] = mapped_column(Integer, default=0)
    day: Mapped[dt.date] = mapped_column(Date, index=True)
