"""학교가 PDF로 낸 비교과 가이드북과 시간표 책자를 화면용 자료에 넣는다. 혼자 실행하지 않고 build_data.py가 부른다.

받아 오는 일은 fetch_programs.py와 fetch_timetable.py가 하고, 나누는 규칙은 data/hansung/guide_rules.json에 있다.
"""
import hashlib
import re
from collections import defaultdict

SCALE = {"공모전·대회": 0.6, "소모임·멘토링": 0.6, "봉사": 0.6, "현장체험활동": 0.6}


def base_name(name: str) -> str:
    """해마다, 학기마다 바뀌는 말을 떼어 같은 프로그램끼리 모은다."""
    name = re.sub(r"\[(인재인증|재맞고|대플|2026[^\]]*|거점형 특화프로그램)\]'?\s*", "", name)
    name = re.sub(r"^\s*(제\s*\d+회\s*)?(20)?26\s*(학년도|년도|년|학년)?\s*(-\s*(1\)|2\)|1|2|여름|겨울))?\s*(학기)?\s*", "", name)
    name = re.sub(r"^(제\s*\d+회|[12]학기|여름방학|겨울방학|하계방중|동계방학)\s*|\s*\((26[-_][12](학기)?|[1-3]차|방중)\)$", "", name.strip())
    return re.sub(r"\s+", " ", name).strip().removesuffix("’").strip()


def low(points: str) -> int:
    return int(re.match(r"\d+", points)[0]) if re.match(r"\d+", points) else 0


def merge(items: list[dict]) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for i in items:
        key = base_name(i["name"])
        p = out.setdefault(key, {**i, "name": key, "terms": [], "all": []})
        p["terms"] = sorted({*p["terms"], *i["terms"]})
        p["all"] += [int(x) for x in re.findall(r"\d+", i["points"])]
        if i.get("note"):
            p["note"] = i["note"]
    for p in out.values():
        a, b = min(p["all"]), max(p.pop("all"))
        p["points"] = f"{a}~{b}" if a != b else str(a)
    return out


def apply_guide(data: dict, guide: dict, rules: dict, problems: list[str]) -> None:
    keep = [i for i in guide["items"] if i["dept"] not in rules["skipDepts"]]
    major = [i for i in keep if i["area"] == "전공" and not re.search(rules["everyone"], i["name"])]
    found = merge([i for i in keep if i not in major and not re.search(rules["skip"], i["name"])])
    known = {p["id"]: p for p in data["programs"]}
    used = set()

    def fill(p: dict, name: str) -> dict:
        g = found.get(name)
        if not g:
            problems.append(f"가이드북에 없는 비교과 이름: {name}")
            return {}
        used.add(name)
        return {"points": low(g["points"]), "host": g["dept"], "area": g["area"], "type": g["kind"], "source": "guide2026"} | (
            {"pointsText": g["points"]} if "~" in g["points"] else {})

    for ident, name in rules["same"].items():  # 이미 있는 실제 비교과. 비어 있던 점수와 학기를 채운다
        p, new = known[ident], fill(known[ident], name)
        if not new:
            continue
        if p.get("url") and p["points"]:  # 학교 시스템에서 확인한 값이 더 새것이다
            new = {k: new[k] for k in ("area", "type", "source")}
        else:
            p.pop("note", None)
            p["terms"], p["confirmed"] = found[name]["terms"], True
        p.update(new)
    for ident, name in rules["replace"].items():  # 지어낸 비교과를 비슷한 실제 비교과로 바꾼다. 업무 칩은 그대로 둔다
        p = known[ident]
        p.update({"name": name, "confirmed": True, "terms": found[name]["terms"] if name in found else p["terms"], **fill(p, name)})
        for key in ("sample", "note", "desc"):
            p.pop(key, None)
    data["programs"] = [p for p in data["programs"] if p["id"] not in rules["drop"]]
    for name, g in found.items():
        if name in used:
            continue
        chips = next((c for pattern, c in rules["chips"] if re.search(pattern, name)), rules["otherChips"]).split()
        data["programs"].append({
            "id": "g-" + hashlib.sha1(name.encode()).hexdigest()[:8], "name": name, "kind": "비교과", "points": low(g["points"]),
            "scale": 1 if low(g["points"]) >= 100 else SCALE.get(g["kind"], 0.3), "terms": g["terms"], "target": g.get("note") or "전 학년",
            "chips": [{"chip": c, "w": round(1 / len(chips), 2)} for c in chips], "confirmed": True, "host": g["dept"], "chipsDraft": True,
            "area": g["area"], "type": g["kind"], "source": "guide2026", **({"pointsText": g["points"]} if "~" in g["points"] else {})})

    order = [t["id"] for t in data["tracks"]]
    for g in merge(major).values():
        ids = {t for pattern, ts in rules["tracks"] if re.search(pattern, g["name"]) for t in ts.split()}
        if not ids - set(order) and ids:
            data["trackPrograms"].append({"name": g["name"], "desc": "", "points": f"{g['points']}pt", "tracks": [t for t in order if t in ids],
                                          "host": g["dept"], "terms": g["terms"], "type": g["kind"], "source": "guide2026"})
        elif ids:
            problems.append(f"가이드북 규칙에 없는 트랙: {ids - set(order)}")
        else:
            print("트랙을 정하지 못해 뺀 비교과:", g["name"])


def real_timetable(data: dict, book: dict, ahead: tuple[int, int]) -> list[dict]:
    """지난 학기는 실제 시간표 그대로, 아직 안 나온 다음 학기는 작년 같은 학기 시간표로 예상한다."""
    loose = [r for r in book["online"] if len(r["section"]) <= 10]  # 전부 온라인이거나 시간이 안 정해진 분반은 요일 없이 넣는다
    rows = [dict(r) for r in [*book["rows"], *loose]]
    opened = defaultdict(set)
    for r in rows:
        opened[r["courseId"]].add(f"{r['year']}-{r['semester']}")
    for r in book["online"]:
        opened[r["courseId"]].add(f"{r['year']}-{r['semester']}")
    for c in data["courses"]:
        if c["id"] in opened:
            c["opened"] = sorted(opened[c["id"]])
        if c["category"] == "선필교양" and c["id"] in book["areas"]:
            c["area"] = book["areas"][c["id"]]
            c.pop("areaDraft", None)
    year, semester = ahead
    if not any((r["year"], r["semester"]) == ahead for r in rows):
        rows += [{k: r[k] for k in ("semester", "courseId", "section", "day", "start", "end", "online", "professor", "room") if k in r} | {"year": year, "sample": True}
                 for r in [*book["rows"], *loose] if (r["year"], r["semester"]) == (year - 1, semester)]
    return rows
