"""공개 자료(raw.json)와 사람이 적은 자료를 합쳐 화면용 data/mock.json을 만든다.

    uv run python scripts/build_data.py

들어가는 것
- docs/handoff/mock.json      화면 뼈대에서 뽑은 원본. 직업, 검사 문항, 멘토처럼 학교 자료가 아닌 것은 그대로 쓴다
- data/hansung/raw.json       fetch_curriculum.py가 받은 한성대 공개 자료
- data/hansung/manual.json    그림으로만 공개된 로드맵, 졸업요건 요약, 직업과 트랙 연결
- data/hansung/tags.json     과목과 비교과마다 해 보게 되는 일. tag_items.py가 소개 글을 읽고 붙인다
- data/hansung/job_courses.json  직업마다 먼저 들으면 좋은 전공 과목. pick_core.py가 고른다
- data/hansung/chips.txt      이름만 보고 붙인 옛 초안. tags.json에 없는 과목만 이것을 쓴다
- data/hansung/examples.json  가상의 예시 학생과 선배 계획
- docs/handoff-1230/data.json 새 화면(2026-12-30)에서 바뀐 고정 값
- docs/handoff-v2/data.json   2차 시안(2026-12-30)에서 바뀐 고정 값. data/hansung/v2.json과 함께 build_v2.py가 넣는다
- docs/handoff-final1/data.json  거의 최종 시안(2027-01-02)의 직업, 공지, 선배, 예시 대화. data/hansung/final.json과 함께 build_final.py가 넣는다
- docs/handoff-v3/data.json   3차 시안(2026-12-30, 지금 화면)에 적힌 고정 값. 여기 있는 직업 20개의 글은 이것을 쓴다
- data/hansung/more.json, notices.json  알리미 규칙, 교외활동, 실제 공지. build_more.py가 넣는다

규칙을 어기는 자료(없는 과목, 그 학기에 안 열리는 과목 등)가 있으면 멈추고 알려 준다.
"""
import html
import json
import re
from collections import Counter, OrderedDict
from pathlib import Path

from build_final import apply_final
from build_guide import apply_guide
from build_main import add_people, apply_main
from build_more import add_more, apply_screen, pick_sections
from build_v2 import Filler, apply_design, fill_people, fix_roads

ROOT = Path(__file__).resolve().parent.parent
DOCS = next(d for d in (ROOT / "docs", ROOT.parent / "docs") if d.is_dir())
SOURCE = ROOT / "data" / "hansung"
FIRST = ["kic", "lit", "web", "bigdata", "ux", "vmd", "biz", "policy"]  # 화면에 원래 있던 트랙. 공유 과목은 이쪽을 먼저 적는다
COLLEGE = {"art": "예술 계열", "hum": "인문·문화 계열", "soc": "사회과학 계열", "des": "디자인 계열", "it": "IT 계열"}
COLLEGE_BY_TRACK = {"lit": "인문·문화 계열", "ai": "IT 계열", "sec": "IT 계열", "mobility": "IT 계열", "startup": "상상력인재학부"}
LIMIT = {t: "창의융합대학 학과라 다른 곳 학생은 2트랙 모집정원의 30% 안에서 뽑아요" for t in ("lit", "ai", "sec", "mobility")}
LIMIT["startup"] = "2트랙으로만 고를 수 있어요"
LIBERAL = {"기초교양 학부", "소양핵심교양학부", "자율교양학부"}
MUST_LIBERAL = {"사고와 표현", "AI와 SW 기초", "한성 이마기난스", "영어커뮤니케이션 독해/작문", "영어커뮤니케이션 청취/회화"}
SKIP_EVENT = re.compile("시무식|종무식|협의회|수업일수|개시일|방학")
FOREIGN = re.compile("유학생|한국어 (청취|작문|독해|발표와 토론|텍스트 이해|회화|말하기)|학술 한국어")  # 유학생 전용 교양
SAME_TRACK = {"문학문화콘텐츠학과": "문학문화콘텐츠트랙"}  # 학과 쪽에는 과목 코드와 소개가 없어 예전 트랙 쪽에서 찾는다
MAJOR_NEED = 15  # 트랙마다 채워야 하는 전공필수 학점
problems: list[str] = []


def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def norm(name: str) -> str:
    return re.sub(r"[\sㆍ·・]", "", name)


