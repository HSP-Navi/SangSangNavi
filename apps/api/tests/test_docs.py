"""문서에 적힌 주소가 실제로 있고, 학생이 쓰는 주소가 빠짐없이 문서에 있는지."""
import re
from pathlib import Path

from app.main import app

ROOT = Path(__file__).resolve().parent.parent
DOCS = next(d for d in (ROOT / "docs", ROOT.parent / "docs") if d.is_dir())
FOUND = re.compile(r"((?:GET|POST|PUT|PATCH|DELETE)(?:`?[·,] ?`?(?:GET|POST|PUT|PATCH|DELETE))*) (/api/(?:\{[^}]*\}|[^\s`?{])*)")


def spoken(text: str) -> set[tuple[str, str]]:
    return {(m, re.sub(r"\{[^}]*\}", "{}", path).rstrip(".,")) for methods, path in FOUND.findall(text) for m in re.findall(r"[A-Z]+", methods)}


def real() -> set[tuple[str, str]]:
    return {(m.upper(), re.sub(r"\{[^}]*\}", "{}", p)) for p, ms in app.openapi()["paths"].items() for m in ms}


def test_documents_match_server():
    api, screen = (spoken((DOCS / n).read_text(encoding="utf-8")) for n in ("API.md", "SCREEN_API.md"))
    known = real()
    assert not {x for x in screen if x not in known}
    assert not {x for x in api if x not in known}
    assert {x for x in known if x not in (("GET", "/api/health"), ("GET", "/api/live"))} <= api, known - api
