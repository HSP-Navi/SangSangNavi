"""거의 최종 시안(docs/handoff-final1)에 맞추는 자료를 더한다. 혼자 실행하지 않고 build_data.py가 부른다.

- 직업 18개와 준비 순서·자격증   시안의 목적지 41개가 모두 있게 한다
- 공지                         시안에서 사람이 읽고 적은 요약과 고르는 기준을 공지에 붙인다
- 선배 계획(alumni)            과목 이름을 실제 편람에 있는 이름으로 바꾼다
- 예시 나비와 꿀수다 대화        시안에 적힌 대화를 진짜 대화 기록으로 옮긴다
"""
import hashlib
import re

from build_main import SOURCE, WEIGHTS, flat

DAYS = {"오늘": 0, "어제": 1, "월요일": 3}
SCHOOL_BOARD = "sch"


def _jobs(data: dict, design: dict, own: dict, chip: dict, tracks: dict) -> None:
    known = {flat(n): j for j in data["jobs"] for n in (*j.get("aliases", []), j["name"])}
    certs, cpa = own["certificates"], design["CERT"]["cpa"]
    data["certificates"]["cpa"] = dict(zip(("name", "what", "where", "url", "note"), cpa, strict=True))
    for name, codes in design["J"].items():
        if job := known.get(flat(name)):  # 화면이 직업을 이름으로 찾으므로 시안의 이름을 쓰고, 쓰던 이름은 aliases에 남긴다
            if job["name"] != name:
                job["aliases"] = [n for n in dict.fromkeys([job["name"], *job.get("aliases", [])]) if n != name]
                job["name"] = name
            job.setdefault("steps", design["PREP"][name])
            _certificates(data, job["id"], design["CJ"][name], certs)
            continue
        chips = [chip[c] for c in codes.split()]
        ident = "job-" + hashlib.sha1(name.encode()).hexdigest()[:8]
        data["jobs"].append({
            "id": ident, "field": chips[0]["color"], "name": name, "summary": design["JD"][name],
            "tasks": [{"name": c["label"], "chip": c["id"], "w": w} for c, w in zip(chips, WEIGHTS)],
            "prep": " · ".join(design["PREP"][name][1:]), "tracks": [tracks[t] for t in design["JT"][name].split(",")], "source": SOURCE, "steps": design["PREP"][name]})
        _certificates(data, ident, design["CJ"][name], certs)


def _certificates(data: dict, job: str, codes: str, certs: dict[str, str]) -> None:
    """직업에 필요한 자격증. 먼저 적어 둔 것이 있으면 꼭 필요한 것만 더한다. '!'가 붙은 것이 꼭 필요한 자격증이다."""
    needs, have = codes.split(), data["jobCertificates"].get(job)
    if must := [certs[c.strip("!")] for c in needs if c.startswith("!")]:
        data["requiredCertificates"][job] = must
        data["jobCertificates"][job] = list(dict.fromkeys([*must, *(have or [])]))
    if needs and have is None:
        data["jobCertificates"][job] = list(dict.fromkeys(certs[c.strip("!")] for c in needs))


def _notices(data: dict, design: dict, own: dict, chip: dict, tracks: dict) -> None:
    data["interestFields"] = [{"id": f["k"], "name": f["n"], "tracks": [tracks[t] for t in f["t"]], "jobs": f["j"]} for f in design["FLD"]]
    next(f for f in data["interestFields"] if f["id"] == "biz")["tracks"].append("startup")  # 시안의 '경영·마케팅·창업'에 창업트랙이 빠져 있다
    fields, rows = {f["id"]: f["tracks"] for f in data["interestFields"]}, {n["id"]: n for n in data["notices"]}
    for x in design["NTC"]:
        ident, match = f"n-{x['i']}", x["m"]
        kind = {"채용·인턴": "인턴" if re.search("인턴|INTERN", x["t"]) else "채용", "장학": "장학", "교육·행사": "비교과"}.get(x["k"], "학사")
        more = {"title": x["t"], "boardKey": x["b"], "category": x["k"], "match": match, "summary": x["s"], "dept": x["o"], "due": x["e"] or None}
        if ident in rows:
            rows[ident] |= more
            continue
        data["notices"].append({
            "id": ident, "kind": kind, "chips": [chip[c]["id"] for c in match.get("ts", "").split()], "tracks": list(dict.fromkeys(t for f in match.get("f", "").split() for t in fields[f])),
            "postedAt": x["d"], "url": x["u"], "board": "한성공지" if x["b"] == SCHOOL_BOARD else "학과공지", **more})
    data["notices"].sort(key=lambda n: n["postedAt"], reverse=True)


def _alumni(data: dict, design: dict, own: dict, chip: dict, tracks: dict, problems: list[str]) -> None:
    others = {x["name"]: x for k in ("programs", "outsideItems", "systemItems") for x in data[k]}
    courses: dict[str, list[dict]] = {}
    for c in data["courses"]:
        courses.setdefault(c["name"], []).append(c)
    out = []
    for x in design["SNR"]:
        mine, plan = [tracks[t] for t in x["tr"]], []
        for term, names in x["p"]:
            items = []
            for name in names:
                real = own["alumniItems"].get(f"{x['id']}:{name}") or own["alumniItems"].get(name, name)
                found = sorted(courses.get(real, []), key=lambda c: not set(c["tracks"]) & set(mine))
                if found and int(term[-1]) not in found[0]["terms"]:
                    problems.append(f"선배 {x['id']}: {real}은(는) {term[-1]}학기에 열리지 않음")
                item = found[0] if found else others.get(real)
                if item is None:
                    problems.append(f"선배 {x['id']}: 없는 항목 {real}")
                    continue
                items.append(item["id"])
            plan.append({"term": term, "items": items})
        out.append({
            "id": x["id"], "name": x.get("nm"), "org": x.get("org"), "team": x.get("tm"), "job": x["j"], "jobTitle": x.get("jt"), "work": x["jd"], "place": x.get("at"), "year": x.get("yr"), "badge": x.get("bd"),
            "transfer": bool(x.get("mv")), "model": bool(x.get("c")), "tracks": mine, "colors": x["six"], "chips": [chip[c]["id"] for c in x["w"]], "headline": x["h"], "quote": x.get("say"),
            "plan": plan, "ways": x.get("m", []), "topics": x.get("t", []), "sample": True})
    data["alumni"] = out


