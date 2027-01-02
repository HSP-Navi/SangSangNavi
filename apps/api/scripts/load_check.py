"""부하 확인: 학생 N명을 넣고, 여러 명이 동시에 화면 열기·저장·꿀수다를 할 때 걸리는 시간을 잰다.

별도 DB에서만 쓴다 (이름이 _load로 끝나야 한다). 재는 서버는 같은 DB와 SECRET_KEY로, RATE_LIMIT=false를 주고 켠다.
    DATABASE_URL=.../navi_load uv run python scripts/load_check.py http://127.0.0.1:8101 5600
"""
import json
import statistics
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.config import settings  # noqa: E402

assert settings.database_url.endswith("_load"), "부하 확인용 DB(_load)가 아닙니다"
from app.db import SessionLocal  # noqa: E402
from app.models import Student  # noqa: E402
from app.security import issue_token  # noqa: E402
from app.students import create_student  # noqa: E402

base, total = sys.argv[1], int(sys.argv[2])
examples = json.loads(settings.mock_path.read_text(encoding="utf-8"))["exampleStudents"]
started = time.monotonic()
with SessionLocal() as db:
    have = db.query(Student).count()
    for n in range(have, total):
        create_student(db, examples[n % 6] | {"id": f"load-{n}"})
        if n % 200 == 0:
            db.commit()
            db.expunge_all()
    db.commit()
print(f"학생 {total}명 준비 {time.monotonic() - started:.0f}초")

times: dict[str, list[float]] = {}
errors: list[str] = []


def timed(http, name, method, url, **kw):
    t = time.monotonic()
    r = http.request(method, url, **kw)
    times.setdefault(name, []).append((time.monotonic() - t) * 1000)
    if r.status_code >= 400:
        errors.append(f"{name} {r.status_code} {r.text[:100]}")
    return r


def user(n: int) -> None:
    """한 사람이 앱을 열고, 계획을 저장하고, 꿀수다에서 한마디 하고, 새 말이 있는지 두 번 확인한다."""
    auth = {"Authorization": f"Bearer {issue_token('student', f'load-{n * 7 + 100}')}"}
    with httpx.Client(base_url=base, headers=auth, timeout=30) as http:
        timed(http, "공통 자료", "GET", "/api/screen")
        me = timed(http, "내 데이터", "GET", "/api/me").json()
        me["student"]["points"] += 10
        timed(http, "저장", "PUT", "/api/me", json={"student": me["student"], "version": me["version"]})
        timed(http, "친구", "GET", "/api/friends")
        rooms = timed(http, "방 목록", "GET", "/api/rooms").json()
        room = f"/api/rooms/{rooms['trackRoom'] or 'f'}"  # 트랙을 안 정한 새내기는 새내기방
        timed(http, "방 들어가기", "PUT", f"{room}/me", json={"anon": True})
        timed(http, "말하기", "POST", f"{room}/messages", json={"body": f"{n}번째 인사예요"})
        rev = timed(http, "방 읽기", "GET", room).json()["rev"]
        for _ in range(2):
            rev = timed(http, "새 말 확인", "GET", f"{room}?rev={rev}").json()["rev"]


t = time.monotonic()
with ThreadPoolExecutor(50) as pool:
    list(pool.map(user, range(300)))
took = time.monotonic() - t
for name, values in times.items():
    values.sort()
    print(f"{name}: 중간 {statistics.median(values):.0f}ms, 95% {values[int(len(values) * .95)]:.0f}ms")
print(f"동시 50명, 요청 {sum(map(len, times.values()))}건, {took:.1f}초, 오류 {len(errors)}건 {errors[:3]}")
