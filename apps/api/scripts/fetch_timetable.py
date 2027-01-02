"""한성대 공지에 첨부된 '수강신청책자_강의정보' PDF에서 실제 시간표를 읽어 data/hansung/timetable.json으로 저장한다.

    uv run --group scrape python scripts/fetch_timetable.py [받은 파일을 둘 폴더]

종합정보시스템(info.hansung.ac.kr)의 시간표 화면은 robots.txt가 자동 수집을 막는다. 같은 내용이 학교 홈페이지 공지에
PDF로 올라오고 홈페이지는 자동 수집을 허용하므로 이것을 쓴다. 새 학기 책자가 올라오면 BOOKS에 한 줄 더하면 된다.
"""
import difflib
import json
import re
import sys
import urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "hansung" / "timetable.json"
CACHE = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/hansung-timetable")
SITE = "https://www.hansung.ac.kr/bbs/hansung/2127"
BOOKS = [
    {"year": 2026, "semester": 1, "file": f"{SITE}/60633/download.do", "url": f"{SITE}/219672/artclView.do", "title": "2026-1 수강신청책자_강의정보_260303.pdf"},
    {"year": 2026, "semester": 2, "file": f"{SITE}/63618/download.do", "url": f"{SITE}/223881/artclView.do", "title": "2026-2 수강신청책자_강의정보_260904.pdf"},
]
WORKERS = 4
CODE = re.compile(r"[A-Z][A-Z0-9]{2}\d[A-Z0-9]\d{2}")
BUILDING = {"상": "상상관", "탐": "탐구관", "미": "미래관", "우": "우촌관", "공": "공학관", "창": "창의관", "낙": "낙산관", "진": "진리관",
            "지": "지선관", "연": "연구관", "학": "학송관"}
AREA = re.compile(r"과목군\s*(예술과 스포츠|인문학적|사회과학적|과학기술|융합적)\s*상상력")

# 강의시간 안내 표(수강신청 안내 및 학업이수가이드 8쪽). 월·수·목은 75분, 화·금은 50분 단위다.
LONG = [("09:00", "10:15"), ("10:30", "11:45"), ("12:00", "13:15"), ("13:30", "14:45"), ("15:00", "16:15"), ("16:30", "17:45"),
        ("18:00", "19:15"), ("19:25", "20:40"), ("20:45", "22:00")]
SHORT = [("09:00", "09:50"), ("10:00", "10:50"), ("11:00", "11:50"), ("12:00", "12:50"), ("13:00", "13:50"), ("14:00", "14:50"),
         ("15:00", "15:50"), ("16:00", "16:50"), ("17:00", "17:50"), ("18:00", "18:50"), ("18:55", "19:45"), ("19:50", "20:40"),
         ("20:45", "21:35"), ("21:40", "22:30")]
WHEN = re.compile(r"([월화수목금토])\s*(\d{1,2})(M?)(?:\s*[-~∼～]\s*(\d{1,2})(M?))?")