def parse_chips(text: str) -> list[dict]:
    pairs = [x.split(":") for x in text.split()]
    total = sum(int(w) for _, w in pairs)
    return [{"chip": c, "w": round(int(w) / total, 2)} for c, w in pairs]


def read_chips() -> dict[str, list[dict]]:
    out = {}
    for line in (SOURCE / "chips.txt").read_text(encoding="utf-8").splitlines():
        if line.strip() and not line.startswith("#"):
            chips, _, names = line.partition("|")
            for name in names.split(";"):
                if name.strip():
                    out[norm(name)] = parse_chips(chips)
    return out


# ---------------------------------------------------------------- 과목


def track_rows(page: dict, raw: dict) -> list[dict]:
    """트랙 한 곳의 과목 줄. 모듈형 트랙은 코드·학점·소개를 과목 목록에서 찾아 붙인다."""
    if page["courses"]:
        twin = next((p for p in raw["tracks"] if p["name"] == SAME_TRACK.get(page["name"])), {"courses": []})
        codes = {norm(c["name"]): c for c in twin["courses"]}
        return [c if c["code"] else {**c, **{k: codes.get(norm(c["name"]), c)[k] for k in ("code", "detail")}} for c in page["courses"]]
    rows = []
    for c in page["module_courses"]:
        same = next((r for r in raw["lists"].get(c["list"], []) if r["code"] == c["code"]), {})
        for term in c["terms"] or ["1", "2"]:
            rows.append({**c, "term": term, "credits": same.get("credits"), "detail": same.get("detail")})
    return rows


def collect(tracks: "OrderedDict[str, dict]", raw: dict, manual: dict) -> list[dict]:
    """과목마다 어느 트랙에서 어떤 구분으로 몇 학년 몇 학기에 여는지 모은다. 과목 코드가 다르면 이름이 같아도 다른 과목이다."""
    found: "OrderedDict[str, dict]" = OrderedDict()

    def add(key: str, track: str | None, row: dict, confirmed: bool) -> None:
        name = re.sub(r"(영어커뮤니케이션 .+?) Ⅰ$", r"\1", row["name"])
        c = found.setdefault(key, {"id": key, "name": name, "code": row.get("code"), "credits": None, "desc": "",
                                   "in": OrderedDict(), "confirmed": False})
        if not row["grade"].isdigit() and row["grade"].endswith("대"):  # 창업트랙은 학년 칸에 과목을 여는 다른 대학을 적는다
            c["host"] = row["grade"]
        c["credits"] = c["credits"] or row.get("credits")
        c["desc"] = c["desc"] or raw["details"].get(row.get("detail") or "", "")
        c["confirmed"] = c["confirmed"] or confirmed
        info = c["in"].setdefault(track, {"category": row["category"] or "전공선택", "grade": 9, "terms": set(), "module": row.get("module")})
        info["grade"] = min(info["grade"], int(row["grade"]) if row["grade"].isdigit() else 2 if c.get("host") else 1)
        info["terms"].add(int(row["term"]))

    for track, t in tracks.items():
        for n, row in enumerate(t["rows"]):
            key = row.get("code") or f"{track}-{norm(row['name'])}"
            add(key, track, row, confirmed=bool(row.get("code")) and bool(row["category"]))
    for track, t in manual["imageTracks"].items():
        unit = tracks[track]["unit"]
        for name, category, when in t["courses"]:
            same = next((c for c in found.values() if norm(c["name"]) == norm(name)
                         and any(tracks[x]["unit"] == unit for x in c["in"])), None)
            for grade, term in (w.split("-") for w in when.split()):
                add(same["id"] if same else f"{track}-{norm(name)}", track,
                    {"name": name, "category": category, "grade": grade, "term": term}, confirmed=False)
    for page in raw["tracks"]:
        if page["name"] in LIBERAL:
            for row in page["courses"]:
                if not re.search(r"^영어커뮤니케이션 .+ [ⅡⅢ]$", row["name"]):  # 수준별 분반이라 하나로 본다
                    add(row["code"], None, row, confirmed=True)
    return list(found.values())


