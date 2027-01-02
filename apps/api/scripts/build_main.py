"""새 화면(docs/handoff-main, 홈·나·함께)에 필요한 자료를 더한다. 혼자 실행하지 않고 build_data.py가 부른다.

- apply_main   직업 8개와 준비 순서, 자격증, 화면의 짧은 코드, 선수과목, 입학 유형별 졸업 기준, 휴학 때 할 일, 게시판
- add_people   예시 학생 김지우와 친구, 수업방 대화

화면에 있던 값은 docs/handoff-main/data.json에서, 사람이 정한 값은 data/hansung/main.json에서 읽는다.
"""
import re

SOURCE = "새 화면의 예시"
WEIGHTS = (0.35, 0.3, 0.2, 0.15)


def flat(name: str) -> str:
    return re.sub(r"[\s·]", "", name)


def share(codes: list[str], chip: dict[str, str]) -> list[dict]:
    return [{"chip": chip[c], "w": round(1 / len(codes), 2)} for c in codes]


def apply_main(data: dict, screen: dict, main: dict, problems: list[str]) -> None:
    chip = main["chipCodes"]
    by_chip = {c["id"]: c for c in data["chips"]}
    for code, ident in chip.items():  # 화면 코드(m1)와 정식 이름, 쉬운 설명
        by_chip[ident] |= {"code": code, "label": screen["W"][code][1], "easy": screen["EASY"][code]}
    for code, key in main["colorCodes"].items():
        next(c for c in data["colors"] if c["key"] == key)["code"] = code

    tracks = {t["name"]: t["id"] for t in data["tracks"]}
    certs = dict(main["certificates"])
    for code, ident in main["newCertificates"].items():
        name, what, where, url, *note = screen["CERT"][code]
        certs[code] = ident
        data["certificates"][ident] = {"name": name, "what": what, "where": where, "url": url} | ({"note": note[0]} if note else {})
    data["certificates"]["records"]["note"] = screen["CERT"]["rec"][4]
    data["requiredCertificates"] = {}
    jobs = {j["id"]: j for j in data["jobs"]}
    named = {flat(j["name"]): j for j in data["jobs"]}
    for name, tasks in screen["J"].items():
        ident = main["jobs"].get(name)
        if ident is None:
            ident, field, summary = main["newJobs"][name]
            codes = tasks.split()
            jobs[ident] = {"id": ident, "field": field, "name": name, "summary": summary,
                           "tasks": [{"name": screen["W"][c][1], "chip": chip[c], "w": w} for c, w in zip(codes, WEIGHTS, strict=True)],
                           "prep": " · ".join(screen["PREP"][name][1:]), "tracks": [], "source": SOURCE}
            data["jobs"].append(jobs[ident])
        job = jobs[ident] if ident else named[flat(name)]
        if flat(job["name"]) != flat(name):
            job["aliases"] = [name]
        job["steps"] = screen["PREP"][name]  # 지금, 졸업 전, 지원할 때
        near = [tracks[t] for t in screen["JT"][name].split(",")]
        job["tracks"] = list(dict.fromkeys([*job["tracks"], *near]))
        codes = screen["CJ"][name].split()
        if codes and job["id"] not in data["jobCertificates"]:
            data["jobCertificates"][job["id"]] = [certs[c.strip("!")] for c in codes]
        must = [certs[c.strip("!")] for c in codes if c.startswith("!")]
        if must:
            data["requiredCertificates"][job["id"]] = must
            data["jobCertificates"][job["id"]] = list(dict.fromkeys([*must, *data["jobCertificates"][job["id"]]]))

    mine = {"kic", "bigdata"}
    course = {c["name"]: c for c in data["courses"] if mine & set(c["tracks"])}
    for name, before in screen["PRE"].items():
        if missing := [n for n in (name, *before) if n not in course]:
            problems.append(f"선수과목: 없는 과목 {missing}")
            continue
        course[name]["prereq"] = [course[n]["id"] for n in before]
        course[name]["prereqDraft"] = True  # 학교 자료가 아니라 화면을 만들며 정한 순서

    for rule in data["ruleSets"]:
        transfer = rule["id"] == "transfer"
        rule |= {"terms": 4 if transfer else 8, "baseCredits": 65 if transfer else 0, "tracksNeed": 2, "liberalAreas": 4,
                 "majorSplit": [{"category": "전공기초", "need": 3}, {"category": "전공필수", "need": 15}]}
    general, transfer = data["ruleSets"]
    transfer["liberalSplit"] = general["liberalSplit"]
    transfer["note"] = "전적 대학에서 인정받은 65학점을 포함해 신입생과 같은 전공·교양 기준을 채워요. 어떤 과목으로 인정받는지는 사람마다 달라서 학교에서 받은 결과를 적어야 해요."
    transfer["source"] = "한성대 편입생 이수체계 https://www.hansung.ac.kr/hansung/6221/subview.do"
    data["ruleSets"].append({
        "id": "bachelor", "name": "17학번 이후 학사편입생", "totalCredits": 65, "pointsNeed": 400, "termCap": 18, "terms": 4, "baseCredits": 0, "tracksNeed": 1,
        "categoryCredits": [{"key": "track1", "label": "전공", "need": 39}, {"key": "track2", "label": "2트랙 전공(선택)", "need": 0},
                            {"key": "liberal", "label": "교양", "need": 0}, {"key": "free", "label": "자유선택", "need": 26}],
        "majorSplit": general["majorSplit"], "liberalAreas": 0,
        "note": "본교에서 새로 65학점(전공 39, 자유선택 26)을 들어요. 두 트랙을 모두 하려면 전공 78학점이 필요해서 4학기를 넘길 수 있어요.",
        "source": "한성대 편입생 이수체계 https://www.hansung.ac.kr/hansung/6221/subview.do"})
    data["leaveRule"] = {"maxTerms": 6, "perRequest": 2, "note": "일반휴학은 재학 중 모두 합해 6학기까지, 한 번에 1~2학기. 군휴학은 따로 세요. 신입생은 병역이나 질병이 아니면 첫해에 휴학할 수 없어요.",
                         "source": "한성대 휴학 안내"}
    data["graduationCodes"] = screen["CODE"]
    data["portfolioFields"] = {"items": [{"key": k, "question": q, "example": e, "label": screen["F7N"][k]} for k, q, e in screen["F7"]],
                               "me": [{"key": k, "question": q, "example": e} for k, q, e in screen["FME"] if k not in ("name", "maj")]}
    data["wings"] = [{"id": k, "name": n} for k, n in screen["FORM"]]

    for name, ident in main["leaveItems"].items():
        data["outsideItems"].append({"id": ident, "name": name, "kind": "교외활동", "scale": 0.6, "chips": share(screen["LC"][name]["ts"], chip), "desc": "휴학이나 방학에 하기 좋은 일", "leave": True})
    for item in data["outsideItems"]:
        if item["id"] in main["leaveKnown"]:
            item["leave"] = True
    system = {s["id"]: s for s in data["systemItems"]}
    for name, ident in main["systemChips"].items():
        system[ident]["chips"] = share(screen["SC"][name]["ts"], chip)

    data["boards"] = main["boards"]
    for p in data["loungePosts"]:
        p["board"] = "track"
    for n, p in enumerate(screen["POST"], len(data["loungePosts"]) + 1):
        date, tracks2 = main["posts"][p["t"]], main["postTracks"].get(p["t"], [None, None])
        data["loungePosts"].append({
            "id": f"lp-{n}", "board": p["k"], "track1": tracks2[0], "track2": tracks2[1], "tag": "질문" if p["t"].endswith("?") else "노하우", "title": p["t"], "body": p["d"],
            "author": p["w"], "replies": len(p["r"]), "date": date, "comments": [{"id": f"lc-{n}-{i}", "author": w, "body": t, "date": date} for i, (w, t) in enumerate(p["r"], 1)],
            **({"courseId": main["postCourse"][p["t"]]} if p["t"] in main["postCourse"] else {})})


