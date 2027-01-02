"""과목과 비교과마다 "하면 해 보게 되는 일"(업무 칩)을 붙인다. 결과는 data/hansung/tags.json.

    uv run python scripts/tag_items.py            # 새로 생겼거나 내용이 바뀐 것만
    uv run python scripts/tag_items.py --list     # 부르지 않고 몇 개가 남았는지만 본다

학생 수와 상관없이 과목 수만큼만 부른다. 학기마다 학교 자료를 새로 받은 뒤 한 번 돌리고 build_data.py로 합친다.
- 하나를 세 번 물어 두 번 넘게 나온 것만 쓴다. 그다음 지금 것과 새것을 나란히 놓고 네 번 물어, 세 번 넘게 이겨야 바꾼다
- 비교과와 교외활동은 어느 관심 분야에 어울리는지(fields)도 붙인다. 비어 있으면 어느 분야에나 맞는 활동이다
- 답이 갈린 것은 "unsure"로 적어 사람이 먼저 보게 한다
- 사람이 고친 것은 "by"를 "hand"로 바꿔 두면 다시 묻지 않는다
- 학생 정보는 쓰지 않는다. 학교가 공개한 이름과 소개 글만 보낸다
"""
import argparse
import hashlib
import json
import re
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.ai.providers import ProviderError, get_provider  # noqa: E402
from app.config import settings  # noqa: E402

TAGS = ROOT / "data" / "hansung" / "tags.json"
VOTES, PICKS, WIN = 3, 4, 3
PROMPT = """너는 대학의 수업과 비교과 활동을 보고, 학생이 그것을 하면 직접 해 보게 되는 일을 고른다. 고른 결과는 진로 추천에 쓴다.

- 이름, 구분, 여는 곳, 소개 글에 드러난 것만 근거로 삼는다. 소개 글이 있으면 이름보다 소개 글을 따른다.
- 학생이 손과 머리로 직접 하는 일만 고른다. 배우는 주제가 아니라 하는 행동이다. 예: 주식 가치를 모형으로 계산하는 수업은 숫자에서 흐름을 찾는 일이지, 돈을 챙기는 일이 아니다.
- 한 개에서 세 개. 가장 많이 하는 일부터 쓰고, 비중(share)은 합이 10이 되게 나눈다. 보통 두 개이고, 한 가지만 하는 수업이면 한 개다.
- "일정·돈 챙기기"는 행사나 팀의 일정과 예산을 실제로 맡아 관리할 때만 고른다. 자기 공부 계획을 세우는 것은 아니다.
- "기획하기"는 무언가를 새로 정하고 계획안을 만들 때만, "자료 찾아 읽기"는 읽고 이해하는 것이 중심일 때만 고른다.
- "가르쳐 주기"는 학생이 남을 가르칠 때만 고른다. 학생이 배우거나 상담을 받는 것은 아니다.
- 팀으로 결과물을 내는 수업(캡스톤디자인, 종합설계)은 그 분야에서 실제로 만드는 결과물을 기준으로 고른다. 어느 분야나 하는 발표와 회의는 소개 글에 크게 나올 때만 고른다.
- 이론 수업도 그 분야에서 다루는 재료를 본다. 숫자와 모형이면 숫자에서 흐름 찾기, 회로와 코드와 기계면 직접 만들기, 글과 사례와 법이면 자료 찾아 읽기.
- "초안"은 대충 붙인 것이다. 맞으면 그대로 두고, 소개 글이나 위 규칙과 어긋나면 고친다.
- related: 그 일이 특정한 직업의 일과 이어지면 true. 학교 적응, 학습법, 상담받기, 검사, 영어 점수, 운동, 기초 교양처럼 어느 직업과도 따로 이어지지 않으면 false. false여도 가장 가까운 일은 하나 고른다.

업무 목록 (아이디: 이름 - 뜻)
"""
PICK = """대학 수업이나 활동 하나와, 학생이 그것을 하면 직접 해 보게 되는 일을 적은 답 두 개를 준다. 소개 글과 이름에 비추어 더 정확한 답의 글자(A 또는 B)를 고른다.
하지 않는 일이 들어 있으면 나쁜 답이고, 중심이 되는 일이 빠져도 나쁜 답이다.

업무 목록
"""

