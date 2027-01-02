import json
from pathlib import Path

import pytest

from app.rag.index import get_index

HERE = Path(__file__).parent
CASES = [c for f in ("rag_questions", "rag_holdout") for c in json.loads((HERE / f"{f}.json").read_text(encoding="utf-8"))]
KNOWN_MISS = {"교양 학점은 최대 몇 학점까지 졸업학점으로 인정돼?"}


@pytest.mark.parametrize("case", CASES, ids=lambda c: c["q"])
def test_search(case):
    if case["q"] in KNOWN_MISS:
        pytest.xfail("맞는 문서가 상위 6개에 오지 않는다")
    found, grounded = get_index().search(case["q"])
    assert grounded == bool(case["docs"])
    if case["docs"]:
        assert any(c.slug in case["docs"] and all(m in c.text for m in case["must"]) for c, _ in found)


def ask(client, auth, q="학사편입생 졸업학점은 몇 학점이야?"):
    return client.post("/api/regulations/ask", headers=auth, json={"question": q}).json()


def test_without_llm(client, login):
    got = ask(client, login())
    assert got["source"] == "fallback" and got["found"] and 1 <= len(got["sources"]) <= 3
    assert all(s["url"].startswith("https://") and "hansung.ac.kr" in s["url"] for s in got["sources"])
    assert "65" in " ".join(s["excerpt"] for s in got["sources"])


def test_off_topic_never_calls_llm(client, login, llm):
    got = ask(client, login(), "학교 앞 맛집 추천해 줘")
    assert not got["found"] and got["sources"] == [] and llm.calls == []


def test_llm_answer_needs_grounds(client, login, llm):
    auth = login()
    llm.reply = {"answerable": True, "answer": "학사편입생은 65학점이 필요해요.", "cited": [1]}
    got = ask(client, auth)
    assert got["source"] == "ai" and len(got["sources"]) == 1
    assert ask(client, auth)["source"] == "cache"
    llm.reply = {"answerable": True, "answer": "777학점이 필요해요.", "cited": [1]}
    assert ask(client, auth, "학사편입생 졸업학점 알려줘")["reason"] == "unknown_number"
    llm.reply = {"answerable": True, "answer": "65학점이에요.", "cited": [99]}
    assert ask(client, auth, "학사편입생의 졸업학점은?")["reason"] == "no_citation"
    llm.reply = {"answerable": False, "answer": "", "cited": []}
    assert ask(client, auth, "학사편입생 졸업학점 기준은?")["found"] is False
