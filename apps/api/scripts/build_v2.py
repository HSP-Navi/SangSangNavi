"""2차 시안(docs/handoff-v2, 2026-12-30)이 늘려 준 자료를 넣는다. 혼자 실행하지 않고 build_data.py가 부른다.

- apply_design  직업 172개와 하는 일 네 가지(3차 시안에 있는 20개는 docs/handoff-v3/data.json 값), 트랙의 짧은 코드, 졸업불가 코드, 게시판
- fill_people   예시 학생이 들은 과목을 하나하나 채우고, 뽐내기의 예시를 넣는다

지금 화면은 3차 시안(docs/handoff-v3)이다. 그 화면이 그대로 쓰는 값(검사 문항, 포트폴리오 칸, 수업방, 김지우의 기록)은
build_main.py가 넣은 것을 여기서 건드리지 않는다. 2차 시안에 있던 값은 docs/handoff-v2/data.json에서, 사람이 정한 값은 data/hansung/v2.json에서 읽는다.
"""
import hashlib
from collections import Counter

from build_main import WEIGHTS, flat

SOURCE = "직업 이름은 한성대 홈페이지 트랙소개의 졸업 후 진로, 하는 일은 예시"
MUST = ("사고와 표현", "AI와 SW 기초", "한성 이마기난스", "영어커뮤니케이션 독해/작문", "영어커뮤니케이션 청취/회화")
GRADES = ("A0", "B+", "A+", "B0", "A0", "B+")
POINT = {"A+": 4.5, "A0": 4.0, "A": 4.0, "A-": 3.7, "B+": 3.5, "B0": 3.0, "B": 3.0, "C+": 2.5, "C0": 2.0}
NOW = (2026, 2)


def apply_design(data: dict, design: dict, own: dict, now: dict, problems: list[str]) -> None:
    chip = {c["code"]: c for c in data["chips"]}
    color = {k: next(c["key"] for c in data["colors"] if c["code"] == k) for k in design["KS"]}
    code_of = {ident: code for code, ident in own["tracks"].items()}
    for t in data["tracks"]:
        t["code"] = code_of[t["id"]]
        if t["name"] != design["TN"][t["code"]]:
            problems.append(f"트랙 {t['id']}: 시안에는 {design['TN'][t['code']]}")
        t["careers"] = design["TJ"][t["code"]]

    old = {j["id"]: j for j in data["jobs"]}
    named = {flat(n): i for i, j in old.items() for n in [j["name"], *j.get("aliases", [])]}
    jobs, used = [], {}
    for row in design["JOBS"]:
        name = row["n"]
        codes, says = now["J"][name].split() if name in now["J"] else row["t"], now["JD"].get(name, row["d"])  # 3차 시안에 있는 직업 20개는 그 글로
        ident = own["jobs"].get(name) or named.get(flat(name)) or "job-" + hashlib.sha1(name.encode()).hexdigest()[:8]
        if ident in used:
            problems.append(f"직업 {name}: {used[ident]}와 같은 id {ident}")
        used[ident] = name
        was = old.get(ident, {})
        phrase = {t["chip"]: t["name"] for t in was.get("tasks", [])}
        job = {"id": ident, "field": color[design["TASK"][codes[0]][0]], "name": name, "summary": says,
               "tasks": [{"name": phrase.get(chip[c]["id"], chip[c]["label"]), "chip": chip[c]["id"], "w": w} for c, w in zip(codes, WEIGHTS, strict=True)],
               "prep": was.get("prep") or None, "tracks": [own["tracks"][t] for t, names in design["TJ"].items() if name in names and t in own["tracks"]], "source": SOURCE}
        if was and was["name"] != name:
            job["aliases"] = [was["name"]]
        if was.get("steps"):
            job["steps"] = was["steps"]
        jobs.append(job)
    left = [j for i, j in old.items() if i not in used]
    side = {c["id"]: c["color"] for c in data["chips"]}
    taken = {s["name"] for s in data["streetJobs"]}
    # 우리 학교 트랙과 바로 안 이어지는 직업은 이름과 설명만 있는 목록으로 옮긴다
    data["streetJobs"] += [{"id": f"street:{j['name']}", "name": j["name"], "field": j["field"], "sub": side[j["tasks"][1]["chip"]], "summary": j["summary"]} for j in left if j["name"] not in taken]
    data["jobs"] = jobs
    for key in ("jobCertificates", "requiredCertificates"):
        data[key] = {i: v for i, v in data[key].items() if i in used}

    data["graduationCodes"] = design["CODE"]
    data["boards"] = own["boards"]


