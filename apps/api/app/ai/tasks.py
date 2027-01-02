"""화면에서 부르는 AI 작업. 문장 내용은 prompts/<작업>.md에서 고친다."""
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Chip, Student
from .gateway import Answer, Rejected, ask, check_text

SENTENCE = {
    "job_reason": "이 직업을 왜 보여 주는지",
    "route_change": "진로를 바꿨을 때 무엇이 달라지는지",
    "add_preview": "과목이나 활동을 더하면 무엇이 달라지는지",
    "term_review": "이번 학기를 돌아보는 말",
    "portfolio_star": "한 일을 상황·할 일·행동·결과로 정리",
}
LIST = {"counsel_questions": "상담에서 물어볼 질문"}
CHOICE = {"chip_suggest": "한 일에 어울리는 업무"}
TASKS = SENTENCE | LIST | CHOICE


def _object(name: str, value: dict[str, Any]) -> dict[str, Any]:
    return {"type": "object", "properties": {name: value}, "required": [name], "additionalProperties": False}


def run(db: Session, student: Student, task: str, facts: dict[str, Any], fallback: str | list[str]) -> Answer:
    if task in SENTENCE:
        def accept(data: dict[str, Any], sent: str) -> str:
            check_text(db, data["text"], f"{sent} {fallback}")
            return data["text"].strip()
        return ask(db, student, task, facts, _object("text", {"type": "string"}), fallback, accept)

    if task in LIST:
        def accept(data: dict[str, Any], sent: str) -> list[str]:
            items = [i.strip() for i in data["items"] if i.strip()][:5]
            if not items:
                raise Rejected("empty")
            for item in items:
                check_text(db, item, f"{sent} {fallback}")
            return items
        return ask(db, student, task, facts, _object("items", {"type": "array", "items": {"type": "string"}}), fallback, accept)

    chips = {c.id: c.name for c in db.scalars(select(Chip).order_by(Chip.position))}
    schema = _object("items", {"type": "array", "items": {"type": "string", "enum": list(chips)}})

    def accept(data: dict[str, Any], sent: str) -> list[str]:
        return [c for c in dict.fromkeys(data["items"]) if c in chips][:3]
    return ask(db, student, task, {"한 일": facts, "고를 수 있는 업무": [f"{k}: {v}" for k, v in chips.items()]}, schema,
               fallback, accept)
