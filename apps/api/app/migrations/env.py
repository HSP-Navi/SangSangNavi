"""alembic이 부르는 파일. app/migrate.py가 DB 연결을 넘겨준다."""
from alembic import context

from app import models  # noqa: F401  표 정의를 불러온다
from app.db import Base

context.configure(connection=context.config.attributes["connection"], target_metadata=Base.metadata, compare_type=True,
                  render_as_batch=context.config.attributes["connection"].dialect.name == "sqlite")
with context.begin_transaction():
    context.run_migrations()
