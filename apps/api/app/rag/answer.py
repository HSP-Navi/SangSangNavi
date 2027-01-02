"""학사 규정 질문에 답과 근거 링크를 준다."""
from typing import Any

from sqlalchemy.orm import Session

from ..ai.gateway import Rejected, ask, check_text
from ..models import Student
from .index import Chunk, get_index

NOT_FOUND = "학교 문서에서 찾지 못했어요. 학사지원팀이나 학과 사무실에 물어보세요."
EXCERPT_ONLY = "학교 문서에서 이 부분을 찾았어요. 아래 내용과 원문을 확인해 주세요."
SCHEMA = {
    "type": "object",
    "properties": {"answerable": {"type": "boolean"}, "answer": {"type": "string"},
                   "cited": {"type": "array", "items": {"type": "integer"}}},
    "required": ["answerable", "answer", "cited"], "additionalProperties": False,
}


def _source(chunk: Chunk, question: str) -> dict[str, Any]:
    return {"title": chunk.title, "heading": chunk.heading, "url": chunk.url, "fetched": chunk.fetched,
            "excerpt": get_index().excerpt(chunk, question)}


def unique_sources(chunks: list[Chunk], question: str) -> list[dict[str, Any]]:
    seen: dict[tuple[str, str], Chunk] = {}
    for c in chunks:
        seen.setdefault((c.url, c.heading), c)
    return [_source(c, question) for c in list(seen.values())[:3]]


def answer(db: Session, student: Student, question: str) -> dict[str, Any]:
    found, grounded = get_index().search(question)
    if not grounded:
        return {"answer": NOT_FOUND, "found": False, "sources": [], "source": "search", "reason": "no_match"}
    chunks = [c for c, _ in found]
    facts = {"질문": question, "발췌": [
        {"번호": i, "문서": c.title, "제목": c.heading, "내용": c.text} for i, c in enumerate(chunks, start=1)]}

    def accept(data: dict[str, Any], sent: str) -> dict[str, Any]:
        if not data["answerable"]:
            return {"answer": NOT_FOUND, "found": False, "sources": []}
        cited = [chunks[i - 1] for i in dict.fromkeys(data["cited"]) if 1 <= i <= len(chunks)]
        if not cited:
            raise Rejected("no_citation")
        check_text(db, data["answer"], " ".join([question, *(f"{c.title} {c.heading} {c.text}" for c in cited)]))
        return {"answer": data["answer"].strip(), "found": True, "sources": unique_sources(cited, question)}

    fallback = {"answer": EXCERPT_ONLY, "found": True, "sources": unique_sources(chunks, question)}
    result = ask(db, student, "regulation_answer", facts, SCHEMA, fallback, accept)
    return result.value | {"source": result.source, "reason": result.reason}
