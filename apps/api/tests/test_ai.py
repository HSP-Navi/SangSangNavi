import json
from types import SimpleNamespace

import anthropic
import httpx2
import openai
import pytest
from pydantic import SecretStr
from sqlalchemy.orm import Session

from app.ai import providers
from app.ai.privacy import names_of, scrub
from app.ai.providers import ProviderError
from app.config import settings
from app.models import AiCall

FACTS = {"직업": {"name": "기록관리사"}, "해 본 일": ["자료 분류"], "학점": 12}


def call(client, auth, task="job_reason", facts=FACTS, fallback="기본 문장이에요."):
    r = client.post(f"/api/ai/{task}", headers=auth, json={"facts": facts, "fallback": fallback})
    assert r.status_code == 200, r.text
    return r.json()


def test_off_returns_fallback(client, login):
    assert call(client, login()) == {"result": "기본 문장이에요.", "source": "fallback", "reason": "off"}


def test_answer_then_cache(client, login, llm):
    assert call(client, login())["source"] == "ai"
    # 이름을 뺀 내용이 같으면 다른 학생도 캐시를 쓴다
    assert call(client, login("jiu"))["source"] == "cache"
    assert len(llm.calls) == 1
    assert call(client, login(), facts=FACTS | {"학점": 15})["source"] == "ai"


@pytest.mark.parametrize(("text", "reason"), [
    ("반드시 이 길을 가세요.", "assertive"), ("학점이 99점 늘어요.", "unknown_number"), ("  ", "length"), ("가" * 1501, "length")])
def test_guards(client, login, llm, text, reason):
    llm.reply = {"text": text}
    assert call(client, login()) == {"result": "기본 문장이에요.", "source": "fallback", "reason": reason}


def test_known_number_is_fine(client, login, llm):
    llm.reply = {"text": "지금까지 12학점을 들었어요."}
    assert call(client, login())["source"] == "ai"


def test_hidden_text_applies_to_cache_too(client, login, admin, llm):
    call(client, login())
    client.patch("/api/admin/moderation", headers=admin, json={"hiddenTexts": ["좋아요."]})
    assert call(client, login())["reason"] == "hidden"


@pytest.mark.parametrize("error", [ProviderError("timeout"), RuntimeError("boom")])
def test_provider_failure(client, login, llm, error):
    llm.reply = error
    got = call(client, login())
    assert got["source"] == "fallback" and got["result"] == "기본 문장이에요."


@pytest.mark.parametrize("reply", [{}, {"text": None}, {"text": 3}])
def test_bad_shape(client, login, llm, reply):
    llm.reply = reply
    assert call(client, login())["source"] == "fallback"


def test_same_question_at_the_same_time(client, login, llm, monkeypatch):
    """두 학생이 같은 것을 동시에 물으면 캐시에 둘 다 저장하려 한다. 늦은 쪽도 답은 받아야 한다."""
    auth, real = login(), llm.complete
    monkeypatch.setattr(Session, "merge", lambda self, row: self.add(row))  # 저장하려는 순간에는 아직 없어 보이는 상황

    def slow(system, user, schema):
        monkeypatch.setattr(llm, "complete", real)
        assert call(client, auth)["source"] == "ai"  # 기다리는 사이 다른 학생이 먼저 답을 받았다
        return real(system, user, schema)
    monkeypatch.setattr(llm, "complete", slow)
    assert call(client, auth)["source"] == "ai"


def test_daily_limit(client, login, llm, monkeypatch):
    monkeypatch.setattr(settings, "ai_daily_limit", 2)
    auth = login()
    got = [call(client, auth, facts={"n": n})["source"] for n in range(3)]
    assert got == ["ai", "ai", "fallback"] and len(llm.calls) == 2


def test_no_personal_data_leaves(client, login, llm, db):
    name = client.get("/api/me", headers=login()).json()["student"]["profile"]["name"]
    call(client, login(), facts={
        "id": "jiu", "학번": "2400000", "메모": f"{name}는 2400000이고 a.b@hansung.ac.kr, 010-1234-5678이에요"})
    sent = llm.calls[0]
    for secret in (name, "2400000", "hansung.ac.kr", "1234-5678", "jiu"):
        assert secret not in sent
    assert "학생은 (학번)이고 (이메일), (전화번호)이에요" in sent
    row = db.query(AiCall).one()
    assert (row.source, row.input_tokens, row.output_tokens) == ("ai", 10, 5)


