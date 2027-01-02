"""RAG 검색 평가: 근거 문서가 상위에 오는지, 없는 내용은 못 찾았다고 하는지 본다.

    uv run python scripts/eval_rag.py [-v]
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from app.rag.index import get_index  # noqa: E402


def evaluate(name: str = "rag_questions", verbose: bool = False) -> dict:
    index = get_index()
    cases = json.loads((ROOT / "tests" / f"{name}.json").read_text(encoding="utf-8"))
    top1 = hit = answerable = refused = 0
    for case in cases:
        found, ok = index.search(case["q"])
        if case["docs"]:
            answerable += 1
            hits = [c.slug in case["docs"] and all(m in c.text for m in case["must"]) for c, _ in found]
            top1 += ok and bool(hits) and hits[0]
            hit += ok and any(hits)
            mark = "O" if ok and any(hits) else "X"
        else:
            refused += not ok
            mark = "O" if not ok else "X"
        if verbose or mark == "X":
            print(mark, case["q"], "| 근거 있음" if ok else "| 근거 없음", [f"{c.slug}:{s:.1f}" for c, s in found])
    result = {"chunks": len(index.chunks), "answerable": answerable, "top1": top1, "hit": hit,
              "off_topic": len(cases) - answerable, "refused": refused}
    print(result)
    return result


if __name__ == "__main__":
    for name in ("rag_questions", "rag_holdout"):  # 앞은 조정에 쓴 질문, 뒤는 검증용
        evaluate(name, "-v" in sys.argv)