def clock(day: str, a: int, am: bool, b: int, bm: bool) -> tuple[str, str]:
    """교시를 시각으로 바꾼다. 1과 1M은 각각 표의 한 칸이다. 75분 칸의 경계에 맞지 않는 교시는 50분 표를 따른다."""
    first, last = 2 * (a - 1) + am, 2 * (b - 1) + bm
    long = day in "월수목"
    start = LONG[first // 3][0] if long and first % 3 == 0 and first // 3 < len(LONG) else SHORT[a - 1][0]
    if not long and am:
        start = start[:3] + f"{int(start[3:]) + 30:02d}"
    end = LONG[last // 3][1] if long and last % 3 == 2 and last // 3 < len(LONG) else SHORT[b - 1][1]
    return start, end


def times(cell: str) -> list[tuple[str, str, str]]:
    out = []
    for d, a, am, b, bm in WHEN.findall(cell.upper()):
        if not b:
            b, bm = a, am or "M"
        if 1 <= int(a) <= int(b) <= 14:
            out.append((d, *clock(d, int(a), bool(am), int(b), bool(bm))))
    return out


def flat(cell: str | None) -> str:
    return re.sub(r"\s+", " ", cell or "").strip()


ROOM = r"(?:지하)?B?\d{2,4}(?:-\d)?"


def room(cell: str, day: str, k: int, count: int) -> str | None:
    """'상701', '탐구관\\n501호', '월:상506 목:상506', '낙101낙102'처럼 여러 가지로 적힌 강의실. k는 일주일 중 몇 번째 수업인지."""
    text = re.sub(r"\s+|\(.*?\)", "", cell)
    for days, place in re.findall(rf"([월화수목금토]+):?([가-힣]{{1,3}}{ROOM})", text):
        if day in days:
            text = place
            break
    pieces = [x for x in re.split(r"[\s,/]+", cell.strip()) if x]
    if count > 1 and len(pieces) == count and all(re.fullmatch(rf"[가-힣]{{1,3}}{ROOM}호?", x) for x in pieces):
        text = pieces[k]
    out, building = [], None
    for name, number in re.findall(rf"([가-힣]*?)({ROOM})", text):
        name = name.removeprefix("호")
        if len(name) == 2 and name[1] == "지":  # '탐지103'은 탐구관 지하
            name, number = name[0], "지" + number
        building = (BUILDING.get(name[:1], name) if len(name) <= 2 else name) or building
        if building:
            out.append(f"{building} {number}")
    return ", ".join(dict.fromkeys(out)) or (text if len(text) > 3 else None)


def section_name(cell: str) -> str:
    """분반 칸에 붙은 각주 번호('810)'은 8분반의 10번 각주)와 설명('7 (인문사회기타)')을 뗀다."""
    cell = re.sub(r"\s*\((?!.*\d\)$).*", "", cell).upper().replace("(숫자)", "")
    m = re.fullmatch(r"([0-9A-Z])\d{1,2}\)|\d{1,2}\)([0-9A-Z])", cell)
    return (m[1] or m[2]) if m else cell


def people(cell: str) -> str:
    cell = re.sub(r"\s*\(예정\)", "", cell).replace("신임교 원", "신임교원")
    if re.fullmatch(r"[가-힣]{2,4}(\s[가-힣]{2,4})+", cell):
        cell = cell.replace(" ", ", ")
    return re.sub(r"\s*[,/]\s*", ", ", cell)


def read_pages(job: tuple[str, list[int]]) -> list[tuple[int, str, list]]:
    import pdfplumber
    out = []
    with pdfplumber.open(job[0]) as pdf:
        for i in job[1]:
            page = pdf.pages[i]
            found = [t for t in page.find_tables() if len(t.rows) >= 2]
            out.append((i + 1, page.extract_text() or "", [t.extract() for t in sorted(found, key=lambda t: t.bbox[1])]))
            page.close()
    return out


def header(row: list) -> dict[str, int] | None:
    names = [re.sub(r"\s", "", c or "") for c in row]
    want = {"code": "과목코드", "section": "분반", "when": "요일및교시", "professor": "교수명", "room": "강의실", "name": "교과목명", "online": "온라인강의"}
    at = {k: next((i for i, n in enumerate(names) if v in n or (k == "code" and n == "교과목코드")), None) for k, v in want.items()}
    return at if None not in (at["code"], at["section"], at["when"]) else None


def read_book(path: Path) -> tuple[list[dict], dict[str, str]]:
    import pdfplumber
    with pdfplumber.open(path) as pdf:
        count = len(pdf.pages)
    with ProcessPoolExecutor(WORKERS) as pool:
        pages = sorted(p for part in pool.map(read_pages, [(str(path), list(range(k, count, WORKERS))) for k in range(WORKERS)]) for p in part)
    rows, areas, at, width, area = [], {}, None, 0, None
    last: dict[str, str] = {}
    for number, text, tables in pages:
        if m := AREA.search(text):
            area = f"{m[1]} 상상력"
        elif re.search(r"^일반교양", text.strip()):
            area = None
        for table in tables:
            for row in table:
                if found := header(row):
                    at, width, last = found, len(row), last if found == at else {}
                    continue
                if not at or len(row) != width:
                    continue
                raw = {k: row[i] if i is not None else None for k, i in at.items()}
                for k in ("code", "name"):  # 합친 칸은 첫 줄에만 글이 있다
                    if raw[k]:
                        last[k] = flat(raw[k])
                if raw["code"]:
                    last.pop("professor", None), last.pop("when", None), last.pop("room", None)
                for k in ("professor", "when", "room"):
                    if raw[k] is not None:
                        last[k] = raw[k]
                code, section = CODE.search(re.sub(r"\s", "", last.get("code", ""))), flat(raw["section"])
                if not code or not section:
                    continue
                if area:
                    areas.setdefault(code[0], area)
                rows.append({"page": number, "code": code[0], "name": last.get("name", ""), "section": section_name(section),
                             "professor": people(flat(last.get("professor"))), "when": flat(last.get("when")), "room": last.get("room") or "",
                             "online": online_hours(flat(raw["online"]))})
    return rows, areas


def online_hours(text: str) -> float:
    """온라인강의 칸의 '1.5H', '1.5시간', '4시간'을 시간으로 바꾼다. '-', 'X', '100% 대면'은 0이다."""
    m = re.match(r"(\d+(?:\.\d+)?)\s*(H|시간|$)", text.strip(), re.I)
    return float(m[1]) if m else 0


def plain(name: str) -> str:
    return re.sub(r"[\W_]", "", re.sub(r"[(\[※].*", "", name)).upper()


def fix_code(row: dict, known: dict[str, str], by_name: dict[str, list[str]]) -> str | None:
    """책자에 과목코드가 잘못 적힌 줄이 있다. 이름이 다른 과목과 똑같으면 그 과목으로 보고, 어느 과목인지 모르면 뺀다."""
    name, code = plain(row["name"]), row["code"]
    if code not in known or not name:
        return code if code in known else None
    mine = plain(known[code])
    if name == mine or name in mine or mine in name:
        return code
    if len(by_name.get(name, [])) == 1:
        return by_name[name][0]
    return code if difflib.SequenceMatcher(None, name, mine).ratio() >= 0.6 else None


def minutes(slot: tuple[str, str, str]) -> int:
    a, b = (int(x[:2]) * 60 + int(x[3:]) for x in slot[1:])
    return b - a


def main() -> None:
    known = {c["id"]: c["name"] for c in json.loads((ROOT / "data" / "mock.json").read_text(encoding="utf-8"))["courses"]}
    by_name = defaultdict(list)
    for code, name in known.items():
        by_name[plain(name)].append(code)
    CACHE.mkdir(parents=True, exist_ok=True)
    result, online, areas, conflicts = [], [], {}, []
    for book in BOOKS:
        path = CACHE / f"{book['year']}-{book['semester']}.pdf"
        if not path.exists():
            request = urllib.request.Request(book["file"], headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(request, timeout=90) as r:
                path.write_bytes(r.read())
        rows, found = read_book(path)
        areas |= found
        groups, hours = defaultdict(Counter), defaultdict(Counter)
        moved, dropped = set(), set()
        for r in rows:
            code = fix_code(r, known, by_name)
            if r["code"] in known and code != r["code"]:
                (moved if code else dropped).add(f"{r['page']}쪽 {r['code']} {known[r['code']]} → {r['name']}")
            if code:
                slots = tuple(dict.fromkeys(times(r["when"])))
                groups[code, r["section"]][slots, r["professor"], r["room"]] += 1
                hours[code, r["section"], slots][r["online"]] += 1
        clash, empty = [], []
        for (code, section), seen in sorted(groups.items()):
            if len({s for s, _, _ in seen if s}) > 1:
                clash.append(f"{known[code]} {section}: " + " / ".join(" ".join("".join(x[:1]) + x[1] + "~" + x[2] for x in s) for s in {s for s, _, _ in seen if s}))
            slots, professor, place = max(seen, key=lambda k: (bool(k[0]) and min(map(minutes, k[0])) >= 45, sum(n for x, n in seen.items() if x[0] == k[0]), seen[k], bool(k[1])))
            seen_hours = hours[code, section, slots]
            extra = max(seen_hours, key=lambda h: (seen_hours[h], h))  # 트랙마다 같은 수업을 다시 적는데, 가장 많이 적힌 값을 쓴다
            if not slots:
                empty.append(f"{known[code]} {section}")
                online.append({k: v for k, v in {"year": book["year"], "semester": book["semester"], "courseId": code, "section": section,
                                                 "professor": professor or None, "online": extra or None}.items() if v})
                continue
            for k, (day, start, end) in enumerate(slots):
                result.append({k: v for k, v in {"year": book["year"], "semester": book["semester"], "courseId": code, "section": section, "day": day,
                                                 "start": start, "end": end, "professor": professor or None, "room": room(place, day, k, len(slots)), "online": extra or None}.items() if v is not None})
        conflicts += [f"{book['year']}-{book['semester']} {x}" for x in clash]
        courses = {c for c, _ in groups}
        print(f"{book['year']}-{book['semester']}: 책자의 줄 {len(rows)}개, 우리 과목 {len(courses)}개, 분반 {len(groups)}개")
        print(f"  시간이 없는 분반 {len(empty)}개: {empty[:8]}\n  쪽마다 시간이 다른 분반 {len(clash)}개:", *clash, sep="\n    ")
        print(f"  코드를 바로잡은 줄: {sorted(moved)}\n  뺀 줄: {sorted(dropped)}")
    OUT.write_text(json.dumps({"books": [{k: v for k, v in b.items()} for b in BOOKS], "areas": {k: v for k, v in sorted(areas.items()) if k in known}, "conflicts": conflicts, "online": online, "rows": result},
                              ensure_ascii=False, indent=None, separators=(",", ":")).replace('{"year"', '\n{"year"') + "\n", encoding="utf-8")
    print(f"저장: {OUT.relative_to(ROOT)} {len(result)}줄, 교양 영역 {len(areas)}과목")


if __name__ == "__main__":
    main()
