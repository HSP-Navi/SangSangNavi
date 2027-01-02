"""build_data.py가 만든 자료에 회의에서 정한 새 기능의 자료를 더한다. 혼자 실행하지 않고 build_data.py가 부른다.

- apply_screen  새 화면(docs/handoff-1230)에서 바뀐 고정 값, 학교 규정에 맞춘 교양 학점
- notices       실제 학교 공지와 비교과 신청 마감 (알리미)
- timetable     학교 책자의 실제 시간표. 아직 안 나온 다음 학기는 작년 같은 학기로 예상한다
- students      휴학했다가 돌아온 학생, 다른 진로의 계획을 함께 가진 학생
- peers         같은 트랙 학생이 무엇을 들었는지 (가상의 재학생으로 센 예시)와 재학생이 공개한 계획 예시

사람이 정한 값은 data/hansung/more.json에 있다.
"""
import random
import re
from collections import Counter, defaultdict

from build_guide import real_timetable

NOW, NEXT = "2026-2", "2027-1"  # 예시 학생들의 지금 학기와 다음 학기
LIBERAL_SPLIT = [("필수교양", 13), ("선필교양", 15), ("일반교양", 3)]  # 학교의 교양필수, 선택필수교양, 자율교양


def apply_screen(data: dict, screen: dict, more: dict) -> None:
    for key in ("colors", "aptitudeTypes", "stageNames", "screens", "abilities", "traits", "chipAbilities", "systemItems"):
        data[key] = screen[key]
    data["programs"] += [{**p, "sample": True} for p in screen["programs"]]
    data["outsideItems"] = screen["outsideItems"] + [
        {"id": f"o-link-{i:02d}", "name": name, "kind": "교외활동", "scale": 0.6, "desc": desc, "url": url, "chipsDraft": True,
         "chips": [{"chip": c, "w": round(1 / len(chips.split()), 2)} for c in chips.split()]}
        for i, (name, desc, chips, url) in enumerate(more["outside"], 1)]
    data["stages"], data["stories"] = more["stages"], more["stories"]
    rule = next(r for r in data["ruleSets"] if r["id"] == "general")
    rule["liberalSplit"] = [{"category": c, "need": n} for c, n in LIBERAL_SPLIT]
    rule["note"] = "교양은 교양필수 13, 선택필수교양 15(4개 영역 이상), 자율교양 3학점이에요. 한 학기에 18학점까지 들을 수 있고, 지난 학기 평점이 4.0 이상이면 3학점을 더 신청할 수 있어요."
    area = {f"GEN{n}": (name, n in more["liberalAreaFromGuide"]) for name, codes in more["liberalArea"].items() for n in codes.split()}
    for c in data["courses"]:
        if c["category"] == "선필교양" and c["id"] in area:
            c["area"], sure = area[c["id"]]
            if not sure:
                c["areaDraft"] = True


# ---------------------------------------------------------------- 공지


def deadline(title: str, date: str) -> str | None:
    """제목의 (~1/20), 1월 4일까지 같은 마감일을 찾는다. 못 찾으면 없음."""
    m = re.search(r"~\s*(\d{1,2})[/.](\d{1,2})(?![\d.])", title) or re.search(r"(\d{1,2})월\s*(\d{1,2})일\s*까지", title)
    if not m or not (1 <= int(m[1]) <= 12 and 1 <= int(m[2]) <= 31):
        return None
    year = int(date[:4]) + (int(m[1]) < int(date[5:7]))
    return f"{year}-{int(m[1]):02d}-{int(m[2]):02d}"


def build_notices(rows: list[dict], programs: list[dict], rule: dict, today: str) -> list[dict]:
    out, seen = [], set()

    def find(table: list, title: str) -> list[str]:
        return list(dict.fromkeys(x for pattern, xs in table if re.search(pattern, title) for x in xs.split()))

    for n in rows:
        if re.search(rule["skip"], n["title"]) or n["title"] in seen:
            continue
        seen.add(n["title"])
        out.append({"id": "n-" + re.findall(r"\d+", n["url"])[-1], "title": n["title"],
                    "kind": next((k for k, p in rule["kind"] if re.search(p, n["title"])), "안내"),
                    "due": deadline(n["title"], n["date"]), "chips": find(rule["chips"], n["title"]),
                    "tracks": find(rule["tracks"], n["title"]), "postedAt": n["date"], "url": n["url"], "board": n["board"]})
    for p in programs:
        if p.get("apply") and p["apply"][1] >= today:
            out.append({"id": f"n-{p['id']}", "title": f"{p['name']} 신청", "kind": "비교과", "due": p["apply"][1],
                        "chips": [c["chip"] for c in p["chips"]], "tracks": [], "postedAt": p["apply"][0], "url": p.get("url"),
                        "board": "스마트자기관리시스템", "refId": p["id"]})
    return out


