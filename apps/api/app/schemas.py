"""학생이 저장하는 데이터의 검증. 화면에 새 필드가 생겨도 받도록 extra는 허용한다."""
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

Id = Annotated[str, Field(min_length=1, max_length=60)]
ItemId = Annotated[str, Field(min_length=1, max_length=80)]
RefId = Annotated[str, Field(min_length=1, max_length=120)]
Term = Annotated[int, Field(ge=1, le=16)]
Text = Annotated[str, Field(max_length=2000)]
TrackId = Annotated[str, Field(max_length=40)] | None
Kind = Literal["교과", "비교과", "학사제도", "교외활동"]
Status = Literal["planned", "doing", "done", "failed"]
CountAs = Literal["track1", "track2"] | None
Color = Literal["green", "blue", "purple", "rose", "orange", "yellow"]
Scope = Literal["비공개", "친구만", "학과 안", "전체"]


class Open(BaseModel):
    model_config = ConfigDict(extra="allow")


class ProfileIn(Open):
    name: str = Field(min_length=1, max_length=40)
    entryYear: int = Field(ge=1990, le=2100)
    admission: Literal["신입", "편입", "학사편입"]
    unit: str = Field(max_length=40)
    college: str = Field(max_length=80)
    dayNight: Literal["주간", "야간"]
    track1: TrackId = None
    track2: TrackId = None
    currentTerm: Term
    otherCredits: dict[Literal["track1", "track2", "liberal", "free"], Annotated[float, Field(ge=0, le=200)]] | None = None
    otherCreditsLabel: str | None = Field(None, max_length=120)


class HistoryIn(Open):
    id: ItemId
    kind: Kind
    refId: RefId
    term: Term
    status: Status
    grade: str | None = Field(None, max_length=40)
    points: float | None = Field(None, ge=0, le=1000)
    countAs: CountAs = None
    customName: str | None = Field(None, max_length=200)


class ExperienceIn(Open):
    id: ItemId
    refId: RefId
    kind: Kind | Literal["체험"]
    title: str = Field(max_length=200)
    term: Term
    chips: list[Annotated[str, Field(max_length=40)]] = Field(max_length=18)
    intention: Literal["again", "unsure", "other"]
    confirmed: bool
    scale: float = Field(ge=0, le=10)
    required: bool | None = None
    role: Text | None = None
    result: Text | None = None
    memo: Text | None = None
    cat: str | None = Field(None, max_length=20)


class LeafIn(Open):
    id: ItemId
    kind: Kind
    refId: RefId
    term: Term
    status: Status
    countAs: CountAs = None


class RoadmapIn(Open):
    id: ItemId
    name: str = Field(max_length=120)
    destination: RefId | None = None
    track1: TrackId = None
    track2: TrackId = None
    starred: bool = False
    leaves: list[LeafIn] = Field(max_length=300)
    future: dict[str, Any] = {}
    assume: dict[str, Any] | None = None
    branch: dict[str, Any] | None = None


class SlotIn(Open):
    refId: RefId
    section: str | None = Field(None, max_length=10)


class OwnCourseIn(Open):
    """목록에 없어 학생이 직접 적은 수업이나 활동. 계획에서는 refId가 'custom-이름'이다."""
    name: str = Field(min_length=1, max_length=80)
    credits: float = Field(0, ge=0, le=30)
    category: str | None = Field(None, max_length=20)
    chips: list[Annotated[str, Field(max_length=40)]] = Field([], max_length=18)


class MentorNoteIn(Open):
    """멘토링에서 골라 내 기록에 남긴 말."""
    title: str = Field(max_length=80)
    alumniId: str | None = Field(None, max_length=60)
    lines: list[Annotated[str, Field(max_length=1000)]] = Field([], max_length=60)
    mine: str = Field("", max_length=200)


class NoticeMarksIn(Open):
    read: list[Annotated[str, Field(max_length=60)]] = Field([], max_length=1000)
    starred: list[Annotated[str, Field(max_length=60)]] = Field([], max_length=300)


class AptitudeSaved(Open):
    scores: dict[Color, Annotated[float, Field(ge=0, le=1)]] | None = None