def build_courses(tracks: "OrderedDict[str, dict]", raw: dict, manual: dict) -> list[dict]:
    chips, tags, rows, skipped, new = read_chips(), load(SOURCE / "tags.json"), collect(tracks, raw, manual), [], []
    for tid, t in tracks.items():
        mine = [(c, c["in"][tid]) for c in rows if tid in c["in"]]
        t["basic"] = sum(i["category"] == "전공기초" for _, i in mine)
        t["offered"] = sum(int(c["credits"] or 3) for c, i in mine if i["category"] == "전공필수")
    order = {t: i for i, t in enumerate([*FIRST, *(t for t in tracks if t not in FIRST)])}
    out = []
    for c in rows:
        tag = tags.get("course:" + norm(c["name"])) or {"chips": chips.get(norm(c["name"]))}
        if not tag["chips"]:
            if not c["in"].keys() - {None} and FOREIGN.search(c["name"]):
                skipped.append(c["name"])
                continue
            new.append(c["name"])
            tag = {"chips": [{"chip": "research", "w": 1.0}], "related": False}
        def must(track: str, info: dict) -> bool:
            if info["category"] == "전공기초":
                return tracks[track]["basic"] == 1
            return info["category"] == "전공필수" and tracks[track]["offered"] <= MAJOR_NEED

        used = sorted((t for t in c["in"] if t), key=lambda t: (t not in FIRST, c["in"][t]["category"] == "전공선택", order[t]))
        main = c["in"][used[0] if used else None]
        required = must(used[0], main) if used else c["name"] in MUST_LIBERAL
        course = {"id": c["id"], "name": c["name"], "credits": int(c["credits"] or 3), "category": main["category"],
                  "track": used[0] if used else None, "grade": main["grade"], "terms": sorted(main["terms"]),
                  "confirmed": c["confirmed"], "chips": tag["chips"]}
        if tag.get("related") is False:
            course["general"] = True
        if len(used) > 1:
            course["sharedTrack"] = used[1]
        if main["module"]:
            course["module"] = main["module"]
        if required:
            course["required"] = True
        if c["desc"]:
            course["desc"] = c["desc"]
        if c.get("host"):
            course["host"] = c["host"]
        course["tracks"] = used
        # 트랙마다 이수구분이나 학년이 다른 과목은 트랙별로도 적어 둔다
        info = {t: {"category": i["category"], "grade": i["grade"], "terms": sorted(i["terms"]), "required": must(t, i)}
                for t, i in ((t, c["in"][t]) for t in used)}
        if len({json.dumps(i) for i in info.values()}) > 1:
            course["byTrack"] = info
        out.append(course)
    print(f"과목 {len(out)}개, 유학생 전용이라 뺀 과목 {len(skipped)}개")
    if new:
        print(f"새 과목 {len(new)}개는 아직 꼬리표가 없어 추천에 안 나온다. tag_items.py를 돌리고 다시 합친다: {', '.join(new[:10])}")
    rank = lambda c: (c["track"] is not None, order.get(c["track"], 0), c["grade"], c["terms"][0], c["category"])  # noqa: E731
    return sorted(out, key=rank)


# ---------------------------------------------------------------- 트랙과 비교과


def catalog_tracks(base: dict, raw: dict, manual: dict) -> "OrderedDict[str, dict]":
    pages = {norm(p["name"]): p for p in raw["tracks"]}
    out = OrderedDict()
    for college in base["majorCatalog"]:
        for unit in college["units"]:
            for t in unit["tracks"]:
                page = pages.get(norm(t["name"]))
                # 글로벌인재대학은 외국인 유학생만 고를 수 있고, 자기설계전공은 정해진 과목이 없다
                if page is None or page["site"] == "global":
                    continue
                t["appId"] = t["id"]
                out[t["id"]] = {"catalog": t, "unit": unit["id"], "college": COLLEGE_BY_TRACK.get(t["id"]) or
                                COLLEGE["art" if unit["id"] == "art" else college["id"]], "page": page, "rows": track_rows(page, raw)}
    for tid, t in out.items():
        if not t["rows"] and tid not in manual["imageTracks"]:
            problems.append(f"과목이 없는 트랙: {tid}")
    return out