def fix_roads(data: dict, own: dict, problems: list[str]) -> None:
    by_name, known = {j["name"]: j["id"] for j in data["jobs"]}, {j["id"] for j in data["jobs"]}
    for r in data["seniorRoads"]:
        if r["id"] in own["roads"]:
            r["destination"] = by_name[own["roads"][r["id"]]]
        if r["destination"] not in known:
            problems.append(f"{r['id']}: 시안에 없는 직업 {r['destination']}")
    names = own["roadNames"]
    if len(names) != len(data["seniorRoads"]) or len({*names}) != len(names):
        problems.append(f"선배 별명 {len(names)}개, 선배 계획 {len(data['seniorRoads'])}개")
    for r, name in zip(data["seniorRoads"], names, strict=False):
        r["nickname"] = name
    t, (one, two) = own["transferRoad"], own["transferRoad"]["tracks"]
    of = {c["name"]: c["id"] for c in data["courses"] if {one, two} & {*c["tracks"]}}
    problems.extend(f"편입생 선배: 없는 과목 {n}" for _, n in t["leaves"] if n not in of)
    data["seniorRoads"].append({"id": f"pr-{len(names) + 1}", "title": t["title"], "nickname": t["nickname"], "admission": "편입", "track1": one, "track2": two, "destination": by_name[t["destination"]],
                                "colorMix": {"green": 0.4, "orange": 0.3, "rose": 0.3}, "imports": 12, "keywords": t["keywords"], "story": t["story"], "sample": True,
                                "leaves": [{"term": term, "kind": "교과", "refId": of[n]} for term, n in t["leaves"] if n in of]})


