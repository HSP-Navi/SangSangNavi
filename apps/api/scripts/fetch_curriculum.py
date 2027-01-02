"""한성대 홈페이지에 공개된 트랙별 교육과정·과목 소개·비교과·졸업요건과 학사일정을 받아 data/hansung/raw.json으로 저장한다.

    uv run python scripts/fetch_curriculum.py [받은 페이지를 둘 폴더]

받은 페이지는 폴더에 남아 다시 실행하면 이어서 받는다. 새로 받으려면 폴더를 비운다.
이 결과를 화면용 데이터로 바꾸는 일은 build_data.py가 한다.
"""
import datetime as dt
import json
import re
import sys
import time
from collections import OrderedDict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import httpx
from bs4 import BeautifulSoup, Tag

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "hansung" / "raw.json"
CACHE = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/hansung-pages")
BASE = "https://www.hansung.ac.kr"
# 단과대학 사이트와, 메뉴를 읽을 아무 페이지
SITES = {"HmnArt": 5613, "SclScn": 5295, "Design": 5173, "Engineering": 4908, "CreCon": 2768, "global": 1516, "LibArt": 5415}
KINDS = {"교육과정소개": "curriculum", "교육과정": "curriculum", "교과목로드맵": "roadmap", "교육과정로드맵": "roadmap",
         "비교과프로그램": "programs", "트랙졸업요건": "graduation", "졸업요건": "graduation"}
CATEGORY = {"전기": "전공기초", "전필": "전공필수", "전선": "전공선택", "교필": "필수교양", "선필교": "선필교양", "일교": "일반교양",
            "전공기초": "전공기초", "전공필수": "전공필수", "전공선택": "전공선택", "기초": "전공기초", "필수": "전공필수", "선택": "전공선택"}

http = httpx.Client(timeout=20, follow_redirects=True, headers={"User-Agent": "Mozilla/5.0"})
deadline = time.monotonic() + float(sys.argv[2]) if len(sys.argv) > 2 else float("inf")


class Later(Exception):
    """정해 둔 시간이 지났다. 다시 실행하면 이어서 받는다."""


def fetch(url: str) -> str:
    path = CACHE / (re.sub(r"\W+", "_", url.removeprefix(BASE)).strip("_") + ".html")
    for attempt in range(4):
        if path.exists():
            break
        if time.monotonic() > deadline:
            raise Later
        try:
            r = http.get(url)
            r.raise_for_status()
            path.write_text(r.text, encoding="utf-8")
        except httpx.HTTPError:
            time.sleep(1 + attempt)
    return path.read_text(encoding="utf-8")


def page(url: str) -> BeautifulSoup:
    return BeautifulSoup(fetch(url), "html.parser")


def body(soup: BeautifulSoup) -> Tag:
    return soup.select_one("#contentsEditHtml") or soup.select_one(".contents") or soup


