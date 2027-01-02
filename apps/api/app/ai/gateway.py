"""AI 게이트웨이. 모든 LLM 호출은 ask()를 지난다.

개인정보 제거 -> 캐시 -> 한도 -> LLM -> 답 점검 -> 저장. 어디서 막히든 호출한 쪽의 기본값을 돌려준다.
"""
import hashlib
import json
import logging
import re
import threading
import time
from collections.abc import Callable
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..config import settings
from ..models import AiCache, AiCall, HiddenText, Student
from ..routers.me import today
from . import providers
from .privacy import names_of, scrub

log = logging.getLogger("navi.ai")
PROMPTS = Path(__file__).parent / "prompts"
# 단정하는 말은 화면 문장 규칙에서 금지했다. 관리자 문장 검토 화면이 표시하는 낱말과 같다.
ASSERTIVE = re.compile(r"반드시|무조건|확실히|100\s?%|최고")
NUMBER = re.compile(r"\d+(?:\.\d+)?")
_slots = threading.BoundedSemaphore(settings.ai_concurrency)


class Rejected(Exception):
    """LLM 답이 점검에서 걸렸다."""


@dataclass
class Answer:
    value: Any
    source: str  # ai | cache | fallback
    reason: str | None = None


@lru_cache(maxsize=None)
def prompt(name: str) -> str:
    return "\n\n".join((PROMPTS / f"{part}.md").read_text(encoding="utf-8").strip() for part in ("_common", name))


def _numbers(text: str) -> set[float]:
    return {float(n) for n in NUMBER.findall(text.replace(",", ""))}


def check_text(db: Session, text: str, allowed: str) -> None:
    """문장 점검: 비었거나 너무 길거나, 단정하거나, 근거에 없는 숫자가 있거나, 관리자가 숨긴 문장이면 쓰지 않는다."""
    if not text.strip() or len(text) > 1500:
        raise Rejected("length")
    if ASSERTIVE.search(text):
        raise Rejected("assertive")
    if _numbers(text) - _numbers(allowed):
        raise Rejected("unknown_number")
    if any(hidden and hidden in text for hidden in db.scalars(select(HiddenText.text))):
        raise Rejected("hidden")


def _over_limit(db: Session, student_id: str) -> str | None:
    called = select(func.count()).where(AiCall.day == today(), AiCall.ms > 0)
    if db.scalar(called.where(AiCall.student_id == student_id)) >= settings.ai_daily_limit:
        return "daily_limit"
    if db.scalar(called) >= settings.ai_total_daily_limit:
        return "total_daily_limit"
    return None


def ask(db: Session, student: Student, task: str, facts: Any, schema: dict[str, Any], fallback: Any,
        accept: Callable[[dict[str, Any], str], Any]) -> Answer:
    """accept(답, 보낸 내용)는 답을 점검해 돌려줄 값을 만들고, 쓸 수 없으면 Rejected를 낸다."""
    provider = providers.get_provider()
    student_id = student.id
    ms = tokens_in = tokens_out = 0
    system = prompt(task)
    sent = json.dumps(scrub(facts, names_of(student.name, student.persona)), ensure_ascii=False, sort_keys=True)

    def finish(value: Any, source: str, reason: str | None = None) -> Answer:
        db.add(AiCall(student_id=student_id, task=task, source=source, reason=reason, ms=ms, input_tokens=tokens_in,
                      output_tokens=tokens_out, day=today()))
        db.commit()
        return Answer(value, source, reason)

    if provider is None or settings.ai_tasks and task not in settings.ai_tasks.replace(" ", "").split(","):
        return Answer(fallback, "fallback", "off")
    key = hashlib.sha256("\0".join([task, system, json.dumps(schema, sort_keys=True), provider.model, sent]).encode()).hexdigest()
    cached = db.get(AiCache, key)
    if cached is not None:
        try:
            return finish(accept(cached.value, sent), "cache")  # 그사이 숨긴 문장이 생겼을 수 있어 다시 점검한다
        except Rejected as e:
            return finish(fallback, "fallback", str(e))
    if limited := _over_limit(db, student_id):
        return finish(fallback, "fallback", limited)
    if not _slots.acquire(timeout=2):
        return finish(fallback, "fallback", "busy")
    db.commit()  # LLM을 기다리는 동안 DB 연결을 붙잡지 않는다
    started = time.monotonic()
    try:
        reply = provider.complete(system, sent, schema)
        tokens_in, tokens_out = reply.input_tokens, reply.output_tokens
        error = None
    except providers.ProviderError as e:
        reply, error = None, str(e)
    except Exception as e:  # 학생 화면은 LLM 문제로 멈추면 안 된다
        log.exception("AI 호출 실패: %s", task)
        reply, error = None, type(e).__name__
    finally:
        _slots.release()
        ms = max(1, int((time.monotonic() - started) * 1000))
    if reply is None:
        log.warning("AI %s: %s", task, error)
        return finish(fallback, "fallback", error[:80])
    try:
        value = accept(reply.data, sent)
    except Rejected as e:
        return finish(fallback, "fallback", str(e))
    except (KeyError, TypeError, AttributeError):
        return finish(fallback, "fallback", "bad_shape")
    try:
        with db.begin_nested():
            db.merge(AiCache(key=key, task=task, model=provider.model, value=reply.data))
    except IntegrityError:
        pass  # 같은 것을 동시에 물은 다른 학생이 먼저 저장했다
    return finish(value, "ai")