# ---------------------------------------------------------------- 시간표


# ---------------------------------------------------------------- 계획 만들기


class Planner:
    """졸업 기준을 채우는 순서로 학기마다 과목을 고른다. 가상의 학생을 만들 때만 쓴다."""

    def __init__(self, data: dict, rng: random.Random):
        self.rng, self.courses = rng, {c["id"]: c for c in data["courses"]}
        self.of = defaultdict(list)  # 트랙별, 교양 구분별로 미리 나눠 둔다
        for c in data["courses"]:
            for key in c["tracks"] or [c["category"]]:
                self.of[key].append(c)
        self.want = {j["id"]: {t["chip"] for t in j["tasks"]} for j in data["jobs"]}

    def view(self, c: dict, track: str) -> dict:
        return c | c.get("byTrack", {}).get(track, {})

    def home(self, c: dict, tracks: list[str]) -> str | None:
        return next((t for t in tracks if t in c["tracks"]), None)

    def kind(self, c: dict, tracks: list[str]) -> tuple:
        t = self.home(c, tracks)
        return (t, self.view(c, t)["category"]) if t else (None, "타전공" if c["tracks"] else c["category"])

    def fill(self, tracks: list[str], goal: str | None, last: int) -> dict[int, list[str]]:
        """1학기부터 last학기까지 들을 과목."""
        want, taken, got, out = self.want.get(goal, set()), set(), Counter(), {}
        for term in range(1, last + 1):
            sem, grade, room, new = (term - 1) % 2 + 1, (term + 1) // 2, 18 if term < 7 else 15, []

            def add(c: dict) -> None:
                nonlocal room
                if c["id"] not in taken and c["credits"] <= room:
                    taken.add(c["id"]); new.append(c["id"]); room -= c["credits"]
                    got[self.kind(c, tracks)] += c["credits"]

            def choices(kind: tuple) -> list[dict]:
                rows = []
                for c in self.of[kind[0] or kind[1]]:
                    v = self.view(c, kind[0]) if kind[0] else c
                    if c["id"] not in taken and self.kind(c, tracks) == kind and sem in v["terms"] and v["grade"] <= grade and not c.get("host"):
                        rows.append((v.get("required", False), 3 * len(want & {x["chip"] for x in c["chips"]}) - .8 * (grade - v["grade"]) + self.rng.random(), c))
                return [c for *_, c in sorted(rows, key=lambda r: r[:2], reverse=True)]

            def until(kind: tuple, need: int, turns: int = 1) -> None:
                for c in choices(kind)[:turns]:
                    if got[kind] < need:
                        add(c)

            for c in [c for c in choices((None, "필수교양")) if c.get("required")][:3 if grade == 1 else 9]:
                add(c)
            for t in tracks:
                until((t, "전공기초"), 3)
            until((None, "선필교양"), 15, 2 if term in (2, 3) else 1)
            if term == 4:
                until((None, "일반교양"), 3)
            if term >= 2:
                for _ in range(3 if grade > 1 else 1):
                    for t in tracks:
                        until((t, "전공필수"), 15)
                        until((t, "전공선택"), 21)
            pace = -(-(130 - sum(got.values()) + sum(self.courses[i]["credits"] for i in new)) // (9 - term))
            rest = [c for t in tracks for c in choices((t, "전공선택"))][:4] + [c for k in ("선필교양", "일반교양") for c in choices((None, k))[:3]]
            for c in rest if grade > 1 else []:  # 영역을 채우고 남는 학점은 130학점에 맞춰 고르게 나눈다
                if sum(self.courses[i]["credits"] for i in new) < pace and c["credits"] == 3:
                    add(c)
            out[term] = new
        return out

    def extra(self, tracks: list[str], goal: str, have: set[str], terms: range) -> list[tuple[int, str]]:
        """다른 진로로 간다면 더할 과목. 학기마다 목표 직업에 가장 가까운 전공 두 개."""
        want, out = self.want[goal], []
        for term in terms:
            sem, grade, rows = (term - 1) % 2 + 1, (term + 1) // 2, []
            for c in {c["id"]: c for t in tracks for c in self.of[t]}.values():
                v = self.view(c, self.home(c, tracks))
                if c["id"] not in have and sem in v["terms"] and v["grade"] <= grade and not c.get("prereq"):
                    near = len(want & {x["chip"] for x in c["chips"]}) + .5 * (tracks[0] in c["tracks"])
                    rows.append((v.get("required", False), near, v["grade"], c["id"]))
            for *_, i in sorted(rows, reverse=True)[:2]:
                out.append((term, i))
                have.add(i)
        return out


# ---------------------------------------------------------------- 예시 학생


def other_plan(plan: Planner, s: dict, n: int, name: str, goal: str, tracks: list[str]) -> dict:
    now = s["profile"]["currentTerm"]
    have = {h["refId"] for h in s["history"] if h["status"] != "failed"}
    leaves = plan.extra(tracks, goal, have, range(now + 1, min(now + 4, 8) + 1))
    road = {"id": f"r-alt{n}", "name": name, "destination": goal, "track1": tracks[0], "track2": tracks[1], "starred": False,
            "leaves": [{"id": f"l-alt{n}-{i}", "kind": "교과", "refId": c, "term": t, "status": "planned"} for i, (t, c) in enumerate(leaves, 1)],
            "future": {"y1": "", "y3": "", "y5": ""}}
    if tracks != [s["profile"]["track1"], s["profile"]["track2"]]:  # 화면은 트랙이 다르면 assume을 보고 졸업 학점을 다시 센다
        road["assume"] = {"track1": tracks[0], "track2": tracks[1]}
    return road


def returning_student(plan: Planner) -> dict:
    """1년 쉬고 돌아와 진로를 고민하는 학생."""
    tracks, goal, now = ["biz", "policy"], "marketer", 4
    rows = plan.fill(tracks, goal, 8)
    grades = ["A+", "A", "B+", "B", "A", "B+"]
    s = {"id": "seoyeon", "persona": "서연", "tagline": "1년 쉬고 돌아왔어요",
         "profile": {"name": "서연", "entryYear": 2024, "admission": "신입", "unit": "일반 모집단위", "college": "사회과학 계열", "dayNight": "주간",
                     "track1": tracks[0], "track2": tracks[1], "currentTerm": now},
         "history": [], "experiences": [], "roadmaps": [], "points": 110, "shareScope": "학과 안",
         "stage": "think", "candidates": ["marketer", "culplanner", "policyplan"]}
    for term in range(1, now + 1):
        for i in rows[term]:
            c, n = plan.courses[i], len(s["history"])
            done = term < now
            s["history"].append({"id": f"h-{n + 1}", "kind": "교과", "refId": i, "term": term, "status": "done" if done else "doing"} | ({"grade": grades[n % 6]} if done else {}))
            if done and (term > 1 or n < 2):
                chips = [x["chip"] for x in c["chips"]][:2]
                s["experiences"].append({"id": f"e-{n + 1}", "refId": i, "kind": "교과", "title": c["name"], "term": term, "chips": chips,
                                         "intention": "again" if set(chips) & plan.want[goal] else "unsure", "confirmed": True, "scale": 1}
                                        | ({"required": True} if c.get("required") else {}))
    s["history"].append({"id": "h-leave", "kind": "학사제도", "refId": "s-leave", "term": 3, "status": "done", "grade": "1년"})
    s["roadmaps"].append({"id": "r-main", "name": "마케터로 가는 길", "destination": goal, "track1": tracks[0], "track2": tracks[1], "starred": True,
                          "leaves": [{"id": f"l-{t}-{n}", "kind": "교과", "refId": i, "term": t, "status": "planned"} for t in range(now + 1, 9) for n, i in enumerate(rows[t], 1)],
                          "future": {"y1": "", "y3": "", "y5": ""}})
    s["roadmaps"] += [other_plan(plan, s, 1, "문화 행사를 만드는 길", "culplanner", tracks), other_plan(plan, s, 2, "공공기관으로 가는 길", "policyplan", ["policy", "biz"])]
    return s


def add_students(data: dict, plan: Planner) -> None:
    by_id = {s["id"]: s for s in data["exampleStudents"]}
    for s in data["exampleStudents"]:  # 진로 고민 단계: none 아직 모름, think 고민 중, set 정함
        goal = next((r["destination"] for r in s["roadmaps"] if r["starred"]), None)
        s["stage"], s["candidates"] = "set" if goal else "none", []
    jiu, dohyun = by_id["jiu"], by_id["dohyun"]
    jiu["stage"], jiu["candidates"] = "think", ["archivist", "curator"]
    jiu["roadmaps"].append(other_plan(plan, jiu, 1, "전시를 만드는 길", "curator", ["kic", "lit"]))
    dohyun["roadmaps"].append(other_plan(plan, dohyun, 1, "데이터 쪽으로 간다면", "analyst", ["web", "bigdata"]))
    data["exampleStudents"].append(returning_student(plan))
    for s in data["exampleStudents"]:  # 이번 학기에 듣는 과목으로 시간표를 만든다. 1학기인 학생은 2027-1 시간표를 쓴다
        name = NEXT if s["profile"]["currentTerm"] % 2 else NOW
        doing = [h["refId"] for h in s["history"] if h["kind"] == "교과" and h["status"] == "doing"]
        doing += [x["refId"] for r in s["roadmaps"] if r["starred"] for x in r["leaves"] if x["kind"] == "교과" and x["term"] == s["profile"]["currentTerm"]]
        picked = pick_sections(dict.fromkeys(doing), [r for r in data["timetable"] if f"{r['year']}-{r['semester']}" == name])
        if picked:
            s["timetable"] = {name: picked}


def pick_sections(ids, rows: list[dict]) -> list[dict]:
    """겹치지 않는 분반을 차례로 고른다. 한 분반이 일주일에 여러 번 모이면 모두 비어 있어야 한다. 모두 겹치면 뺀다."""
    sections: dict = defaultdict(lambda: defaultdict(list))
    for r in rows:
        if r.get("day"):
            sections[r["courseId"]][r["section"]].append((r["day"], r["start"], r["end"]))
    out, busy = [], []
    for i in ids:
        for name, slots in sections.get(i, {}).items():
            if not any(d == day and a < end and start < b for day, start, end in slots for d, a, b in busy):
                busy += slots
                out.append({"refId": i, "section": name})
                break
    return out


# ---------------------------------------------------------------- 재학생


def build_peers(data: dict, plan: Planner, mix) -> tuple[dict, list[dict]]:
    """트랙마다 가상의 재학생 6명을 만들어 센다. 그중 12명의 계획은 재학생이 공개한 계획의 예시로 쓴다."""
    rng, tracks, jobs = plan.rng, {t["id"]: t for t in data["tracks"]}, {j["id"]: j for j in data["jobs"]}
    firsts = [t for t in tracks if t != "startup"]
    people = []
    for t in firsts:
        near = [x for x in firsts if x != t and tracks[x]["college"] == tracks[t]["college"]]
        for _ in range(6):
            mine = [t, rng.choice(near)]
            goals = [j for j in jobs.values() if t in j["tracks"]] or [j for j in jobs.values() if mine[1] in j["tracks"]] or list(jobs.values())
            goal, last = rng.choice(goals)["id"], rng.randint(3, 8)
            people.append({"tracks": mine, "goal": goal, "last": last, "rows": plan.fill(mine, goal, last)})
    programs = [p for p in data["programs"] if p["points"]]
    total, items = Counter(), defaultdict(Counter)
    for p in people:
        refs = [i for row in p["rows"].values() for i in row]
        near = sorted(programs, key=lambda x: (len(plan.want[p["goal"]] & {c["chip"] for c in x["chips"]}) + rng.random() * 2), reverse=True)
        p["programs"] = [(rng.choice([t for t in range(1, p["last"] + 1) if (t - 1) % 2 + 1 in x["terms"]] or [1]), x["id"]) for x in near[:p["last"] // 2]]
        for t in p["tracks"]:
            total[t] += 1
            items[t].update(refs + [i for _, i in p["programs"]])
    sample = {t: {"total": total[t], "items": dict(items[t].most_common())} for t in total}
    roads = []
    show = ["kic", "web", "biz", "ux", "bigdata", "policy", "lit", "vmd", "acc", "mobile", "media", "ai"]
    for n, t in enumerate(show, 1):
        p = next(x for x in people if x["tracks"][0] == t and x["last"] >= 4)
        job = jobs[p["goal"]]["name"]
        leaves = [{"term": term, "kind": "교과", "refId": i} for term, row in p["rows"].items() for i in row if plan.home(plan.courses[i], p["tracks"])]
        leaves += [{"term": term, "kind": "비교과", "refId": i} for term, i in p["programs"] if term <= p["last"]]
        leaves.sort(key=lambda x: x["term"])
        roads.append({"id": f"peer-{n}", "title": f"{job}에 가까워지는 {(p['last'] + 1) // 2}학년", "track1": p["tracks"][0], "track2": p["tracks"][1],
                      "destination": p["goal"], "colorMix": mix(leaves), "imports": rng.randint(0, 12), "keywords": [job, "재학생 계획"], "leaves": leaves,
                      "story": f"지금 {(p['last'] + 1) // 2}학년 {(p['last'] - 1) % 2 + 1}학기예요. {tracks[t]['name']} 수업을 중심으로 듣고 있어요.",
                      "owner": "sample", "postedAt": f"2026-12-{10 + n:02d}", "sample": True})
    return sample, roads


def add_more(data: dict, more: dict, notices: list[dict], book: dict, mix) -> None:
    """mix: 담은 활동의 업무 칩을 색 비율로 바꾸는 함수"""
    rng = random.Random(20261230)
    data["notices"] = build_notices(notices, data["programs"], more["noticeRules"], max(n["date"] for n in notices))
    data["timetable"] = real_timetable(data, book, tuple(map(int, NEXT.split("-"))))
    plan = Planner(data, rng)
    add_students(data, plan)
    data["peerSample"], data["peerRoads"] = build_peers(data, plan, mix)