def test_scrub():
    names = names_of("김도윤")
    assert scrub("김도윤이 도윤을 만났다. 도윤과 도윤의", names) == "학생이 학생을 만났다. 학생과 학생의"
    assert scrub({"job": {"name": "사서"}, "studentId": 1, "a": ["김도윤"]}, names) == {"job": {"name": "사서"}, "a": ["학생"]}
    assert scrub("장학금 1000000원, 2026년 1학기", names) == "장학금 1000000원, 2026년 1학기"


def test_lists(client, login, llm):
    auth = login()
    llm.reply = {"items": ["curate", "nope", "curate", "data"]}
    assert call(client, auth, "chip_suggest", {"글": "자료를 모아 정리했다"}, [])["result"] == ["curate", "data"]
    llm.reply = {"items": ["무엇을 더 해 보면 좋을까요?"]}
    assert call(client, auth, "counsel_questions", FACTS, ["질문"])["source"] == "ai"
    llm.reply = {"items": []}
    assert call(client, auth, "counsel_questions", {"a": 1}, ["질문"])["result"] == ["질문"]


def test_bad_requests(client, login):
    post = lambda task, body: client.post(f"/api/ai/{task}", headers=login(), json=body).status_code  # noqa: E731
    assert post("nope", {"facts": {}, "fallback": ""}) == 404
    assert post("job_reason", {"facts": {}, "fallback": []}) == 422
    assert post("job_reason", {"facts": {}}) == 422
    assert post("job_reason", {"facts": {"a": "가" * 9000}, "fallback": ""}) == 413


# ---------------------------------------------------------------- 실제 SDK에 가짜 서버를 붙여 요청 모양과 오류 처리를 본다


def anthropic_provider(monkeypatch, handler, model="claude-opus-5-6"):
    monkeypatch.setenv("ANTHROPIC_API_KEY", "test")
    monkeypatch.setattr(settings, "llm_model", model)
    p = providers.AnthropicProvider()
    p.client = anthropic.Anthropic(api_key="test", max_retries=0, http_client=anthropic.DefaultHttpxClient(
        transport=httpx2.MockTransport(handler)))
    return p


def message(stop="end_turn", text='{"text": "좋아요."}'):
    return {"id": "m", "type": "message", "role": "assistant", "model": "x", "stop_reason": stop, "stop_sequence": None,
            "content": [{"type": "thinking", "thinking": "", "signature": "s"}, {"type": "text", "text": text}],
            "usage": {"input_tokens": 7, "output_tokens": 3}}


def test_anthropic_request(monkeypatch):
    seen = SimpleNamespace(body=None, beta=None)

    def handler(request):
        seen.body, seen.beta = json.loads(request.content), request.headers.get("anthropic-beta")
        return httpx2.Response(200, json=message())
    reply = anthropic_provider(monkeypatch, handler).complete("s", "u", {"type": "object"})
    assert reply.data == {"text": "좋아요."} and (reply.input_tokens, reply.output_tokens) == (7, 3)
    assert seen.body["fallbacks"] == "default" and "server-side-fallback-2026-07-01" in seen.beta
    assert seen.body["output_config"]["format"]["type"] == "json_schema"
    assert not {"temperature", "thinking"} & set(seen.body)
    anthropic_provider(monkeypatch, handler, "claude-haiku-5-5").complete("s", "u", {"type": "object"})
    assert "fallbacks" not in seen.body


@pytest.mark.parametrize(("response", "reason"), [
    (httpx2.Response(200, json=message("refusal")), "refusal"),
    (httpx2.Response(200, json=message("max_tokens")), "max_tokens"),
    (httpx2.Response(200, json=message("schema_enforcement_failed")), "schema_enforcement_failed"),
    (httpx2.Response(200, json=message(text="{")), "bad_json"),
    (httpx2.Response(429, json={"error": {"type": "rate_limit_error", "message": "x"}}), "rate_limit"),
    (httpx2.Response(500, json={}), "http_500"),
    (httpx2.ConnectTimeout("x"), "timeout"), (httpx2.ConnectError("x"), "APIConnectionError")])