def add_people(data: dict, main: dict, pick_sections) -> None:
    items = {x["id"]: x for k in ("courses", "programs", "outsideItems", "systemItems") for x in data[k]}
    now = [r for r in data["timetable"] if (r["year"], r["semester"]) == (2026, 2)]
    leaf = lambda n, term, ref: {"id": f"l-{n}", "kind": "교과" if ref in courses else items[ref]["kind"], "refId": ref, "term": term, "status": "planned"}  # noqa: E731
    courses = {c["id"] for c in data["courses"]}
    m = main["student"]
    history, experiences = [], []

    def lived(ref: str, term: int, chips: str, title: str = "", **more) -> None:
        kind = "교과" if ref in courses else items[ref]["kind"]
        n = len(history) + 1
        history.append({"id": f"h-{n}", "kind": kind, "refId": ref, "term": term, "status": "done", **({"customName": title} if title else {}), **more})
        if chips:
            experiences.append({"id": f"e-{n}", "refId": ref, "kind": kind, "title": title or items[ref]["name"], "term": term, "chips": chips.split(), "intention": "again" if "curate" in chips else "unsure",
                                "confirmed": True, "scale": 1 if kind == "교과" else items[ref]["scale"], **({"required": True} if items[ref].get("required") else {}), **({"vac": True} if more.get("vac") else {})})

    for term, ref, grade, chips in m["done"]:
        lived(ref, term, chips, grade=grade)
    for term, ref, title, chips, points, vac in m["acts"]:
        lived(ref, term, chips, title, **({"points": points} if points else {}), **({"vac": True} if vac else {}))
    for ref in m["doing"] + m["doingActs"]:
        history.append({"id": f"h-{len(history) + 1}", "kind": "교과" if ref in courses else items[ref]["kind"], "refId": ref, "term": 4, "status": "doing"})
    data["exampleStudents"].append({
        **{k: m[k] for k in ("id", "persona", "tagline", "nickname", "profile", "portfolio", "wing")}, "history": history, "experiences": experiences,
        "roadmaps": [{**{k: p[k] for k in ("id", "name", "destination", "track1", "track2")}, "starred": n == 0, "future": {"y1": "", "y3": "", "y5": ""},
                      "leaves": [leaf(f"{n}-{i}", term, ref) for i, (term, ref) in enumerate(p["leaves"], 1)],
                      **({"assume": {"track1": p["track1"], "track2": p["track2"]}} if p["track1"] != m["profile"]["track1"] else {})} for n, p in enumerate(m["plans"])],
        "points": sum(a[4] for a in m["acts"]), "shareScope": "비공개", "stage": "set", "candidates": [], "timetable": {"2026-2": pick_sections(m["doing"], now)}})

    colleges = {t["id"]: t["college"] for t in data["tracks"]}
    data["exampleFriends"] = [{
        "id": f["id"], "nickname": f["nickname"], "code": f["code"],
        "profile": {"name": "예시 학생", "entryYear": f["entryYear"], "admission": f["admission"], "unit": "일반 모집단위", "college": colleges[f["track1"]], "dayNight": "주간",
                    "track1": f["track1"], "track2": f["track2"], "currentTerm": 6 if f["entryYear"] == 2024 else 4},
        "history": [{"id": f"h-{i}", "kind": "교과", "refId": c, "term": 6 if f["entryYear"] == 2024 else 4, "status": "doing"} for i, c in enumerate(f["doing"], 1)],
        "experiences": [], "points": 0, "shareScope": f["scope"], "stage": "set", "candidates": [],
        "roadmaps": [{"id": "r-main", "name": "첫 번째 길", "destination": f["goal"], "track1": f["track1"], "track2": f["track2"], "starred": True, "future": {"y1": "", "y3": "", "y5": ""},
                      "leaves": [leaf(i, 7 if f["entryYear"] == 2024 else 5, c) for i, c in enumerate(f["next"], 1)]}],
    } for f in main["friends"]]
    data["exampleLinks"] = {"student": m["id"], "code": main["studentCode"], "friends": [f["id"] for f in main["friends"] if f["link"] == "friend"],
                            "asked": [f["id"] for f in main["friends"] if f["link"] == "asked"]}
    data["exampleRooms"] = [{"year": 2026, "semester": 2, "refId": r["refId"], "members": r["members"], "messages": [{"by": b, "body": t, "at": at} for b, t, at in r["messages"]]} for r in main["rooms"]]