def _unique(items: list, what: str) -> None:
    ids = [i.id for i in items]
    if len(ids) != len(set(ids)):
        raise ValueError(f"{what}에 같은 id가 두 번 있습니다")


class StudentIn(Open):
    id: Id
    persona: str | None = Field(None, max_length=40)
    tagline: str | None = Field(None, max_length=200)
    nickname: Annotated[str, Field(min_length=1, max_length=12, pattern=r"^\S(.*\S)?$")] | None = None  # 수업방·게시판·친구에게 보이는 이름
    profile: ProfileIn
    history: list[HistoryIn] = Field(max_length=500)
    experiences: list[ExperienceIn] = Field(max_length=500)
    roadmaps: list[RoadmapIn] = Field(max_length=10)
    points: float = Field(ge=0, le=100000)
    shareScope: Scope = "비공개"
    stage: Literal["none", "think", "set"] | None = None  # 진로 고민 단계: 아직 모름, 고민 중, 정함
    candidates: list[RefId] | None = Field(None, max_length=10)  # 고민 중인 직업
    aptitude: AptitudeSaved | None = None  # 진로검사 결과. POST /api/me/aptitude가 채운다
    timetable: dict[Annotated[str, Field(pattern=r"^\d{4}-[12]$")], Annotated[list[SlotIn], Field(max_length=30)]] | None = None
    onboarding: dict[str, Any] | None = None  # 시작할 때 고른 관심과 여섯 유형 검사의 답
    ownCourses: list[OwnCourseIn] | None = Field(None, max_length=100)
    gradChecks: dict[Annotated[str, Field(max_length=40)], dict[str, Any]] | None = None  # 트랙마다 스스로 확인한 졸업 요건
    savedPaths: list[dict[str, Any]] | None = Field(None, max_length=20)  # '다른 길 비교'에서 저장한 길
    timetableWishes: dict[str, Any] | None = None  # 시간표 취향: 비울 요일과 시간
    mentorNotes: list[MentorNoteIn] | None = Field(None, max_length=50)
    noticeMarks: NoticeMarksIn | None = None

    @model_validator(mode="after")
    def check_ids(self):
        _unique(self.history, "history")
        _unique(self.experiences, "experiences")
        _unique(self.roadmaps, "roadmaps")
        for r in self.roadmaps:
            _unique(r.leaves, f"roadmaps[{r.id}].leaves")
        return self


class SaveIn(BaseModel):
    student: StudentIn
    version: int
    settings: dict[str, Any] | None = None


class SignupIn(BaseModel):
    student: StudentIn
    settings: dict[str, Any] = {}


class DemoLogin(BaseModel):
    studentId: str


class AdminLogin(BaseModel):
    password: str


class PublishIn(BaseModel):
    roadmapId: str
    title: str = Field(min_length=1, max_length=120)
    keywords: list[Annotated[str, Field(max_length=30)]] = Field([], max_length=10)
    story: str = Field("", max_length=2000)
    colorMix: dict[str, float] = {}
    withTimetable: bool = False


class PostIn(BaseModel):
    board: Literal["new", "move", "track", "color", "class"] = "track"
    track1: TrackId = None  # '내 트랙' 글에서 비우면 내 트랙을 쓴다
    track2: TrackId = None
    courseId: RefId | None = None  # '내 수업' 글이면 꼭 넣는다
    tag: Literal["질문", "노하우"] = "질문"
    title: str = Field(min_length=1, max_length=120)
    body: str = Field("", max_length=4000)


class CommentIn(BaseModel):
    body: str = Field(min_length=1, max_length=2000)


class ReportIn(BaseModel):
    reason: Literal["욕설이나 비방", "광고·홍보", "개인정보가 드러나요", "그 밖의 이유"] = "그 밖의 이유"


class FriendIn(BaseModel):
    """친구 코드를 적거나(code), 꿀수다에서 그 사람이 쓴 말을 누른다(messageId). 둘 중 하나만."""
    code: str | None = Field(None, pattern=r"^\s*[Nn][Aa][Bb][Ii]-\d{4}\s*$")
    messageId: int | None = None

    @model_validator(mode="after")
    def one_of(self):
        if (self.code is None) == (self.messageId is None):
            raise ValueError("code와 messageId 가운데 하나만 보내 주세요")
        return self