def build_tracks(base: dict, tracks: "OrderedDict[str, dict]", manual: dict) -> list[dict]:
    before = {t["id"]: t for t in base["tracks"]}
    out = []
    for tid in [*FIRST, *(t for t in tracks if t not in FIRST)]:
        t, old = tracks[tid], before.get(tid, {})
        row = {"id": tid, "name": t["catalog"]["name"], "college": t["college"], "goal": old.get("goal") or t["catalog"]["learn"],
               "careers": old.get("careers") or t["catalog"]["jobs"], "modules": [m["name"] for m in t["page"]["modules"]],
               "certification": manual["certification"].get(tid, []),
               "majorRequired": {"need": MAJOR_NEED, "offered": t["offered"]}, "source": t["page"]["pages"]["curriculum"]}
        if tid in LIMIT:
            row["selectionLimit"] = LIMIT[tid]
        if tid in manual["imageTracks"]:
            row["note"] = manual["imageTracks"][tid]["note"]
        out.append(row)
    return out


def track_programs(tracks: "OrderedDict[str, dict]", manual: dict) -> list[dict]:
    """트랙 홈페이지에 적힌 트랙 전용 비교과. '이름 / 설명 / 비교과포인트 20pt' 순서로 적혀 있다."""
    merged: "OrderedDict[tuple, dict]" = OrderedDict()

    def add(track: str, name: str, desc: str, points: str | None) -> None:
        item = merged.setdefault((name, desc, points), {"name": name, "desc": desc, "points": points, "tracks": []})
        if track not in item["tracks"]:
            item["tracks"].append(track)

    for ids, name, desc, points in manual["trackPrograms"]:
        for tid in ids.split():
            add(tid, name, desc, points)
    by_hand = {tid for row in manual["trackPrograms"] for tid in row[0].split()}
    for tid, t in tracks.items():
        lines = [x for x in t["page"].get("programs", []) if "_JW_MS_" not in x]
        if tid in by_hand or not lines or "프로그램없음" in lines[0]:
            continue
        if not any("pt" in x for x in lines):  # 창의융합대학은 점수 없이 이름과 설명만 번갈아 적혀 있다
            pairs = list(zip(lines[::2], lines[1::2], strict=False))
            if len(lines) % 2 == 0 and all(len(a) < 40 and len(b) >= 20 for a, b in pairs):
                for name, desc in pairs:
                    add(tid, name, desc, None)
            continue
        buffer, last = [], None
        for line in lines:
            if re.search(r"포인트.*\d+\s*pt|^[^\d]{0,6}\d+\s*pt$", line):
                point = re.sub(r"^.*?포인트\s*", "", line)
                if buffer:
                    last = [tid, buffer[0], " ".join(buffer[1:]), point]
                    if buffer[0] != "프로그램명":
                        merged.setdefault(("pending", len(merged)), {"row": last})
                elif last:
                    last[3] += f", {point}"
                buffer = []
            else:
                buffer.append(line)
    for key in [k for k in merged if k[0] == "pending"]:
        add(*merged.pop(key)["row"])
    return list(merged.values())


def build_programs(base: dict, manual: dict) -> list[dict]:
    real = [{"id": i, "name": n, "kind": "비교과", "points": 0, "scale": scale, "terms": terms, "target": "전 학년",
             "chips": parse_chips(chips), "confirmed": False, "host": host, "desc": desc,
             "note": "실제로 운영하는 비교과예요. 점수는 공개된 자료가 없어 0점으로 뒀어요."}
            for i, n, host, terms, scale, chips, desc in manual["programs"]]
    return [{**p, "sample": True} for p in base["programs"]] + real