class Filler:
    """예시 학생의 지난 학기를 실제 과목으로 채운다. 학기, 학년, 졸업 기준에 맞는 것부터 고르고 늘 같은 결과가 나온다."""

    def __init__(self, data: dict, pick_sections):
        self.courses = {c["id"]: c for c in data["courses"]}
        self.programs = {p["id"]: p for p in data["programs"]}
        self.kind = {x["id"]: x.get("kind", "비교과") for k in ("programs", "outsideItems", "systemItems") for x in data[k]} | dict.fromkeys(self.courses, "교과")
        self.now = [r for r in data["timetable"] if (r["year"], r["semester"]) == NOW]
        self.pick_sections = pick_sections
        self.units = {u["name"]: [t["appId"] for t in u["tracks"] if t.get("appId")] for c in data["majorCatalog"] for u in c["units"]}

    def dept(self, track: str | None) -> str:
        return next((n for n, ids in self.units.items() if track in ids and n != "상상력인재학부"), "")

    def score(self, c: dict, term: int, s: dict, have: set[str], tally: Counter) -> float:
        year, p = (term + 1) // 2, s["profile"]
        if (1 if term % 2 else 2) not in c["terms"] or c["id"] in have:
            return 0
        for n, t in enumerate(x for x in (p["track1"], p["track2"]) if x):
            if t in c["tracks"]:
                v = c.get("byTrack", {}).get(t, c)
                if v["grade"] > year or tally[f"track{n + 1}"] >= 39:
                    return 0
                return {"전공기초": 80, "전공필수": 62, "전공선택": 48}[v["category"]] - (year - v["grade"]) * 4
        if c["category"] == "필수교양":
            return 100 if c["name"] in MUST and p["admission"] == "신입" else 0
        if c["category"] == "전공기초" and not p["track1"] and set(c["tracks"]) & set(self.units.get(p.get("dept"), [])):
            return 70 if tally["basic"] < 3 else 0
        if c["category"] == "선필교양":
            new = c.get("area") not in {self.courses[i].get("area") for i in have if i in self.courses}
            return (56 if new else 44 if year < 3 else 30) if tally["pick"] < 15 else 3
        return 40 if c["category"] == "일반교양" and tally["other"] < 3 else 2 if c["category"] == "일반교양" else 0

    def tally(self, s: dict, have: set[str]) -> Counter:
        out, p = Counter(), s["profile"]
        for c in (self.courses[i] for i in have if i in self.courses):
            key = "track1" if p["track1"] in c["tracks"] else "track2" if p["track2"] and p["track2"] in c["tracks"] else {"선필교양": "pick", "일반교양": "other", "전공기초": "basic"}.get(c["category"], "etc")
            out[key] += c["credits"]
        return out

    def fill(self, s: dict, full: int = 16) -> None:
        """지난 학기는 학점이 full을 넘을 때까지, 지금 학기는 시간이 안 겹치는 것으로 채운다."""
        p, history = s["profile"], s["history"]
        now, first = p["currentTerm"], 5 if p["admission"] != "신입" else 1
        for term in range(first, now + 1):
            while sum(self.courses[h["refId"]]["credits"] for h in history if h["term"] == term and h["refId"] in self.courses) < full:
                have = {h["refId"] for h in history} | {x["refId"] for r in s["roadmaps"] for x in r["leaves"]}
                tally = self.tally(s, have)
                best = sorted(((self.score(c, term, s, have, tally), -i, c) for i, c in enumerate(self.courses.values())), key=lambda x: (-x[0], -x[1]))
                doing = [h["refId"] for h in history if h["term"] == term and h["refId"] in self.courses]
                c = next((c for v, _, c in best if v > 0 and (term < now or len(self.pick_sections([*doing, c["id"]], self.now)) > len(self.pick_sections(doing, self.now)))), None)
                if c is None:
                    break
                n = sum(h["id"].startswith("hf-") for h in history) + 1
                history.append({"id": f"hf-{n}", "kind": "교과", "refId": c["id"], "term": term, **({"status": "done", "grade": GRADES[n % len(GRADES)]} if term < now else {"status": "doing"})})

    def points(self, s: dict) -> None:
        """비교과 점수도 활동 하나하나로 맞춘다. 한 학기에 200점까지."""
        want, history, now = s["points"], s["history"], s["profile"]["currentTerm"]
        worth = lambda h: self.programs.get(h["refId"], {}).get("points", 0)  # noqa: E731
        got = lambda: sum(worth(h) for h in history if h["status"] == "done")  # noqa: E731
        order = sorted((x for x in self.programs.values() if x["points"]), key=lambda x: (-x["points"], x["id"]))
        for term in [t for _ in range(4) for t in range(1 if s["profile"]["admission"] == "신입" else 5, now)]:
            have = {h["refId"] for h in history} | {x["refId"] for r in s["roadmaps"] for x in r["leaves"]}
            room = min(want - got(), 200 - sum(worth(h) for h in history if h["term"] == term))
            x = next((x for x in order if x["points"] <= room and x["id"] not in have and (1 if term % 2 else 2) in x["terms"]), None)
            if x:
                n = sum(h["id"].startswith("hp-") for h in history) + 1
                history.append({"id": f"hp-{n}", "kind": "비교과", "refId": x["id"], "term": term, "status": "done"})
        s["points"] = got()