class ShowsIn(BaseModel):
    shows: bool


class JoinIn(BaseModel):
    anon: bool = True


class SharedPlanIn(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    items: list[RefId] = Field(min_length=1, max_length=20)


class MessageIn(BaseModel):
    body: str = Field(min_length=1, max_length=500, pattern=r"\S")
    kind: Literal["talk", "ask", "info", "crew", "plan"] = "talk"
    category: Literal["시험", "과제", "팀플", "출석", "공부 팁"] | None = None  # 수업 정보(info)일 때
    replyTo: int | None = None
    plan: SharedPlanIn | None = None


class AppointmentIn(BaseModel):
    way: str = Field(min_length=1, max_length=20)
    when: str = Field(min_length=1, max_length=40)


class MentorAskIn(BaseModel):
    body: str = Field(min_length=1, max_length=400, pattern=r"\S")
    topic: str | None = Field(None, max_length=40)
    showsPlan: bool | None = None
    question: str | None = Field(None, max_length=20)  # 고른 질문의 열쇠
    plan: bool = False  # 내 학기 계획을 함께 보냄
    appointment: AppointmentIn | None = None


class MentorLineIn(BaseModel):
    body: str = Field(min_length=1, max_length=1000, pattern=r"\S")
    question: str | None = Field(None, max_length=20)
    greeting: bool = False
    items: list[RefId] = Field([], max_length=5)  # 선배가 알려 준 수업과 활동


class MentorAnswerIn(BaseModel):
    messages: list[MentorLineIn] = Field(min_length=1, max_length=5)


class MentorKeepIn(BaseModel):
    kept: list[int] = Field(max_length=200)


class AptitudeIn(BaseModel):
    """앱 안의 24문항에 답했으면 answers, 고용24 직업선호도검사 점수를 옮겨 적었으면 scores. 둘 중 하나만."""
    answers: dict[Annotated[str, Field(max_length=10)], Annotated[int, Field(ge=1, le=5)]] | None = Field(None, max_length=40)
    scores: dict[Color, Annotated[float, Field(ge=0, le=100)]] | None = None

    @model_validator(mode="after")
    def one_of(self):
        if (self.answers is None) == (self.scores is None):
            raise ValueError("answers와 scores 가운데 하나만 보내 주세요")
        return self


class SuggestIn(BaseModel):
    year: int | None = Field(None, ge=2000, le=2100)  # 비우면 다음 학기
    semester: Literal[1, 2] | None = None
    term: Term | None = None  # 몇 번째 학기로 볼지. 비우면 지금 학기 다음
    mode: Literal["goal", "grad", "free"] = "goal"
    credits: int = Field(17, ge=1, le=21)
    include: list[RefId] = Field([], max_length=10)  # 꼭 넣을 과목
    exclude: list[RefId] = Field([], max_length=100)  # 빼고 싶은 과목


class VisitIn(BaseModel):
    screen: str = Field(min_length=1, max_length=60)


class ScheduleIn(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    from_: str = Field(alias="from", pattern=r"^\d{4}-\d{2}-\d{2}$")
    to: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")


class ModerationIn(BaseModel):
    """보낸 항목만 바뀐다."""
    roadBadges: dict[str, Literal["센터 추천", "우수 졸업생", "많이 가져간 계획"] | None] | None = None
    mentorOff: list[str] | None = None
    hiddenPosts: list[str] | None = None
    hiddenMessages: list[int] | None = None  # 수업방에서 신고된 말 가운데 가릴 것
    hiddenTexts: list[Annotated[str, Field(max_length=2000)]] | None = None


class AiIn(BaseModel):
    """facts: 화면이 계산해 둔 사실. fallback: AI를 못 쓸 때 보여 줄 기본 문장(지금 화면의 문장 틀 결과)."""
    facts: dict[str, Any]
    fallback: str | list[str]


class QuestionIn(BaseModel):
    question: str = Field(min_length=2, max_length=300)