FIELD = """대학의 비교과 활동이나 교외활동 하나를 보고, 어느 진로 분야의 학생에게 권할 만한지 고른다.

- 활동에서 다루는 주제와 결과물이 그 분야의 일과 바로 이어질 때만 고른다. "기록은 어느 직업에나 필요하다"처럼 돌려서 이어지면 고르지 않는다.
- 먼저 any를 정한다. 현장실습, 발표 연습, 팀 프로젝트, 교내 공모전, 학생회처럼 주제가 정해져 있지 않아 어느 분야 학생이든 자기 전공으로 할 수 있으면 true이고 fields는 비운다.
- 주제가 정해져 있으면 any는 false이고, 어울리는 분야를 한 개에서 다섯 개 고른다.

분야 목록 (아이디: 이름 - 직업 예)
"""


def norm(name: str) -> str:
    return re.sub(r"[\sㆍ·・]", "", name)


def collect(data: dict) -> dict[str, dict]:
    """무엇을 보고 고를지. 이름이 같은 과목은 화면에서 하나로 보이므로 소개 글이 긴 쪽으로 한 번만 묻는다."""
    track, out = {t["id"]: t["name"] for t in data["tracks"]}, {}
    for c in data["courses"]:
        fact = {"종류": "수업", "이름": c["name"], "구분": c["category"], "여는 곳": [track[t] for t in c["tracks"][:3]] or "교양", "소개": (c.get("desc") or "")[:700]}
        key = "course:" + norm(c["name"])
        if key not in out or len(fact["소개"]) > len(out[key]["소개"]):
            out[key] = fact
    for p in data["programs"]:
        out["program:" + p["id"]] = {"종류": "비교과 활동", "이름": p["name"], "구분": p.get("type") or "", "여는 곳": p.get("host") or "", "소개": (p.get("desc") or "")[:700]}
    return out


def merge(votes: list[dict], chips: dict) -> dict:
    """여러 번의 답을 하나로. 절반 넘게 나온 일만 남기고 비중은 평균을 낸다."""
    seen, share = Counter(), Counter()
    for v in votes:
        for x in {x["chip"]: x for x in v["work"][:3] if x["chip"] in chips}.values():
            seen[x["chip"]] += 1
            share[x["chip"]] += max(1, min(10, x["share"]))
    keep = [c for c, _ in share.most_common() if seen[c] * 2 > len(votes)][:3]
    unsure = not keep or seen[keep[0]] < len(votes)
    keep = keep or [share.most_common(1)[0][0]]
    total = sum(share[c] for c in keep)
    out = {"chips": [{"chip": c, "w": round(share[c] / total, 2)} for c in keep], "related": sum(v["related"] for v in votes) * 2 > len(votes), "by": "ai"}
    return out | ({"unsure": True} if unsure else {})


