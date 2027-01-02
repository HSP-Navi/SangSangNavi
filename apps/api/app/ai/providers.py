"""LLM 연결부. 다른 LLM(예: 학교 AI HUB)으로 바꾸려면 complete()를 가진 클래스를 하나 더 만들어 PROVIDERS에 넣는다."""
import json
from dataclasses import dataclass
from functools import lru_cache
from typing import Any, Protocol

from ..config import settings


class ProviderError(Exception):
    """LLM이 답을 주지 못했다. 메시지는 기록에 남는 짧은 이유다."""


@dataclass
class Reply:
    data: dict[str, Any]
    input_tokens: int = 0
    output_tokens: int = 0


class Provider(Protocol):
    model: str

    def complete(self, system: str, user: str, schema: dict[str, Any], effort: str = "low") -> Reply: ...


class AnthropicProvider:
    # 안전 분류기가 요청을 거절했을 때 서버가 다른 모델로 다시 시도하게 하는 기능을 지원하는 모델
    REFUSAL_FALLBACK = ("claude-opus-5", "claude-fable-5", "claude-sonnet-5-5", "claude-sonnet-5-6")

    def __init__(self) -> None:
        import anthropic

        self.sdk = anthropic
        self.model = settings.llm_model or "claude-opus-5-6"
        self.client = anthropic.Anthropic(timeout=settings.llm_timeout, max_retries=1)

    def complete(self, system: str, user: str, schema: dict[str, Any], effort: str = "low") -> Reply:
        extra: dict[str, Any] = {}
        if self.model.startswith(self.REFUSAL_FALLBACK):
            extra = {"betas": ["server-side-fallback-2026-07-01"], "fallbacks": "default"}
        try:
            message = self.client.beta.messages.create(
                model=self.model, max_tokens=4000, system=system, messages=[{"role": "user", "content": user}],
                output_config={"effort": effort, "format": {"type": "json_schema", "schema": schema}}, **extra)
        except self.sdk.APITimeoutError as e:
            raise ProviderError("timeout") from e
        except self.sdk.RateLimitError as e:
            raise ProviderError("rate_limit") from e
        except self.sdk.APIStatusError as e:
            raise ProviderError(f"http_{e.status_code}") from e
        except self.sdk.AnthropicError as e:  # 연결 실패, 인증 정보 없음 등
            raise ProviderError(type(e).__name__) from e
        except TypeError as e:  # SDK는 인증 정보를 하나도 못 찾으면 TypeError를 낸다
            raise ProviderError("no_credentials") from e
        if message.stop_reason != "end_turn":
            raise ProviderError(str(message.stop_reason))
        try:
            data = json.loads("".join(b.text for b in message.content if b.type == "text"))
        except ValueError as e:
            raise ProviderError("bad_json") from e
        return Reply(data, message.usage.input_tokens, message.usage.output_tokens)


class OpenAIProvider:
    def __init__(self) -> None:
        import openai

        self.sdk = openai
        self.model = settings.llm_model or "gpt-6-luna"
        key = settings.openai_api_key.get_secret_value()
        self.client = openai.OpenAI(api_key=key, timeout=settings.llm_timeout, max_retries=1) if key else None

    def complete(self, system: str, user: str, schema: dict[str, Any], effort: str = "low") -> Reply:
        if self.client is None:
            raise ProviderError("no_credentials")
        try:
            response = self.client.responses.create(
                model=self.model, instructions=system, input=user, max_output_tokens=4000, reasoning={"effort": effort}, store=False,
                text={"format": {"type": "json_schema", "name": "answer", "strict": True, "schema": schema}})
        except self.sdk.APITimeoutError as e:
            raise ProviderError("timeout") from e
        except self.sdk.RateLimitError as e:  # 너무 자주 불렀거나 충전한 돈이 떨어졌다
            raise ProviderError("rate_limit") from e
        except self.sdk.APIStatusError as e:
            raise ProviderError(f"http_{e.status_code}") from e
        except self.sdk.OpenAIError as e:
            raise ProviderError(type(e).__name__) from e
        if response.status != "completed":
            raise ProviderError((response.incomplete_details and response.incomplete_details.reason) or str(response.status))
        if any(part.type == "refusal" for item in response.output if item.type == "message" for part in item.content):
            raise ProviderError("refusal")
        try:
            data = json.loads(response.output_text)
        except ValueError as e:
            raise ProviderError("bad_json") from e
        return Reply(data, response.usage.input_tokens, response.usage.output_tokens)


PROVIDERS = {"anthropic": AnthropicProvider, "openai": OpenAIProvider}


@lru_cache(maxsize=1)
def get_provider() -> Provider | None:
    """설정이 none이면 None. 이때 모든 AI 기능은 기본 문장으로 동작한다."""
    return None if settings.llm_provider == "none" else PROVIDERS[settings.llm_provider]()
