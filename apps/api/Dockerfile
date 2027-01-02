FROM python:3.12-slim
COPY --from=ghcr.io/astral-sh/uv:0.9 /uv /bin/uv
WORKDIR /srv
ENV UV_COMPILE_BYTECODE=1 PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PATH="/srv/.venv/bin:$PATH"
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev
COPY app app
COPY data data
COPY web web
RUN useradd -r navi
USER navi
EXPOSE 8100
HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=3 \
  CMD ["python", "-c", "import urllib.request as u; u.urlopen('http://127.0.0.1:8100/api/health', timeout=4)"]
# 먼저 DB 구조를 맞추고(비어 있으면 자료도 넣고) 서버를 켠다. exec로 켜야 멈출 때 하던 일을 마치고 끝난다
CMD ["sh", "-c", "python -m app.seed && exec uvicorn app.main:app --host 0.0.0.0 --port 8100 --workers ${WORKERS:-2} --no-access-log --timeout-graceful-shutdown 10 --proxy-headers --forwarded-allow-ips 127.0.0.1,172.16.0.0/12"]