def fill_people(data: dict, design: dict, own: dict, pick_sections) -> None:
    f = Filler(data, pick_sections)
    for s in data["exampleStudents"]:
        want, p = own["students"][s["id"]], s["profile"]
        for key in ("otherCredits", "otherCreditsLabel"):
            p.pop(key, None)
        p["currentTerm"] = now = want.get("currentTerm", p["currentTerm"])
        p["dept"] = want.get("dept") or f.dept(p["track1"])
        if "nickname" in want:
            s["nickname"] = want["nickname"]
        if "transfer" in want:  # 편입 전에 들은 것은 과목이 아니라 영역별 학점으로 적는다
            t = p["transfer"] = want["transfer"]
            s["history"] = [h for h in s["history"] if h["term"] >= 5]
            p["otherCredits"] = {"track1": t["base"] + t["must"] + t["choice"], "track2": 0, "liberal": t["liberalMust"] + t["liberalPick"], "free": t["free"]}
            p["otherCreditsLabel"] = "편입 인정 학점"
        main = s["roadmaps"][0]
        for x in main["leaves"]:  # 이미 지난 학기와 지금 학기의 계획은 기록이 된다
            if x["term"] <= now and x["refId"] not in {h["refId"] for h in s["history"]}:
                done = x["term"] < now
                s["history"].append({"id": f"hm-{x['id']}", "kind": x["kind"], "refId": x["refId"], "term": x["term"], "status": "done" if done else "doing",
                                     **({"grade": "A0"} if done and x["kind"] == "교과" else {})})
        for r in s["roadmaps"]:
            r["leaves"] = [x for x in r["leaves"] if x["term"] > now]
        s["experiences"] = [e for e in s["experiences"] if e["refId"] in f.kind]
        for e in s["experiences"]:
            e["term"] = max(e["term"], 5 if p["admission"] != "신입" else 1)
            if e["refId"] not in {h["refId"] for h in s["history"]}:
                s["history"].append({"id": f"hx-{e['id']}", "kind": f.kind[e["refId"]], "refId": e["refId"], "term": e["term"], "status": "done"})
        if s["id"] == "jiwoo":  # 시안에 적힌 기록 그대로 둔다
            continue
        f.fill(s)
        f.points(s)
        marks = [(POINT[h["grade"]], f.courses[h["refId"]]["credits"]) for h in s["history"] if h.get("grade") in POINT and h["refId"] in f.courses]
        p["gpa"] = round(sum(a * b for a, b in marks) / sum(b for _, b in marks), 2) if marks else None
        s["timetable"] = {"2026-2": pick_sections([h["refId"] for h in s["history"] if h["status"] == "doing" and h["kind"] == "교과"], f.now)}
    colleges = {t["id"]: t["college"] for t in data["tracks"]}
    blank = {"y1": "", "y3": "", "y5": ""}
    for w in own["friends"]:
        data["exampleFriends"].append({
            "id": w["id"], "nickname": w["nickname"], "code": w["code"],
            "profile": {"name": "예시 학생", "entryYear": w["entryYear"], "admission": w["admission"], "unit": "일반 모집단위", "college": colleges[w["track1"]], "dayNight": "주간",
                        "track1": w["track1"], "track2": w["track2"], "currentTerm": 4},
            "history": [{"id": f"h-{i}", "kind": "교과", "refId": c, "term": 4, "status": "doing"} for i, c in enumerate(w["doing"], 1)], "experiences": [], "points": 0,
            "shareScope": w["scope"], "stage": "set", "candidates": [],
            "roadmaps": [{"id": "r-main", "name": "첫 번째 길", "destination": w["goal"], "track1": w["track1"], "track2": w["track2"], "starred": True, "future": blank, "leaves": []}]})
    for w in data["exampleFriends"]:
        now = w["profile"]["currentTerm"]
        doing = {h["refId"] for h in w["history"]}
        for r in data["exampleRooms"]:  # 방에 있는 사람은 그 수업을 듣고 있거나 들었어야 한다
            if w["id"] in r["members"] and r["refId"] not in doing:
                w["history"].append({"id": f"h-{len(w['history']) + 1}", "kind": "교과", "refId": r["refId"], "term": now, "status": "doing"})
        f.fill(w)
        lived = [h for h in w["history"] if h["status"] == "done" and f.courses[h["refId"]]["tracks"]][:9]
        w["experiences"] = [{"id": f"e-{n}", "refId": h["refId"], "kind": "교과", "title": f.courses[h["refId"]]["name"], "term": h["term"], "chips": [f.courses[h["refId"]]["chips"][0]["chip"]],
                             "intention": "unsure", "confirmed": True, "scale": 1} for n, h in enumerate(lived, 1)]
    data["exampleShowcase"] = [{"id": i, "likes": likes} for i, likes in own["showcase"].items()]

    for p in data["loungePosts"]:
        p.setdefault("color", None)
    known = {p["t"]: p for p in design["POSTS"]}
    for n, (title, more) in enumerate(own["posts"].items(), len(data["loungePosts"]) + 1):
        p, date = known[title], more["date"]
        replies = [r.split(": ", 1) for r in p["r"]]
        data["loungePosts"].append({
            "id": f"lp-{n}", "board": more["board"], "track1": more.get("track1"), "track2": more.get("track2"), "color": more.get("color"), "tag": "질문", "title": title, "body": p["c"], "author": p["w"],
            "replies": len(replies), "date": date, "comments": [{"id": f"lc-{n}-{i}", "author": w, "body": t, "date": date} for i, (w, t) in enumerate(replies, 1)]})
