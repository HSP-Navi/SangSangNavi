"""학사 규정 검색. data/regulations/*.md를 읽어 메모리에 색인한다.

문서가 30건 안팎이라 벡터 DB 없이 BM25로 찾는다. 한국어는 조사가 붙어 단어가 달라지므로 두 글자씩 겹쳐 자른다.
"""
import math
import re
from collections import Counter
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from ..config import settings

CHUNK = 700
K1, B = 1.4, 0.6
MIN_COVERAGE = 0.4  # 질문의 핵심어 가운데 이만큼은 한 조각에 있어야 '찾았다'고 본다
# 학생이 쓰는 말 -> 규정에 적힌 말
SYNONYMS = [(re.compile(a), b) for a, b in [
    (r"바꾸\S*|바꿀|바꾼|바꿔\S*", "변경"), (r"모아\S*|모으\S*|채우\S*|채울", "취득"), (r"최고", "최대"), (r"조건", "기준"),
    (r"넘어가\S*|넘길|넘겨\S*", "이월"), (r"졸업\s?인증", "졸업 자격 인증"), (r"고를|고르\S*", "선택"),
]]
# 묻는 말투일 뿐 내용이 아닌 말. 일치율을 잴 때 빼지 않으면 멀쩡한 질문이 '근거 없음'이 된다.
STOP = re.compile(
    r"(수\s?있\S*|뭐\S*|무엇\S*|어떤|어떻게|언제|얼마\S*|몇|알려\s?\S*|추천\S*|있어\S*|있나\S*|해야\S*|들어야|들을|들은|"
    r"하려면|말고|꼭|이미|지난|남은|다음|넘\S*|받을|받은|받아|할|돼\S*|되나\S*|해\?|\b[가-힣]\b)")
JOSA = re.compile(r"(에서는|에서|에는|으로|까지|마다|부터|하면|이야|은|는|이|가|을|를|의|에|로|도|만|와|과)$")


@dataclass
class Chunk:
    slug: str
    title: str
    url: str
    fetched: str
    heading: str
    text: str
    tokens: Counter
    length: int


def tokenize(text: str) -> list[str]:
    out = []
    for word in re.findall(r"[가-힣]+|[a-z]+\+?|\d+(?:\.\d+)?", text.lower()):
        if "가" <= word[0] <= "힣" and len(word) > 1:
            if len(word) > 2:
                word = JOSA.sub("", word) if len(JOSA.sub("", word)) > 1 else word
            out += [word[i:i + 2] for i in range(len(word) - 1)]
        else:
            out.append(word)
    return out


def split(body: str) -> list[tuple[str, str]]:
    """제목(##) 단위로 나누고, 길면 줄 경계에서 다시 자른다."""
    parts: list[tuple[str, str]] = []
    heading, lines = "", []

    def flush() -> None:
        size, buf = 0, []
        for line in lines:
            if buf and size + len(line) > CHUNK:
                parts.append((heading, "\n".join(buf)))
                buf = buf[-1:] if len(buf[-1]) < 150 else []  # 문맥이 끊기지 않게 한 줄 겹친다
                size = sum(map(len, buf))
            buf.append(line)
            size += len(line)
        if buf:
            parts.append((heading, "\n".join(buf)))

    for line in body.splitlines():
        if line.startswith("## "):
            if lines:
                flush()
                lines = []
            heading = line[3:].strip()
        elif line.strip() and (not lines or line != lines[-1]):
            lines.append(line.strip())
    flush()
    return parts


def key_terms(question: str) -> set[str]:
    return set(tokenize(STOP.sub(" ", question)))


class Index:
    def __init__(self, folder: Path):
        chunks: list[Chunk] = []
        for path in sorted(folder.glob("*.md")):
            _, head, body = path.read_text(encoding="utf-8").split("---\n", 2)
            meta = dict(line.split(": ", 1) for line in head.strip().splitlines())
            for heading, text in split(body):
                label = tokenize(f"{meta['title']} {heading}")
                tokens = Counter(tokenize(text)) + Counter(label) + Counter(label)
                chunks.append(Chunk(path.stem, meta["title"], meta["url"], meta["fetched"], heading, text, tokens,
                                    sum(tokens.values())))
        self.chunks = chunks
        self.average = sum(c.length for c in chunks) / max(1, len(chunks))
        df = Counter(t for c in chunks for t in c.tokens)
        n = len(chunks)
        self.idf = {t: math.log(1 + (n - d + 0.5) / (d + 0.5)) for t, d in df.items()}
        self.unknown_idf = math.log(1 + (n + 0.5) / 0.5)

    def rank(self, terms: set[str]) -> list[tuple[Chunk, float]]:
        scored = []
        for c in self.chunks:
            score = 0.0
            for t in terms:
                tf = c.tokens.get(t, 0)
                if tf:
                    score += self.idf[t] * tf * (K1 + 1) / (tf + K1 * (1 - B + B * c.length / self.average))
            if score:
                scored.append((c, score))
        scored.sort(key=lambda x: -x[1])
        return scored

    def coverage(self, terms: set[str], chunk: Chunk) -> float:
        """질문의 핵심어 가운데 얼마나 들어 있는지 (드문 말일수록 크게 친다)."""
        total = sum(self.idf.get(t, self.unknown_idf) for t in terms)
        return sum(self.idf[t] for t in terms if t in chunk.tokens) / total if total else 0.0

    def search(self, question: str, top: int = 6) -> tuple[list[tuple[Chunk, float]], bool]:
        """(조각, 점수) 목록과, 질문에 답할 근거가 있어 보이는지를 돌려준다."""
        for pattern, word in SYNONYMS:
            question = pattern.sub(word, question)
        terms = key_terms(question)
        if not terms:
            return [], False
        best = self.rank(terms)[:top]
        return best, max((self.coverage(terms, c) for c, _ in best), default=0) >= MIN_COVERAGE

    def excerpt(self, chunk: Chunk, question: str, limit: int = 300) -> str:
        """조각에서 질문과 가장 많이 겹치는 줄과 그 앞뒤를 보여 준다."""
        terms = key_terms(question)
        lines = chunk.text.splitlines()
        gain = [sum(self.idf.get(t, 0) for t in terms & set(tokenize(line))) for line in lines]
        lo = hi = max(range(len(lines)), key=gain.__getitem__)
        size = len(lines[lo])
        while True:
            options = [i for i in (hi + 1, lo - 1) if 0 <= i < len(lines) and size + len(lines[i]) <= limit]
            if not options:
                break
            i = options[0]
            lo, hi, size = min(lo, i), max(hi, i), size + len(lines[i])
        return "\n".join(lines[lo:hi + 1])[:limit * 2]


@lru_cache(maxsize=1)
def get_index() -> Index:
    return Index(settings.regulations_dir)
