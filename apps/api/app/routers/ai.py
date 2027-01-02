"""AI 문장과 학사 규정 질문."""
import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..ai import tasks
from ..db import get_db
from ..models import Student
from ..rag.answer import answer
from ..schemas import AiIn, QuestionIn
from ..security import current_student

router = APIRouter(prefix="/api", tags=["AI"])
MAX_FACTS = 8000


@router.post("/ai/{task}")
def ai(task: str, body: AiIn, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """항상 200으로 쓸 수 있는 결과를 준다. AI를 못 쓰면 보낸 fallback이 그대로 돌아온다."""
    if task not in tasks.TASKS:
        raise HTTPException(404, f"없는 작업입니다. 가능한 작업: {', '.join(tasks.TASKS)}")
    if isinstance(body.fallback, str) != (task in tasks.SENTENCE):
        raise HTTPException(422, "fallback은 문장 작업이면 문자열, 목록 작업이면 문자열 배열이어야 합니다")
    if len(json.dumps(body.facts, ensure_ascii=False)) > MAX_FACTS:
        raise HTTPException(413, f"facts가 너무 큽니다 (최대 {MAX_FACTS}자)")
    result = tasks.run(db, student, task, body.facts, body.fallback)
    return {"result": result.value, "source": result.source, "reason": result.reason}


@router.post("/regulations/ask")
def ask_regulation(body: QuestionIn, student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    return answer(db, student, body.question)
