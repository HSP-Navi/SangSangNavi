from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / ".env", extra="ignore")

    database_url: str = "postgresql+psycopg://navi:navi@127.0.0.1:5433/navi"
    secret_key: str = "dev-only-change-me"
    admin_password: str = ""  # 비어 있으면 관리자 로그인이 꺼진다
    demo_mode: bool = True  # 예시 학생으로 로그인 허용. 실제 배포에서는 false
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    token_days: int = 180
    rate_limit: bool = True  # 요청 수 제한. 부하를 잴 때만 끈다

    llm_provider: str = "none"  # none | openai | anthropic
    llm_model: str = ""  # 비우면 연결한 곳의 기본 모델 (app/ai/providers.py)
    openai_api_key: SecretStr = SecretStr("")
    ai_tasks: str = ""  # AI를 부를 수 있는 작업. 쉼표로 나눈다. 비우면 모두
    llm_timeout: float = 15.0
    ai_daily_limit: int = 100  # 학생 한 명이 하루에 새로 부를 수 있는 횟수
    ai_total_daily_limit: int = 2000  # 서비스 전체의 하루 호출 상한 (요금 폭주 방지)
    ai_concurrency: int = 8  # 동시에 LLM을 기다릴 수 있는 요청 수

    mock_path: Path = ROOT / "data" / "mock.json"
    regulations_dir: Path = ROOT / "data" / "regulations"


settings = Settings()
