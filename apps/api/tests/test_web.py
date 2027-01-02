"""서버가 함께 내보내는 화면 파일. 새로 빌드해 넣었을 때 빠진 것이 없는지."""
import re

import pytest

from app.config import ROOT

WEB = ROOT / "web"
pytestmark = pytest.mark.skipif(not (WEB / "index.html").exists(), reason="화면을 아직 빌드하지 않았다 (sh scripts/build_web.sh)")


def test_page_has_its_files(client):
    index = client.get("/").text
    files = re.findall(r'(?:src|href)="\./([\w./-]+)"', index)
    assert [f for f in files if f.endswith(".js")] and [f for f in files if f.endswith(".css")]
    wanted = ["sw.js", "wait.html", "vendor/pdf.min.js", "vendor/tesseract.min.js", "img/app-512.png", *files]  # 설치, 오프라인 안내, 성적표 읽기
    for src in wanted:
        assert client.get("/" + src).status_code == 200, src
    assert client.get("/app.webmanifest").json()["display"] == "standalone"


def test_page_talks_to_this_server():
    code = "".join(p.read_text(encoding="utf-8") for p in (WEB / "assets").glob("*.js"))
    for path in ("/api/screen", "/api/me", "/api/demo/start", "/api/rooms", "/api/friends", "/api/mentoring"):
        assert path in code, path
    assert "ssnavi-1" not in code  # 학생 기록은 브라우저가 아니라 서버에 저장한다


def test_browser_keeps_only_named_files(client):
    page = client.get("/")
    assert page.headers["cache-control"] == "no-cache"
    assert client.get("/", headers={"If-None-Match": page.headers["etag"]}).status_code == 304
    name = re.search(r'src="\./(assets/[\w.-]+\.js)"', page.text).group(1)
    code = client.get("/" + name, headers={"Accept-Encoding": "gzip"})
    assert "immutable" in code.headers["cache-control"] and code.headers["content-encoding"] == "gzip"
    missing = client.get("/assets/old-name.js")
    assert missing.status_code == 404 and missing.headers.get("cache-control") != "public, max-age=31536000, immutable"