def _people(data: dict, own: dict, filler) -> None:
    college = {t["id"]: t["college"] for t in data["tracks"]}
    for p in data["exampleFriends"]:  # 꿀수다에서 별명 대신 이름을 보이는 사람이 있어 이름을 별명과 같게 둔다
        p["profile"]["name"] = p["nickname"]
    blank = {"y1": "", "y3": "", "y5": ""}
    for p in own["people"]:
        row = {"id": p["id"], "nickname": p["name"], "code": p["code"],
               "profile": {"name": p["name"], "entryYear": p["year"], "admission": p.get("admission", "신입"), "unit": "일반 모집단위", "college": college.get(p["t1"], "상상력인재학부"), "dayNight": "주간",
                           "track1": p["t1"], "track2": p["t2"], "currentTerm": p["term"]},
               "history": [], "experiences": [], "points": 0, "shareScope": p["scope"], "stage": "set" if p["goal"] else "none", "candidates": [],
               "roadmaps": [{"id": "r-main", "name": "첫 번째 길", "destination": p["goal"], "track1": p["t1"], "track2": p["t2"], "starred": True, "future": blank, "leaves": []}] if p["t1"] else []}
        filler.fill(row)
        data["exampleFriends"].append(row)


def _rooms(data: dict, design: dict, own: dict, problems: list[str]) -> None:
    who = {f["nickname"]: f["id"] for f in data["exampleFriends"]}
    everyone, rooms = [f["id"] for f in data["exampleFriends"]], {}
    words = own["trackWords"]

    def put(room: dict, name: str, anon: int, **more) -> int:
        room["members"][who[name]] = bool(anon)
        room["messages"].append({"by": who[name], **more})
        return len(room["messages"]) - 1

    def room(key: str) -> dict:
        return rooms.setdefault(key, {"key": key, "members": {}, "messages": []})

    by_name = {c["name"]: c["id"] for c in data["courses"]}
    for name, x in design["CRM"].items():
        r, label = room("c:" + by_name[name]), lambda sec: f"{sec}분반" if sec not in ("", "N") else ""
        for n, (category, body, sec, _, term, likes) in enumerate(x["info"]):
            writer = own["infoWriters"][n % len(own["infoWriters"])]
            r["members"].setdefault(writer, True)
            r["messages"].append({"by": writer, "kind": "info", "category": category, "body": body, "section": label(sec), "label": term, "daysAgo": 20 - n, "likes": [e for e in everyone if e != writer][:likes]})
        for who_, anon, sec, _, term, kind, body, day, replies in x["l"]:
            first = put(r, who_, anon, kind=kind, body=body, section=label(sec), label=term, daysAgo=DAYS[day])
            for w, a, s2, _, t2, text, day2 in replies:
                put(r, w, a, kind="talk", body=text, section=label(s2), label=t2, daysAgo=DAYS[day2], reply=first)
    for key, rows in (("p:" + "+".join(sorted(own["trackRoom"])), design["TRM"]), ("f", design["FRM"]), ("m", design["MRM"])):
        r = room(key)
        for who_, anon, label, kind, body, day, replies in rows:
            plan = own["planShare"].get(who_) if kind == "plan" else None
            first = put(r, who_, anon, kind=kind, body=body.format(**words), label=label, daysAgo=DAYS[day], **({"plan": plan} if plan else {}))
            for w, a, l2, text, day2 in replies:
                put(r, w, a, kind="talk", body=text, label=l2, daysAgo=DAYS[day2], reply=first)
    for r in rooms.values():  # 오래된 말부터. 같은 날이면 적힌 순서
        order = sorted(range(len(r["messages"])), key=lambda i: (-r["messages"][i]["daysAgo"], i))
        at = {old: new for new, old in enumerate(order)}
        r["messages"] = [r["messages"][i] for i in order]
        for n, m in enumerate(r["messages"]):
            if "reply" in m:
                m["reply"] = at[m["reply"]]
                if m["reply"] >= n:
                    problems.append(f"꿀수다 {r['key']}: 답이 질문보다 먼저 옴")
    data["exampleRooms"] = list(rooms.values())
    data["exampleLinks"] |= {"met": own["friendMet"], "messages": own["friendMessages"]}


def apply_final(data: dict, design: dict, own: dict, filler, problems: list[str]) -> None:
    chip, tracks = {c["code"]: c for c in data["chips"]}, {t["name"]: t["id"] for t in data["tracks"]}
    _jobs(data, design, own, chip, tracks)
    _notices(data, design, own, chip, tracks)
    _alumni(data, design, own, chip, tracks, problems)
    _people(data, own, filler)
    _rooms(data, design, own, problems)
    for t in (t for c in data["majorCatalog"] for u in c["units"] for t in u["tracks"] if not t.get("appId")):  # 과목 자료가 없는 트랙이 배우는 일
        if codes := own["trackChips"].get(t["name"]):
            t["chips"] = [chip[c]["id"] for c in codes.split()]
        else:
            problems.append(f"배우는 일이 없는 트랙: {t['name']}")
