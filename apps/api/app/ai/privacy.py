"""LLM으로 보내기 전에 개인정보를 뺀다.

학생 이름은 '학생'으로 바꾸고, 식별자 항목은 버리고, 학번·전화번호·이메일 모양은 가린다.
학생이 자유롭게 쓴 글에 든 다른 사람 이름까지 찾아내지는 못한다.
"""
import re
from typing import Any

DROP = {"id", "studentid", "student_id", "username", "studentname", "persona", "tagline", "email", "phone",
        "이름", "학번", "이메일", "연락처", "전화번호"}
PATTERNS = [
    (re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+"), "(이메일)"),
    (re.compile(r"(?<!\d)01\d[-. ]?\d{3,4}[-. ]?\d{4}(?!\d)"), "(전화번호)"),
    (re.compile(r"(?<!\d)\d{7}(?!\d|\s?원)"), "(학번)"),
]
# '학생'은 받침이 있으므로 이름 뒤 조사를 맞춘다: 지우는 -> 학생은
PARTICLES = {"는": "은", "가": "이", "를": "을", "와": "과", "로": "으로", "야": "아", "랑": "이랑"}


def names_of(name: str | None, persona: str | None = None) -> list[str]:
    found = {n.strip() for n in (name, persona) if n and len(n.strip()) >= 2}
    found |= {n[1:] for n in found if len(n) == 3}  # 성을 뺀 이름
    return sorted(found, key=len, reverse=True)


def scrub(value: Any, names: list[str]) -> Any:
    if isinstance(value, dict):
        return {k: scrub(v, names) for k, v in value.items() if str(k).lower() not in DROP}
    if isinstance(value, list):
        return [scrub(v, names) for v in value]
    if isinstance(value, str):
        for name in names:
            value = re.sub(re.escape(name) + r"(이?(?:는|가|를|와|로|야|랑)(?![가-힣]))?",
                           lambda m: "학생" + (PARTICLES[m[1][-1]] if m[1] else ""), value)
        for pattern, label in PATTERNS:
            value = pattern.sub(label, value)
    return value