def main() -> None:
    args = argparse.ArgumentParser()
    args.add_argument("--list", action="store_true")
    args.add_argument("--only", help="이 글이 든 것만 (시험용)")
    args.add_argument("--workers", type=int, default=40, help="동시에 부르는 수")
    args.add_argument("--out", type=Path, default=TAGS)
    args = args.parse_args()
    data = json.loads((ROOT / "data" / "mock.json").read_text(encoding="utf-8"))
    chips = {c["id"]: c for c in data["chips"]}
    system = PROMPT + "\n".join(f"{c['id']}: {c['name']} - {c['desc']}" for c in chips.values())
    schema = {"type": "object", "additionalProperties": False, "required": ["work", "related"], "properties": {"related": {"type": "boolean"}, "work": {"type": "array", "items": {
        "type": "object", "additionalProperties": False, "required": ["chip", "share"], "properties": {"chip": {"type": "string", "enum": list(chips)}, "share": {"type": "integer"}}}}}}
    tags = json.loads(args.out.read_text(encoding="utf-8")) if args.out.exists() else {}
    items = collect(data)
    mark = {k: hashlib.sha256((system + json.dumps(f, ensure_ascii=False, sort_keys=True)).encode()).hexdigest()[:12] for k, f in items.items()}
    place = {f["id"]: f"{f['name']} - {', '.join(f['jobs'])}" for f in data["interestFields"]}
    where = FIELD + "\n".join(f"{k}: {v}" for k, v in place.items())
    spots = {k: f for k, f in items.items() if k.startswith("program:")} | {"outside:" + o["id"]: {"종류": o["kind"], "이름": o["name"], "소개": o.get("desc") or ""} for o in data["outsideItems"]}
    spot_mark = {k: hashlib.sha256((where + json.dumps(f, ensure_ascii=False, sort_keys=True)).encode()).hexdigest()[:12] for k, f in spots.items()}
    spot_todo = [k for k, f in spots.items() if tags.get(k, {}).get("fieldsBy") != "hand" and tags.get(k, {}).get("fieldsFrom") != spot_mark[k] and (not args.only or re.search(args.only, f["이름"]))]
    todo = [k for k in items if tags.get(k, {}).get("by") != "hand" and tags.get(k, {}).get("from") != mark[k] and (not args.only or re.search(args.only, items[k]["이름"]))]
    print(f"모두 {len(items)}개, 새로 붙일 것 {len(todo)}개. 분야를 붙일 활동 {len(spot_todo)}개")
    if args.list or not (todo or spot_todo):
        return
    now = {"course:" + norm(c["name"]): c["chips"] for c in data["courses"]} | {"program:" + p["id"]: p["chips"] for p in data["programs"]}
    judge = PICK + "\n".join(f"{c['name']} - {c['desc']}" for c in chips.values())
    choice = {"type": "object", "additionalProperties": False, "required": ["better"], "properties": {"better": {"type": "string", "enum": ["A", "B"]}}}
    settings.llm_timeout = 60
    provider = get_provider() or sys.exit("LLM_PROVIDER와 키를 .env에 넣어야 합니다")
    provider.client = provider.client.with_options(max_retries=8)  # 분당 한도에 걸리면 쉬었다가 다시 부른다
    used, failed = Counter(), []

    def ask(prompt: str, fact: dict, shape: dict, effort: str) -> dict:
        r = provider.complete(prompt, json.dumps(fact, ensure_ascii=False), shape, effort)
        used.update({"in": r.input_tokens, "out": r.output_tokens})
        return r.data

    def words(found: list[dict]) -> str:
        return ", ".join(f"{chips[x['chip']]['name']}({round(x['w'] * 10) * 10}%)" for x in found)

    def tag(key: str) -> dict:
        was, fact = now.get(key) or [], items[key]
        draft = fact | ({"초안": ", ".join(chips[x["chip"]]["name"] for x in was)} if was else {})
        votes = [v for v in (ask(system, draft, schema, "low") for _ in range(VOTES)) if v["work"]]
        if not votes:
            raise ProviderError("empty")
        new = merge(votes, chips)
        if was and words(was) != words(new["chips"]):
            wins = 0
            for n in range(PICKS):  # 순서를 바꿔 가며 물어 앞자리를 좋아하는 버릇을 없앤다
                a, b = (was, new["chips"]) if n % 2 else (new["chips"], was)
                wins += (ask(judge, fact | {"답": {"A": words(a), "B": words(b)}}, choice, "medium")["better"] == "B") == bool(n % 2)
            if wins < WIN:
                new = {**new, "chips": was}
                if wins == WIN - 1:
                    new["unsure"] = True
                else:
                    new.pop("unsure", None)
        return new

    spot_shape = {"type": "object", "additionalProperties": False, "required": ["any", "fields"], "properties": {"any": {"type": "boolean"}, "fields": {"type": "array", "items": {"type": "string", "enum": list(place)}}}}

    def spot(key: str) -> dict:
        votes = [ask(where, spots[key], spot_shape, "medium") for _ in range(VOTES)]
        count = Counter(x for v in votes if not v["any"] for x in set(v["fields"]))
        return {"fields": [] if sum(v["any"] for v in votes) * 2 > VOTES else [f for f in place if count[f] * 2 > VOTES]}

    def save() -> None:
        args.out.write_text("{\n" + ",\n".join(f"{json.dumps(k, ensure_ascii=False)}: {json.dumps(tags[k], ensure_ascii=False)}" for k in sorted(tags)) + "\n}\n", encoding="utf-8")

    with ThreadPoolExecutor(args.workers) as pool:
        jobs = {pool.submit(tag, k): k for k in todo} | {pool.submit(spot, k): k for k in spot_todo}
        for n, job in enumerate(as_completed(jobs), 1):
            key = jobs[job]
            try:
                new = job.result()
                if "fields" in new:
                    tags[key] = tags.get(key, {}) | new | {"fieldsFrom": spot_mark[key]}
                else:
                    kept = {k: v for k, v in tags.get(key, {}).items() if k.startswith("fields")}
                    tags[key] = new | {"from": mark[key]} | kept
            except ProviderError as e:
                failed.append(f"{(items.get(key) or spots[key])['이름']}: {e}")
            if n % 100 == 0:
                save()  # 중간에 끊겨도 이어서 할 수 있게
                print(f"{n}/{len(jobs)}", flush=True)
    for key in [k for k in tags if k not in items and k not in spots and not args.only]:
        del tags[key]
    save()
    print(f"끝. 답이 갈린 것 {sum(bool(t.get('unsure')) for t in tags.values())}개, 못 한 것 {len(failed)}개, 글자 수 {used['in']:,} + {used['out']:,} 토큰")
    if failed:
        print("다시 돌리면 이어서 한다:\n- " + "\n- ".join(failed[:20]))


if __name__ == "__main__":
    main()