def add_portal(data: dict, portal: dict, picks: dict) -> None:
    """스마트자기관리시스템 첫 화면에서 옮긴 비교과를 전교생용과 트랙용으로 나눠 넣는다."""
    found = {p["id"]: p for p in portal["programs"]}
    placed = [x["id"] for x in picks["everyone"] + picks["tracks"]] + [*picks["update"], *picks["skip"]]
    problems.extend(f"비교과 {i}: 분류표에 한 번만 있어야 함 ({placed.count(i)}번)" for i in {*found, *placed}
                    if placed.count(i) != 1 or i not in found)
    if problems:
        return
    chips, tracks = {c["id"] for c in data["chips"]}, {t["id"] for t in data["tracks"]}

    def common(p: dict) -> dict:
        extra = {"apply": p["apply"], "run": p["run"], "unit": p["unit"], "url": p["url"]}
        return extra | ({"capacity": p["capacity"]} if p["capacity"] else {})

    def term(p: dict) -> int:  # 8월 말에 시작하는 2학기 활동이 있어 끝나는 달로 본다. 겨울방학은 2학기로 친다
        return 1 if 3 <= int(p["run"][1][5:7]) <= 8 else 2

    for x in picks["everyone"]:
        p = found[x["id"]]
        item = {"id": f"hsp-{x['id']}", "name": x["name"], "kind": "비교과", "points": p["points"] or 0, "scale": x["scale"],
                "terms": [term(p)], "target": x.get("target", "학교 시스템에서 확인"), "chips": parse_chips(x["chips"]),
                "confirmed": True, "host": p["host"], "chipsDraft": True, **common(p)}
        if x.get("desc"):
            item["desc"] = x["desc"]
        if p["points"] is None:
            item["note"] = "학교 시스템에 점수가 적혀 있지 않아 0점으로 뒀어요."
        problems.extend(f"비교과 {x['name']}: 없는 업무 칩 {c['chip']}" for c in item["chips"] if c["chip"] not in chips)
        data["programs"].append(item)
    known = {p["id"]: p for p in data["programs"]}
    for number, ident in picks["update"].items():
        p, item = found[number], known[ident]
        item.update({"points": p["points"], "host": p["host"], "confirmed": True, **common(p)})
        for key in ("sample", "note"):
            item.pop(key, None)
    for x in picks["tracks"]:
        p, ids = found[x["id"]], x["tracks"].split()
        problems.extend(f"비교과 {x['name']}: 없는 트랙 {t}" for t in ids if t not in tracks)
        data["trackPrograms"].append({"name": x["name"], "desc": x.get("desc", ""), "points": f"{p['points']}pt", "tracks": ids,
                                      "host": p["host"], **common(p)})


# ---------------------------------------------------------------- 예시 학생과 선배 계획


