"""'2026학년도 HS학생성공 비교과 교육과정 가이드북' PDF의 분야별 비교과 프로그램 목록을 data/hansung/guide_programs.json으로 저장한다.

    uv run --group scrape python scripts/fetch_programs.py [받은 파일을 둘 폴더]

스마트자기관리시스템(hsportal)은 robots.txt가 자동 수집을 막는다. 가이드북은 자동 수집을 허용하는 학교 홈페이지 공지에 있다.
"""
import json
import re
import sys
import urllib.request
import warnings
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "hansung" / "guide_programs.json"
CACHE = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/hansung-timetable")
SITE = "https://www.hansung.ac.kr/bbs/hansung/2127"
BOOK = {"title": "2026학년도 HS학생성공 비교과 교육과정 가이드북", "url": f"{SITE}/219738/artclView.do", "file": f"{SITE}/60276/download.do"}
PAGES = range(70, 87)  # 71~87쪽
KINDS = ["공모전·대회", "상담·검사", "어학·자격", "특강·워크숍", "소모임·멘토링", "현장체험활동", "봉사", "기타"]
AREAS = ["학습역량강화", "심리·상담역량강화", "진로·취업역량강화", "창업역량강화", "전공역량강화"]
SEASON = {"1": [1], "2": [2], "하계방학": [1], "동계방학": [2]}  # 여름방학은 1학기 끝, 겨울방학은 2학기 끝에 붙인다


def words(page) -> list[tuple[float, float, float, str]]:
    fix = lambda s: re.sub(r"[‧․・ㆍ]", "·", s).replace("공모전대회", "공모전·대회")
    return sorted(((y0 + y1) / 2, x0, x1, fix(w)) for x0, y0, x1, y1, w, *_ in page.get_text("words"))


def terms(text: str) -> list[int]:
    out = {t for m in re.findall(r"[12](?=\s*학기|,)", text) for t in SEASON[m]}
    if "하계" in text:
        out.add(1)
    if "동계" in text:
        out.add(2)
    return sorted(out) or [1, 2]


def read(path: Path) -> list[dict]:
    warnings.filterwarnings("ignore")
    import pymupdf
    out, area, dept, cols = [], None, None, None
    with pymupdf.open(path) as pdf:
        for number in PAGES:
            lines: list[list] = []
            for w in words(pdf[number]):
                if lines and abs(lines[-1][0] - w[0]) < 3:
                    lines[-1][1].append(w)
                else:
                    lines.append([w[0], [w]])
            rows, loose = [], []
            for y, ws in lines:
                ws.sort(key=lambda w: w[1])
                text = " ".join(w[3] for w in ws)
                if y < 95 or y > 800 or re.fullmatch(r"[A-E]", text):
                    continue
                if (found := next((a for a in AREAS if a in text), None)) and y < 130:
                    area = found
                elif re.search(r"760-\d{4}", text):
                    dept = re.sub(r"^[^가-힣A-Z]+", "", re.sub(r"\s*0?2?-?760-.*", "", text)).strip()
                elif "프로그램명" in text:
                    at = {w[3]: (w[1] + w[2]) / 2 for w in ws}
                    cols = [(at["중분류"] + at["학기"]) / 2, (at["학기"] + at["포인트"]) / 2, (at["포인트"] + at["기타"]) / 2]
                elif cols and (kind := next((w for w in ws if w[3] in KINDS and w[1] < cols[0] and w[1] > 200), None)):
                    rows.append({"y": y, "area": area, "dept": dept, "kind": kind[3], "left": kind[1], "cell": {0: [], 1: [], 2: [], 3: []}, "cols": cols})
                    loose += [(w, rows[-1]) for w in ws if w is not kind]
                elif cols:
                    loose += [(w, None) for w in ws]
            for w, row in loose:  # 두 줄로 나뉜 이름은 가장 가까운 줄에 붙인다
                row = row or min(rows, key=lambda r: abs(r["y"] - w[0]))
                middle = (w[1] + w[2]) / 2
                row["cell"][0 if w[2] <= row["left"] + 2 else 1 if middle < row["cols"][1] else 2 if middle < row["cols"][2] else 3].append(w)
            for r in rows:
                name, term, points, note = (" ".join(w[3] for w in sorted(r["cell"][k], key=lambda w: (round(w[0]), w[1]))) .strip("\u3000 ") for k in range(4))
                out.append({"area": r["area"].removesuffix("역량강화"), "dept": r["dept"], "name": name, "kind": r["kind"], "terms": terms(term), "when": term, "points": points} | ({"note": note} if note else {}))
    return out


def main() -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / "guide-2026.pdf"
    if not path.exists():
        with urllib.request.urlopen(urllib.request.Request(BOOK["file"], headers={"User-Agent": "Mozilla/5.0"}), timeout=90) as r:
            path.write_bytes(r.read())
    items = read(path)
    OUT.write_text(json.dumps({"book": BOOK, "items": items}, ensure_ascii=False, indent=None, separators=(",", ":")).replace('{"area"', '\n{"area"') + "\n", encoding="utf-8")
    print(len(items), Counter(i["area"] for i in items), "빈 칸", [i for i in items if not i["name"] or not i["points"]])


if __name__ == "__main__":
    main()
