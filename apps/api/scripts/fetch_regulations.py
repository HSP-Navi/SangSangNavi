"""한성대 공개 학사 페이지를 받아 data/regulations/*.md 로 저장한다.

학교 페이지가 바뀌면 다시 실행하고 서버를 재시작한다(시작할 때 색인한다).
    uv run python scripts/fetch_regulations.py
"""
import datetime as dt
import io
import re
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import httpx
from bs4 import BeautifulSoup, NavigableString, Tag
from pypdf import PdfReader

OUT = Path(__file__).resolve().parent.parent / "data" / "regulations"
H = "https://www.hansung.ac.kr/hansung/{}/subview.do"
SOURCES = {
    "track-guide": ("전공자율선택제(전공트랙제) 안내", H.format(6023)),
    "curriculum-system": ("교과 및 비교과 교육과정 이수체계", H.format(6217)),
    "major-credits": ("전공교육과정 이수학점", H.format(6218)),
    "liberal-credits": ("교양교육과정 이수학점", H.format(6219)),
    "extracurricular-points": ("비교과 포인트", H.format(6220)),
    "transfer-curriculum": ("편입생 이수체계", H.format(6221)),
    "regular-term": ("개설학기: 정규학기", H.format(6222)),
    "seasonal-term": ("개설학기: 계절학기", H.format(6224)),
    "course-registration": ("수강신청", H.format(6225)),
    "term-credits": ("수강학점(학점이월제)", H.format(6226)),
    "course-withdrawal": ("수강포기", H.format(6227)),
    "grades": ("시험 및 성적평가", H.format(6231)),
    "academic-warning": ("성적취득, 학사경고", H.format(6232)),
    "graduation": ("졸업 및 학위", H.format(6234)),
    "graduation-review": ("졸업사정절차", H.format(6235)),
    "early-graduation": ("조기졸업", H.format(6236)),
    "graduation-delay": ("졸업유예(학사학위취득유예)", H.format(6237)),
    "my-semester": ("학점인정: 내가그린학기", H.format(6239)),
    "credit-exchange": ("학점인정: 타대학 학점교류", H.format(6240)),
    "transfer-credits": ("편입생 학점인정", H.format(6242)),
    "department-change": ("일반전부(과)", H.format(6246)),
    "leave": ("휴학", H.format(6248)),
    "return": ("복학", H.format(6249)),
    "double-major": ("복수/부전공: 트랙제(17학번 이후)", H.format(6253)),
    "track-course-change": (
        "선택 트랙 간 전공과목 변경신청 안내",
        "https://www.hansung.ac.kr/bbs/hansung/2127/225378/artclView.do",
    ),
    "engineering-track-certification": (
        "IT공과대학 트랙 졸업 자격 기준",
        "https://hansung.ac.kr/Engineering/5018/subview.do",
    ),
    "module-guide": (
        "2026학년도 모듈형 전공교육과정 시범운영 가이드북",
        "https://hansung.ac.kr/viewer/hansung/203/383/fileDown.do",
    ),
}
BLOCK = {"p", "div", "li", "h1", "h2", "h3", "h4", "h5", "dt", "dd", "br", "tr"}


def table_text(table: Tag) -> str:
    """rowspan/colspan을 풀어 'a | b | c' 줄로 만든다."""
    grid: dict[tuple[int, int], str] = {}
    width = 0
    rows = [r for r in table.find_all("tr") if r.find_parent("table") is table]
    for y, row in enumerate(rows):
        x = 0
        for cell in row.find_all(["td", "th"], recursive=False):
            while (y, x) in grid:
                x += 1
            text = re.sub(r"\s+", " ", cell.get_text(" ", strip=True))
            span = lambda k: int(re.sub(r"\D", "", cell.get(k, "1")) or 1)  # noqa: E731
            for dy in range(span("rowspan")):
                for dx in range(span("colspan")):
                    grid[(y + dy, x + dx)] = text
            x += span("colspan")
            width = max(width, x)
    lines = []
    for y in range(len(rows)):
        cells = [grid.get((y, x), "") for x in range(width)]
        dedup = [c for i, c in enumerate(cells) if i == 0 or c != cells[i - 1]]
        if any(dedup):
            lines.append(" | ".join(dedup))
    return "\n".join(lines)


def walk(node: Tag, out: list[str]) -> None:
    for child in node.children:
        if isinstance(child, NavigableString):
            if type(child) is NavigableString:
                out.append(re.sub(r"\s+", " ", str(child)))
        elif isinstance(child, Tag):
            if child.name in {"script", "style", "noscript", "button", "form"}:
                continue
            if child.name == "table":
                out.append("\n" + table_text(child) + "\n")
                continue
            if child.name in {"h1", "h2", "h3", "h4", "h5"}:
                out.append("\n## " + re.sub(r"\s+", " ", child.get_text(" ", strip=True)) + "\n")
                continue
            if child.name in BLOCK:
                out.append("\n")
            walk(child, out)
            if child.name in BLOCK:
                out.append("\n")


def html_text(html: str) -> str:
    soup = BeautifulSoup(html, "html.parser")
    root = next((r for q in ("#contentsEditHtml", ".board-view .txt", ".board-view") if (r := soup.select_one(q))), None)
    if root is None:
        raise ValueError("본문 영역을 찾지 못했습니다")
    out: list[str] = []
    walk(root, out)
    lines = [ln.strip() for ln in "".join(out).split("\n")]
    return "\n".join(ln for ln in lines if ln and ln != "##" and "_JW_MS_" not in ln)


def pdf_text(data: bytes) -> str:
    pages = [p.extract_text() or "" for p in PdfReader(io.BytesIO(data)).pages]
    return "\n".join(f"## {i + 1}쪽\n{t.strip()}" for i, t in enumerate(pages) if t.strip())


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    today = dt.date.today().isoformat()

    def fetch(item: tuple[str, tuple[str, str]]) -> str:
        slug, (title, url) = item
        for attempt in range(4):
            try:
                res = client.get(url)
                res.raise_for_status()
                break
            except httpx.HTTPError:
                if attempt == 3:
                    raise
                time.sleep(1 + attempt)
        is_pdf = res.content[:4] == b"%PDF"
        text = pdf_text(res.content) if is_pdf else html_text(res.text)
        if len(text) < 150:
            raise ValueError(f"{slug}: 본문이 너무 짧습니다 ({len(text)}자)")
        (OUT / f"{slug}.md").write_text(
            f"---\ntitle: {title}\nurl: {url}\nfetched: {today}\n---\n{text}\n", encoding="utf-8"
        )
        return f"{slug:34} {len(text):6}자"

    # 학교 서버에 부담을 주지 않도록 동시 2건까지만 받는다.
    with httpx.Client(follow_redirects=True, timeout=40, headers={"User-Agent": "Mozilla/5.0"}) as client:
        with ThreadPoolExecutor(2) as pool:
            for line in pool.map(fetch, SOURCES.items()):
                print(line)


if __name__ == "__main__":
    main()
