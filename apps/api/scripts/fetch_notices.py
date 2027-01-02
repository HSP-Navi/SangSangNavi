"""한성대 공지 게시판의 공식 RSS에서 최근 글 제목과 주소를 받아 data/hansung/notices.json에 둔다.

    uv run python scripts/fetch_notices.py

본문은 받지 않는다. 이미 받은 글은 남겨 두고 새 글만 더한다.
"""
import html
import json
import re
import urllib.request
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "data" / "hansung" / "notices.json"
SITE = "https://www.hansung.ac.kr"
FEEDS = {"한성공지": f"{SITE}/bbs/hansung/2127/rssList.do?row=50"}


def read(url: str) -> str:
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def tag(item: str, name: str) -> str:
    found = re.search(rf"<{name}>(.*?)</{name}>", item, re.S)
    return html.unescape(re.sub(r"<!\[CDATA\[|\]\]>", "", found.group(1))).strip() if found else ""


def main() -> None:
    rows = {n["url"]: n for n in json.loads(OUT.read_text(encoding="utf-8"))} if OUT.exists() else {}
    before = len(rows)
    for board, feed in FEEDS.items():
        items = re.findall(r"<item>(.*?)</item>", read(feed), re.S)
        if not items:
            raise SystemExit(f"{board}: 글을 하나도 받지 못했어요. 주소가 바뀌었는지 확인하세요: {feed}")
        for item in items:
            url = SITE + tag(item, "link").split("?")[0]
            title = re.sub(r"\s+", " ", tag(item, "title"))
            if title.endswith("}") and title.count("{") < title.count("}"):  # 게시판이 제목 끝에 붙이는 글자
                title = title[:-1].strip()
            rows[url] = {"title": title, "url": url, "date": tag(item, "pubDate")[:10], "board": board}
    out = sorted(rows.values(), key=lambda n: (n["date"], n["url"]), reverse=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"공지 {len(out)}개 (새 글 {len(out) - before}개)")


if __name__ == "__main__":
    main()