def clean(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def absolute(href: str) -> str:
    return href if href.startswith("http") else BASE + href


def menus() -> list[dict]:
    """왼쪽 메뉴에서 트랙 이름과 교육과정·비교과·졸업요건 주소를 모은다. 없어진 트랙도 섞여 있다."""
    found: dict[tuple, dict] = OrderedDict()
    for site, number in SITES.items():
        for a in page(f"{BASE}/{site}/{number}/subview.do").find_all("a", href=re.compile(r"/\d+/subview")):
            kind = KINDS.get(re.sub(r"\s+", "", a.get_text()))
            if not kind:
                continue
            heads = [clean(li.find("a").get_text()) for li in a.find_parents("li") if li.find("a")]
            name = next((h for h in heads[1:] if re.sub(r"\s+", "", h) not in KINDS), "")
            if name:
                found.setdefault((site, name), {}).setdefault(kind, absolute(a["href"]))
    return [{"site": s, "name": n, "pages": p} for (s, n), p in found.items()]


def table_courses(root: Tag) -> list[dict]:
    """'학년 | 학기 | 교과구분 | ...' 표와 글로벌인재대학의 '교과목명 | 학년/학기 | 학점' 표를 읽는다."""
    rows = []
    for table in root.find_all("table"):
        lines = table.find_all("tr")
        heads = [clean(c.get_text()) for c in lines[0].find_all(["th", "td"])] if lines else []
        if "교과목" not in heads and "교과목명" not in heads:
            continue
        for line in lines[1:]:
            cells = line.find_all(["td", "th"])
            if len(cells) != len(heads):
                continue
            cell = dict(zip(heads, cells, strict=True))
            get = lambda k, c=cell: clean(c[k].get_text()) if k in c else ""  # noqa: E731
            when = re.findall(r"\d", get("학년/학기")) or [get("학년"), get("학기")]
            link = cell.get("교과목", line).find("a", href=re.compile("artclView"))
            rows.append({
                "code": get("교과목코드") or None, "name": get("교과목") or get("교과목명"),
                "category": CATEGORY.get(re.sub(r"\s+", "", get("교과구분") or get("구분"))),
                "grade": when[0], "term": when[1] if len(when) > 1 else "", "credits": re.sub(r"\D.*", "", get("학점")) or None,
                "detail": absolute(link["href"]) if link else None,
            })
    return rows


def module_courses(root: Tag) -> tuple[list[dict], list[dict]]:
    """모듈형 교육과정 페이지의 모듈 카드를 읽는다."""
    modules, rows = [], []
    for card in root.select(".modcard"):
        code, title = clean(card.select_one(".mcode").get_text()), clean(card.select_one("h4").get_text())
        outcome = card.select_one(".outcome")
        if outcome and outcome.b:
            outcome.b.extract()
        modules.append({"name": f"{code} {title}", "outcome": clean(outcome.get_text()) if outcome else ""})
        for item in card.select("li.course"):
            grade, _, terms = clean(item.select_one(".yr").get_text()).partition("-")
            link = item.find("a")
            m = re.search(r"/curriculum/(\w+/\d+)/artclList\.do#(\w+)-", link["href"]) if link else None
            rows.append({"code": m[2] if m else None, "list": f"{BASE}/curriculum/{m[1]}/artclList.do" if m else None,
                         "name": clean((link or item.select("span")[-1]).get_text()),
                         "category": CATEGORY.get(clean(item.select_one(".req").get_text())),
                         "grade": grade, "terms": re.findall(r"\d", terms), "module": f"{code} {title}"})
    return modules, rows


def detail(url: str) -> str:
    """교과목 소개 글. 쪽수가 많아 필요한 줄만 찾는다."""
    m = re.search(r'<p class="content">(.*?)</p>', fetch(url), re.S)
    return clean(BeautifulSoup(m[1], "html.parser").get_text(" ")) if m else ""


def calendar(year: int, month: int) -> list[dict]:
    """학사일정 한 달치. 달을 바꿔 부르는 화면이라 POST로 받는다."""
    path = CACHE / f"calendar_{year}_{month}.html"
    if not path.exists():
        r = http.post(f"{BASE}/hansung/6096/subview.do", data={
            "year": year, "year2": year, "month": month, "schdulType": "MONTH", "siteId": "hansung", "fnctNo": 39})
        r.raise_for_status()
        path.write_text(r.text, encoding="utf-8")
    soup = BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")
    text = clean(soup.select_one(".alb-body").get_text(" ")) + " 상기 일정"
    date = r"(\d{4})\.(\d\d)\.(\d\d)\(.\)"
    found = re.findall(rf"{date}(?: ~ {date})? (.+?)(?= \d{{4}}\.\d\d\.\d\d\(| 상기 일정)", text)
    return [{"title": clean(f[6]), "from": "-".join(f[:3]), "to": "-".join(f[3:6] if f[3] else f[:3])} for f in found]


def main() -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    tracks = menus()
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(page, [u for t in tracks for u in t["pages"].values()]))
        lists: dict[str, list[dict]] = {}
        for t in tracks:
            root = body(page(t["pages"]["curriculum"]))
            t["courses"] = table_courses(root)
            t["modules"], t["module_courses"] = module_courses(root)
            for row in t["module_courses"]:
                if row["list"]:
                    lists.setdefault(row["list"], [])
            for kind in ("programs", "graduation"):
                if kind in t["pages"]:
                    t[kind] = [clean(x) for x in body(page(t["pages"][kind])).get_text("\n").splitlines() if clean(x)]
        for url, soup in zip(lists, pool.map(page, lists), strict=True):
            lists[url] = table_courses(soup)
        urls = list(dict.fromkeys(r["detail"] for rows in [*(t["courses"] for t in tracks), *lists.values()]
                                  for r in rows if r["detail"]))
        print(f"트랙 {len(tracks)}개, 과목 소개 {len(urls)}쪽")
        try:
            details = dict(zip(urls, pool.map(detail, urls), strict=True))
        except Later:
            done = sum((CACHE / (re.sub(r'\W+', '_', u.removeprefix(BASE)).strip('_') + '.html')).exists() for u in urls)
            sys.exit(f"시간이 다 되어 멈췄습니다 ({done}/{len(urls)}). 다시 실행하면 이어서 받습니다")
    today = dt.date.today()
    months = [divmod(today.year * 12 + today.month - 1 + i, 12) for i in range(8)]
    events = {(e["title"], e["from"]): e for y, m in months for e in calendar(y, m + 1)}
    schedule = sorted(events.values(), key=lambda e: (e["from"], e["to"]))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"fetched": dt.date.today().isoformat(), "tracks": tracks, "lists": lists, "details": details,
                               "schedule": schedule},
                              ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)} 저장")


if __name__ == "__main__":
    main()