def test_anthropic_errors(monkeypatch, response, reason):
    def handler(request):
        if isinstance(response, Exception):
            raise response
        return response
    with pytest.raises(ProviderError, match=f"^{reason}$"):
        anthropic_provider(monkeypatch, handler).complete("s", "u", {"type": "object"})


def openai_provider(monkeypatch, handler):
    monkeypatch.setattr(settings, "openai_api_key", SecretStr("test"))
    monkeypatch.setattr(settings, "llm_model", "")
    p = providers.OpenAIProvider()
    p.client = openai.OpenAI(api_key="test", max_retries=0, http_client=openai.DefaultHttpxClient(transport=httpx2.MockTransport(handler)))
    return p


def response(status="completed", part=None, **more):
    return {"id": "r", "object": "response", "created_at": 0, "model": "x", "status": status, "parallel_tool_calls": False, "tool_choice": "auto", "tools": [],
            "output": [{"type": "reasoning", "id": "a", "summary": []},
                       {"type": "message", "id": "b", "role": "assistant", "status": "completed",
                        "content": [part or {"type": "output_text", "text": '{"text": "좋아요."}', "annotations": []}]}],
            "usage": {"input_tokens": 7, "output_tokens": 3, "total_tokens": 10, "input_tokens_details": {"cached_tokens": 0},
                      "output_tokens_details": {"reasoning_tokens": 0}}} | more


def test_openai_request(monkeypatch):
    seen = {}

    def handler(request):
        seen.update(json.loads(request.content))
        return httpx2.Response(200, json=response())
    reply = openai_provider(monkeypatch, handler).complete("s", "u", {"type": "object"})
    assert reply.data == {"text": "좋아요."} and (reply.input_tokens, reply.output_tokens) == (7, 3)
    assert seen["model"] == "gpt-6-luna" and seen["store"] is False  # 보낸 글을 OpenAI에 남겨 두지 않는다
    assert seen["text"]["format"] | {"schema": 0} == {"type": "json_schema", "name": "answer", "strict": True, "schema": 0}


@pytest.mark.parametrize(("got", "reason"), [
    (httpx2.Response(200, json=response(part={"type": "refusal", "refusal": "x"})), "refusal"),
    (httpx2.Response(200, json=response("incomplete", incomplete_details={"reason": "max_output_tokens"})), "max_output_tokens"),
    (httpx2.Response(200, json=response("failed")), "failed"),
    (httpx2.Response(200, json=response(part={"type": "output_text", "text": "{", "annotations": []})), "bad_json"),
    (httpx2.Response(429, json={"error": {"message": "x"}}), "rate_limit"), (httpx2.Response(401, json={}), "http_401"),
    (httpx2.ConnectTimeout("x"), "timeout"), (httpx2.ConnectError("x"), "APIConnectionError")])
def test_openai_errors(monkeypatch, got, reason):
    def handler(request):
        if isinstance(got, Exception):
            raise got
        return got
    with pytest.raises(ProviderError, match=f"^{reason}$"):
        openai_provider(monkeypatch, handler).complete("s", "u", {"type": "object"})


def test_openai_without_key(client, login, monkeypatch):
    monkeypatch.setattr(settings, "openai_api_key", SecretStr(""))
    monkeypatch.setattr(providers, "get_provider", lambda: providers.OpenAIProvider())
    assert call(client, login())["reason"] == "no_credentials"


def test_only_listed_tasks_call_ai(client, login, llm, monkeypatch):
    monkeypatch.setattr(settings, "ai_tasks", "chip_suggest, counsel_questions")
    assert call(client, login())["reason"] == "off" and not llm.calls
    llm.reply = {"items": ["무엇부터 할까요?"]}
    assert call(client, login(), "counsel_questions", fallback=["기본?"])["source"] == "ai"
