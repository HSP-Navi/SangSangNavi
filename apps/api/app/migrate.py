"""DB 표 구조를 코드에 맞춘다. 데이터는 지우지 않는다.

    python -m app.migrate                지금 DB를 최신 구조로 올린다 (서버가 켜질 때 저절로 한다)
    python -m app.migrate new "설명"     models.py를 고친 뒤, 지금 DB와 다른 점으로 새 단계를 만든다
    python -m app.migrate check          models.py와 DB가 같은지 본다
"""
import sys
from contextlib import contextmanager
from pathlib import Path

from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.config import Config
from alembic.migration import MigrationContext
from alembic.script import ScriptDirectory
from sqlalchemy import Connection, Engine, inspect, text

from . import models  # noqa: F401
from .db import Base, engine

FIRST = "0001"  # 마이그레이션을 쓰기 전에 만든 DB는 이 단계와 구조가 같다
LOCK = 20270104  # 서버 여러 대가 함께 켜져도 한 번만 돈다


def _config(connection: Connection | None = None) -> Config:
    config = Config()
    config.set_main_option("script_location", str(Path(__file__).parent / "migrations"))
    config.set_main_option("path_separator", "os")
    config.set_main_option("file_template", "%%(rev)s")
    config.attributes["connection"] = connection
    return config


@contextmanager
def _locked(target: Engine):
    with target.connect() as connection:
        postgres = connection.dialect.name == "postgresql"
        if postgres:
            connection.execute(text("set statement_timeout = 0"))
            connection.execute(text("set lock_timeout = 0"))
            connection.execute(text("select pg_advisory_lock(:k)"), {"k": LOCK})
            connection.commit()
        try:
            yield connection
            connection.commit()
        finally:
            connection.rollback()
            if postgres:
                connection.execute(text("select pg_advisory_unlock(:k)"), {"k": LOCK})
                connection.commit()
                connection.invalidate()  # 시간 제한을 푼 연결은 다시 쓰지 않는다


def head() -> str:
    return ScriptDirectory.from_config(_config()).get_current_head()


def upgrade(target: Engine = engine) -> None:
    with _locked(target) as connection:
        tables = inspect(connection).get_table_names()
        if "students" in tables and "alembic_version" not in tables:
            command.stamp(_config(connection), FIRST)
            connection.commit()
        command.upgrade(_config(connection), "head")


def current(target: Engine = engine) -> str | None:
    with target.connect() as connection:
        return MigrationContext.configure(connection).get_current_revision()


def differences(target: Engine = engine) -> list:
    """models.py와 DB가 다른 점. 비어 있어야 정상이다."""
    with target.connect() as connection:
        return compare_metadata(MigrationContext.configure(connection, opts={"compare_type": True}), Base.metadata)


def new(message: str, target: Engine = engine) -> None:
    with _locked(target) as connection:
        number = f"{len(list(ScriptDirectory.from_config(_config()).walk_revisions())) + 1:04d}"
        command.revision(_config(connection), message, autogenerate=True, rev_id=number)


if __name__ == "__main__":
    match sys.argv[1:]:
        case []:
            upgrade()
            print(f"DB 구조: {current()}")
        case ["new", message]:
            new(message)
        case ["check"]:
            found = differences()
            print("\n".join(map(str, found)) or "models.py와 DB가 같습니다")
            sys.exit(bool(found))
        case _:
            sys.exit(__doc__)
