"""직업마다 그 직업 트랙의 전공 과목 중 먼저 들으면 좋은 것을 고른다. 결과는 data/hansung/job_courses.json.

    uv run python scripts/pick_core.py            # 새로 생겼거나 직업·과목이 바뀐 것만
    uv run python scripts/pick_core.py --list     # 부르지 않고 몇 개가 남았는지만 본다

업무 칩 18가지만으로는 같은 트랙 안에서 어느 과목이 그 직업의 핵심인지 가려지지 않아 따로 둔다 (펀드매니저에게 금융시장론).
- 학생 수와 상관없이 직업 수만큼만 부른다. 세 번 물어 두 번 넘게 나온 과목만, 평균 순서대로 적는다
- 목록에 있는 과목만 고를 수 있어 없는 과목이 나오지 않는다. 사람이 고친 것은 "by"를 "hand"로 바꿔 두면 다시 묻지 않는다
"""
import hashlib
import json
import sys
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.ai.providers import ProviderError, get_provider  # noqa: E402
from app.config import settings  # noqa: E402

OUT = ROOT / "data" / "hansung" / "job_courses.json"
VOTES, MOST = 3, 12
PROMPT = f"""대학생이 목표로 하는 직업 하나와, 들을 수 있는 전공 과목 목록을 준다. 그 직업을 준비하는 학생이 먼저 들으면 좋은 과목의 번호를 중요한 순서로 고른다.

- 그 직업이 매일 하는 일에 바로 쓰이는 지식이나 기술을 주는 과목을 앞에 둔다. 그 과목을 들으려면 꼭 필요한 기초 과목도 넣을 수 있다.
- 이름에 비슷한 낱말이 있다고 고르지 않는다. 소개 글의 내용으로 판단한다.
- 많아야 {MOST}개. 어울리는 과목이 적으면 적게 고른다. 억지로 채우지 않는다.
"""
SHAPE = {"type": "object", "additionalProperties": False, "required": ["picks"], "properties": {"picks": {"type": "array", "items": {"type": "integer"}}}}


def collect(data: dict) -> dict[str, tuple[dict, list[str]]]:
    """직업마다 물어볼 내용과 과목 이름. 이름이 같은 과목은 하나로 본다."""
    by, chips = defaultdict(dict), {c["id"]: c["name"] for c in data["chips"]}
    for c in data["courses"]:
        for t in c["tracks"]:
            by[t].setdefault(c["name"], (c.get("desc") or "")[:160])
    out = {}
    for j in data["jobs"]:
        pool = dict(sorted({n: d for t in j["tracks"] for n, d in by[t].items()}.items()))
        fact = {"직업": j["name"], "하는 일": j.get("summary") or "", "주로 하는 일": [f"{t['name']}({chips[t['chip']]})" for t in j["tasks"]],
                "과목": [f"{i}. {n}: {d}" for i, (n, d) in enumerate(pool.items())]}
        if pool:
            out[j["id"]] = fact, list(pool)
    return out


def merge(votes: list[list[int]], names: list[str]) -> list[str]:
    spots = defaultdict(list)
    for v in votes:
        for n, i in enumerate(dict.fromkeys(i for i in v if 0 <= i < len(names))):
            spots[i].append(n)
    good = [i for i, s in spots.items() if len(s) * 2 > len(votes)]
    return [names[i] for i in sorted(good, key=lambda i: (sum(spots[i]) + MOST * (len(votes) - len(spots[i])), i))][:MOST]


def main() -> None:
    items = collect(json.loads((ROOT / "data" / "mock.json").read_text(encoding="utf-8")))
    mark = {k: hashlib.sha256((PROMPT + json.dumps(f, ensure_ascii=False, sort_keys=True)).encode()).hexdigest()[:12] for k, (f, _) in items.items()}
    done = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    done = {k: v for k, v in done.items() if k in items}
    todo = [k for k in items if done.get(k, {}).get("by") != "hand" and done.get(k, {}).get("from") != mark[k]]
    print(f"모두 {len(items)}개, 새로 고를 것 {len(todo)}개")
    if "--list" in sys.argv or not todo:
        return
    settings.llm_timeout = 60
    provider = get_provider() or sys.exit("LLM_PROVIDER와 키를 .env에 넣어야 합니다")
    provider.client = provider.client.with_options(max_retries=8)
    used, failed = [0, 0], []

    def pick(key: str) -> dict:
        fact, names = items[key]
        votes = []
        for _ in range(VOTES):
            r = provider.complete(PROMPT, json.dumps(fact, ensure_ascii=False), SHAPE, "medium")
            used[0] += r.input_tokens
            used[1] += r.output_tokens
            votes.append(r.data["picks"])
        return {"courses": merge(votes, names), "by": "ai", "from": mark[key]}

    with ThreadPoolExecutor(40) as pool:
        for job in as_completed(jobs := {pool.submit(pick, k): k for k in todo}):
            try:
                done[jobs[job]] = job.result()
            except ProviderError as e:
                failed.append(f"{items[jobs[job]][0]['직업']}: {e}")
    OUT.write_text("{\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(done[k], ensure_ascii=False)}" for k in sorted(done)) + "\n}\n", encoding="utf-8")
    print(f"끝. 못 한 것 {len(failed)}개, 글자 수 {used[0]:,} + {used[1]:,} 토큰")
    if failed:
        print("다시 돌리면 이어서 한다:\n- " + "\n- ".join(failed[:20]))


if __name__ == "__main__":
    main()