class Finder:
    def __init__(self, data: dict):
        self.courses = {c["id"]: c for c in data["courses"]}
        self.others = {x["id"]: x for k in ("programs", "outsideItems", "systemItems") for x in data[k]}
        self.color = {c["id"]: c["color"] for c in data["chips"]}

    def course(self, name: str, tracks: list[str | None], where: str) -> dict:
        same = [c for c in self.courses.values() if norm(c["name"]) == norm(name)]
        if not same:
            problems.append(f"{where}: 없는 과목 {name}")
            return next(iter(self.courses.values()))
        # 이름이 같은 과목이 여럿이면 내 트랙 과목을 고른다
        return next((c for t in tracks if t for c in same if t in c["tracks"]), same[0])

    def check(self, course: dict, term: int, tracks: list[str | None], where: str) -> None:
        views = [course.get("byTrack", {}).get(t, course) for t in tracks if t in course["tracks"]] or [course]
        if not any((term - 1) % 2 + 1 in v["terms"] and (term + 1) // 2 >= v["grade"] for v in views):
            problems.append(f"{where}: {course['name']}은(는) {course['grade']}학년 {course['terms']}학기 과목인데 {term}번째 학기에 있음")

    def mix(self, leaves: list[dict]) -> dict:
        """경로에 담긴 활동의 업무 칩을 색별로 더한 비율."""
        total = Counter()
        for leaf in leaves:
            item = self.courses.get(leaf["refId"]) or self.others[leaf["refId"]]
            for c in item.get("chips", []):
                total[self.color[c["chip"]]] += c["w"] * item.get("scale", 1)
        whole = sum(total.values())
        return {k: round(v / whole, 2) for k, v in total.most_common()}


def bucket(course: dict, profile: dict) -> str:
    if not course["track"]:
        return "free" if course["category"] == "일반선택" else "liberal"
    mine = course.get("tracks") or [course["track"], course.get("sharedTrack")]
    return next((k for k in ("track1", "track2") if profile.get(k) and profile[k] in mine), "free")


def move_student(s: dict, plan: dict, old: dict[str, dict], find: Finder) -> dict:
    """예시 학생이 들은 과목을 실제 과목으로 바꾼다. 영역별 이수 학점의 합은 그대로 둔다."""
    s, profile = json.loads(json.dumps(s)), s["profile"]
    tracks = [profile["track1"], profile["track2"]]
    credits = Counter({k: v for k, v in profile["otherCredits"].items()})

    def swap(row: dict) -> dict:
        name, *term = plan[row["refId"]]
        new = find.course(name, tracks, s["id"])
        row["refId"], row["term"] = new["id"], (term or [row["term"]])[0]
        if row.get("grade") != "인정":
            find.check(new, row["term"], tracks, s["id"])
        return new

    for h in s["history"]:
        if h["kind"] == "교과":
            before = old[h["refId"]]
            after = swap(h)
            if h["status"] == "done":
                credits[bucket(before, profile)] += before["credits"]
                credits[bucket(after, profile)] -= after["credits"]
    for i, (name, term, grade) in enumerate(plan["+"]):
        c = find.course(name, tracks, s["id"])
        if grade != "인정":
            find.check(c, term, tracks, s["id"])
        s["history"].append({"id": f"h-r{i + 1}", "kind": "교과", "refId": c["id"], "term": term, "status": "done", "grade": grade})
        credits[bucket(c, profile)] -= c["credits"]
    for key, value in credits.items():
        if value < 0:
            problems.append(f"{s['id']}: 목록에 없는 이수 학점이 모자람 ({key} {value})")
    s["profile"]["otherCredits"] = {k: credits[k] for k in dict.fromkeys([*profile["otherCredits"], *credits]) if credits[k] or k in profile["otherCredits"]}
    for e in s["experiences"]:
        if e["kind"] == "교과":
            c = swap(e)
            e["title"] = c["name"]
            if not any(e.get(k) for k in ("role", "result", "memo")):  # 직접 적은 경험은 학생이 고른 칩을 그대로 둔다
                known = [x["chip"] for x in c["chips"]]
                e["chips"] = [x for x in e["chips"] if x in known] or known[:2]
            e.pop("required", None)
            if c.get("required"):
                e["required"] = True
    for r in s["roadmaps"]:
        for leaf in r["leaves"]:
            if leaf["kind"] == "교과":
                swap(leaf)
    return s


def build_road(r: dict, path: str, find: Finder) -> dict:
    leaves = []
    for step in path.split(";"):
        term, _, what = step.strip().partition(" ")
        if what in find.others:
            if (int(term) - 1) % 2 + 1 not in find.others[what].get("terms", [1, 2]):
                problems.append(f"{r['id']}: {what}은(는) {term}번째 학기에 열리지 않음")
            leaves.append({"term": int(term), "kind": find.others[what]["kind"], "refId": what})
        else:
            c = find.course(what, [r["track1"], r["track2"]], r["id"])
            find.check(c, int(term), [r["track1"], r["track2"]], r["id"])
            if not {r["track1"], r["track2"]} & set(c["tracks"]):
                problems.append(f"{r['id']}: {what}은(는) 두 트랙의 과목이 아님")
            leaves.append({"term": int(term), "kind": "교과", "refId": c["id"]})
    return {**{k: v for k, v in r.items() if k != "path"}, "leaves": leaves, "colorMix": find.mix(leaves), "sample": True}


# ---------------------------------------------------------------- 합치기


def plain(value):
    """홈페이지에서 온 글에 남은 &lt; 같은 표시를 글자로 바꾼다."""
    if isinstance(value, str):
        return html.unescape(html.unescape(value))  # 두 번 바뀐 것도 있다
    if isinstance(value, list):
        return [plain(v) for v in value]
    return {k: plain(v) for k, v in value.items()} if isinstance(value, dict) else value


def main() -> None:
    base = load(DOCS / "handoff" / "mock.json")
    raw, manual, examples = (load(SOURCE / f"{n}.json") for n in ("raw", "manual", "examples"))
    old_courses = {c["id"]: c for c in base["courses"]}
    data = {k: v for k, v in base.items() if k != "derivedReference"}  # 옛 과목으로 계산한 대조표라 뺀다
    tracks = catalog_tracks(data, raw, manual)
    data["_meta"] = {
        "source": "한성대학교 홈페이지 공개 자료와 예시 데이터", "fetchedAt": raw["fetched"], "madeBy": "backend/scripts/build_data.py",
        "real": ["tracks", "courses", "trackPrograms", "schedule", "majorCatalog", "notices", "programs 중 sample이 없는 것", "ruleSets의 liberalSplit과 termCap", "timetable 중 sample이 없는 것", "leaveRule", "graduationCodes"],
        "example": ["exampleStudents", "seniorRoads", "peerRoads", "peerSample", "timetable 중 sample이 true인 것(작년 같은 학기로 예상)", "mentors", "loungePosts", "seniorQuotes",
                    "visits", "programs 중 sample이 true인 것", "exampleFriends", "exampleLinks", "exampleRooms", "exampleShowcase", "alumni", "jobs 중 source가 예시인 것"],
        "draft": ["courses[].chips", "courses 중 areaDraft가 true인 것의 area", "chipsDraft가 true인 것의 chips", "notices의 tracks와 chips", "prereqDraft가 true인 과목의 prereq", "jobs[].steps"],
    }
    data["colleges"] = [*base["colleges"], COLLEGE["art"]]
    data["courses"] = build_courses(tracks, raw, manual)
    data["tracks"] = build_tracks(base, tracks, manual)
    data["programs"] = build_programs(base, manual)
    data["trackPrograms"] = track_programs(tracks, manual)
    add_portal(data, load(SOURCE / "portal_programs.json"), load(SOURCE / "portal_picks.json"))
    screen, more = load(DOCS / "handoff-1230" / "data.json"), load(SOURCE / "more.json")
    apply_screen(data, screen, more)
    apply_guide(data, load(SOURCE / "guide_programs.json"), load(SOURCE / "guide_rules.json"), problems)
    navi, own = load(DOCS / "handoff-main" / "data.json"), load(SOURCE / "main.json")
    apply_main(data, navi, own, problems)
    known = {j["id"]: j for j in data["jobs"]}
    for job, ids in manual["jobTracks"].items():
        known[job]["tracks"] = list(dict.fromkeys([*known[job]["tracks"], *ids.split()]))
        problems.extend(f"직업 {job}: 없는 트랙 {t}" for t in ids.split() if t not in tracks)
    design, v2 = load(DOCS / "handoff-v2" / "data.json"), load(SOURCE / "v2.json")
    apply_design(data, design, v2, load(DOCS / "handoff-v3" / "data.json"), problems)

    # 화면은 제목에서 '트랙 변경', '수강신청'을 찾아 안내를 붙인다
    events = [{**e, "title": e["title"].replace("트랙변경 신청", "트랙 변경신청")} for e in raw["schedule"]
              if e["to"] >= raw["fetched"] and not SKIP_EVENT.search(e["title"])]
    data["schedule"] = [{"id": f"sc-{i}", **e} for i, e in enumerate(events, 1)]

    tags = load(SOURCE / "tags.json")
    for p in data["programs"]:
        if tag := tags.get("program:" + p["id"]):
            p["chips"] = tag["chips"]
            if not tag["related"]:
                p["general"] = True
    for kind, rows in (("program:", data["programs"]), ("outside:", data["outsideItems"])):
        for p in rows:
            if fields := tags.get(kind + p["id"], {}).get("fields"):
                p["fields"] = fields  # 어울리는 관심 분야. 없으면 어느 분야에나 맞는다

    find = Finder(data)
    data["exampleStudents"] = [move_student(s, examples["students"][s["id"]], old_courses, find) for s in base["exampleStudents"]]
    roads = [{**r, "story": examples["existingRoads"][r["id"]][1] or r["story"], "path": examples["existingRoads"][r["id"]][0]}
             for r in base["seniorRoads"]]
    data["seniorRoads"] = [build_road(r, r["path"], find) for r in roads + examples["roads"]]
    fix_roads(data, v2, problems)
    for p in data["loungePosts"]:
        p.update(examples["posts"].get(p["id"], {}))
    add_more(data, more, load(SOURCE / "notices.json"), load(SOURCE / "timetable.json"), Finder(data).mix)
    add_people(data, own, pick_sections)
    fill_people(data, design, v2, pick_sections)
    apply_final(data, load(DOCS / "handoff-final1" / "data.json"), load(SOURCE / "final.json"), Filler(data, pick_sections), problems)

    names, core = {c["name"] for c in data["courses"]}, load(SOURCE / "job_courses.json")
    for j in data["jobs"]:  # 그 직업 트랙의 전공 과목 중 먼저 들으면 좋은 것. pick_core.py가 고른다
        if best := [n for n in core.get(j["id"], {}).get("courses", []) if n in names]:
            j["courses"] = best

    if problems:
        raise SystemExit("고칠 곳:\n- " + "\n- ".join(problems))
    (ROOT / "data" / "mock.json").write_text(json.dumps(plain(data), ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"트랙 {len(data['tracks'])}개, 비교과 {len(data['programs'])}개, 트랙 비교과 {len(data['trackPrograms'])}개, "
          f"선배 계획 {len(data['seniorRoads'])}개, 일정 {len(data['schedule'])}개")


if __name__ == "__main__":
    main()
