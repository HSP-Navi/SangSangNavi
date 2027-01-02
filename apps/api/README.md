# 상상나비게이션 백엔드

FastAPI + PostgreSQL. 화면별로 무엇을 부르는지는 `docs/SCREEN_API.md`, 주소마다의 규칙은 `docs/API.md`. 기준 화면은 2027-01-02의 거의 최종본 ver1 시안이고, 그 화면에 적혀 있던 값은 `docs/handoff-final1/data.json`에 있다.

학생, 선배, 글은 모두 지어낸 예시다. 과목, 비교과, 시간표, 규정은 한성대 홈페이지의 공개 자료에서 왔다.

## 실행

```bash
cd apps/api
cp .env.example .env                          # SECRET_KEY는 꼭 새로 만든다
sh scripts/build_web.sh                       # 화면을 빌드해서 web/에 넣는다 (Node 22)
docker compose --profile full up -d --build   # DB와 API를 함께 켠다 → http://127.0.0.1:8100/docs
```

코드를 고치면서 켤 때:

```bash
docker compose up -d db
cp .env.example .env
uv sync
uv run python -m app.seed                      # 처음 한 번. mock 데이터를 넣는다
uv run uvicorn app.main:app --reload --port 8100
```

자료를 바꿨을 때:

- `uv run python -m app.seed --refresh`: 과목, 비교과, 공지 같은 **학교 자료만** 새로 바꾼다. 학생 데이터는 그대로다. 도중에 잘못되면 아무것도 바뀌지 않는다. 관리자가 엑셀로 고친 값은 `mock.json` 값으로 돌아간다
- `uv run python -m app.seed --reset`: **학생 데이터까지 모두 지우고** 다시 넣는다

## 튼튼하게 돌리기

- **표 구조를 바꿀 때 데이터를 지우지 않는다.** `app/models.py`를 고친 뒤 `uv run python -m app.migrate new "설명"`으로 단계를 만들고(`app/migrations/versions/`), 만들어진 파일을 읽어 본다. 서버가 켜질 때 저절로 적용된다. 단계를 빠뜨리면 `tests/test_guard.py`가 알려 준다
- **백업**은 `backup` 컨테이너가 하루에 한 번 `backup/`에 남긴다(14개까지, `BACKUP_KEEP`. 자리는 `BACKUP_DIR`). 학생 기록이 들어 있으니 밖으로 보내지 않는다. 지금 한 번: `docker exec sangsang-navi-backup-1 sh /backup.sh once`
- **되살리기**: `sh scripts/restore.sh backup/파일.dump`는 다른 이름으로 풀어 보고 줄 수만 견준다. `--apply`를 붙이면 진짜로 바꾸고, 앞의 DB는 다른 이름으로 남긴다
- **보호막**(`app/guard.py`): 요청 크기와 횟수를 막고, 어떤 오류든 같은 모양으로 답하고, 보안 머리말을 붙인다. 느린 질의는 15초에 끊는다
- **기록**: `docker logs sangsang-navi-api-1`. 요청마다 한 줄이고, 누구인지 알 수 있는 것은 쓰지 않는다. 오류가 나면 답의 `requestId`로 찾는다
- **상태**: `docker ps`의 healthy 표시, `GET /api/live`(서버), `GET /api/health`(DB까지). 죽은 프로세스는 저절로 다시 켜진다
- 2027-01-02에 일부러 해 본 것: DB 다시 켜기(2번 503 뒤 정상), 프로세스 죽이기(끊김 없음), 깨진 백업 넣기(거절), 백업 되살리기
- 부하: 학생 5,600명을 넣고 50명이 쉬지 않고 누르게 했을 때 1초에 76건, 오류 0건. 가운데 값은 0.3~0.9초(재는 프로그램도 같은 컴퓨터에서 돌았다)

## 앱으로 쓰기

웹앱이라 스토어 없이 설치한다. 안드로이드 크롬은 메뉴의 "앱 설치", 아이폰 사파리는 공유 → "홈 화면에 추가". `apps/web/public/`의 `app.webmanifest`(이름, 아이콘)와 `sw.js`(인터넷이 끊기거나 서버를 다시 켜는 동안 `wait.html`을 보여 줌)가 맡는다. 화면과 학생 기록은 기기에 저장해 두지 않아서 옛 화면이 남지 않는다.

## 화면

`web/`은 `apps/web`을 빌드한 것이고 git에는 올리지 않는다. 서버를 켜면 `http://127.0.0.1:8100/`에서 바로 열린다. `web/` 안의 파일은 직접 고치지 않는다.

```bash
sh scripts/build_web.sh                              # 타입 검사, 테스트, 빌드를 거쳐 web/에 넣는다
docker compose --profile full up -d --build api      # 서버에 올린다
```

화면을 서버와 잇는 코드는 `apps/web/src/server/`에 있다. 화면 파일은 여기서 `NAVI`만 불러 쓴다.

| 파일 | 하는 일 |
|---|---|
| `server/boot.ts` | 서버와 주고받기. 앱이 켜지기 전에 `/api/screen`과 `/api/me`를 먼저 받는다 |
| `server/index.ts` | 예시 값을 서버 자료로 바꾸기(`NAVI.fill`), 트랙마다 다른 이수구분, 추천 순위 셈 |
| `server/save.ts` | 서버의 학생 ↔ 화면의 상태, 저장, 시작하기, 되돌리기 |
| `server/time.ts` | 진짜 분반으로 시간표 짜기와 그리기 |
| `server/talk.ts` | 꿀수다, 친구, 1:1, 멘토링 |
| `server/ai.ts` | AI가 거드는 두 곳: 상담 질문, 직접 적은 활동의 일 고르기 |

- 시안에 적혀 있던 값은 `docs/handoff-final1/data.json`에 꺼내 두었다. 서버 자료로 옮기는 일은 `scripts/build_main.py`, `build_v2.py`, `build_final.py`가 차례로 하고, 사람이 정한 짝은 `data/hansung/`의 `main.json`, `v2.json`, `final.json`에 있다
- 게시판, 뽐내기, 24문항 진로검사, 옛 멘토 신청은 앞 시안에 있던 기능이다. 서버에는 남아 있고 지금 화면은 쓰지 않는다
- 화면 파일은 압축해서 보낸다. `assets/`의 파일은 내용이 바뀌면 이름도 바뀌므로 브라우저가 계속 갖고 있게 하고, 나머지는 열 때마다 바뀌었는지 묻게 한다(`app/main.py`의 `Web`)
- 다른 컴퓨터에서 보려면 `.env`의 `NAVI_HOST`에 이 컴퓨터의 Tailscale 주소를 적고 `http://그 주소:8110/`을 연다

## 팀에 줄 묶음 만들기

```bash
uv run --with markdown python scripts/make_share.py share   # 명세(HTML), 화면별 응답 예시, 목데이터(엑셀·JSON) → zip
```

서버를 켜지 않아도 된다. 명세나 데이터를 고친 뒤 다시 돌리면 새로 만들어진다. 도커로 켜 두었으면 시험 화면 주소의 `/share/상상나비게이션_백엔드_공유.zip`에서 내려받을 수 있다.

## 설정 (`.env`)

`.env.example`에 전체 목록이 있다. 배포할 때 바꿀 것:

- `SECRET_KEY`: `openssl rand -hex 32`. 바꾸면 기존 로그인이 모두 풀린다
- `ADMIN_PASSWORD`: 비워 두면 관리자 로그인이 꺼진다
- `DEMO_MODE=false`: 예시 학생으로 둘러보기, 예시 나비의 자동 답, 지어낸 선배의 답을 모두 끈다
- `CORS_ORIGINS`: 화면 주소

## AI 켜기

AI는 두 곳에서 거든다. 화면 모양은 시안 그대로이고 들어가는 값만 AI가 만든다. 꺼져 있거나 답이 없으면 시안의 규칙대로 보인다.

- 포트폴리오 → 상담용의 "이런 것도 물어보세요": 내 계획을 보고 쓴 질문 세 개
- 활동 직접 적기의 "어떤 일을 하나요?": 이름에 어울리는 일을 미리 골라 둠. 학생이 바꿀 수 있다

```bash
# .env
LLM_PROVIDER=openai        # anthropic도 된다 (ANTHROPIC_API_KEY)
OPENAI_API_KEY=...
AI_TASKS=chip_suggest,counsel_questions   # 화면이 쓰는 작업만 연다
```

- 모델은 `LLM_MODEL`로 바꾼다. 비우면 OpenAI는 `gpt-6-luna`, Anthropic은 `claude-opus-5-6`이다.
- 한도: `AI_DAILY_LIMIT`(학생당 하루), `AI_TOTAL_DAILY_LIMIT`(전체 하루). 누구나 열 수 있는 서버에서는 꼭 낮게 둔다.
- 이름, 학번, 이메일, 전화번호는 빼고 보낸다. OpenAI에는 글을 저장하지 말라고(`store: false`) 함께 보낸다.
- 다른 LLM으로 바꾸려면 `app/ai/providers.py`에 `complete()`를 가진 클래스를 추가한다. 개인정보 제거, 캐시, 답 점검은 그대로 쓴다.
- 문장 지시는 `app/ai/prompts/*.md`에 있다.

## 한성대 교육과정 데이터

화면에 넣는 `data/mock.json`은 한성대 홈페이지의 공개 자료로 만든다. 학교가 실제 데이터를 주지 않아서 공개된 교육과정·과목 소개·비교과·졸업요건·학사일정을 모았다.

```bash
uv run python scripts/fetch_curriculum.py /tmp/hansung-pages   # 홈페이지에서 받기 → data/hansung/raw.json
uv run python scripts/build_data.py                             # 합치기 → data/mock.json
uv run python -m app.seed --refresh                             # DB에 넣기 (학생 데이터는 그대로)
```

손으로 고치는 파일은 `data/hansung/`에 있다.

- `portal_programs.json`: 스마트자기관리시스템 첫 화면의 비교과 34개. `robots.txt`가 첫 화면만 허용해 목록과 상세는 자동으로 모으지 않는다
- `portal_picks.json`: 위 34개를 전교생용, 트랙용, 제외로 나눈 표와 업무 칩 초안. 34개가 한 번씩 들어 있지 않으면 `build_data.py`가 멈춘다
- `manual.json`: 그림으로만 공개된 로드맵 4개, 트랙 졸업요건 요약, 교양 비교과, 직업과 트랙 연결
- `tags.json`: 과목과 비교과마다 해 보게 되는 업무(업무 칩), 직업과 이어지는지(`related`), 어울리는 분야(`fields`). `tag_items.py`가 만든다
- `job_courses.json`: 직업마다 먼저 들으면 좋은 전공 과목. `pick_core.py`가 만든다
- `chips.txt`: 이름만 보고 붙인 옛 업무 칩 초안. `tags.json`에 없는 과목만 이것을 쓴다
- `main.json`: 메인 화면 시안에 맞춘 값. 직업 이름 연결, 새 직업, 예시 학생 김지우와 친구
- `final.json`: 거의 최종본 시안에 맞춘 값. 지어낸 선배 10명, 꿀수다 예시 대화, 과목이 없는 트랙의 업무
- `more.json`: 진로 고민 단계, 취업 수기 주소, 공지 분류 규칙, 교외 활동, 교양 영역
- `guide_rules.json`: 가이드북의 비교과를 전교생용과 트랙용으로 나누는 규칙과 업무 칩 초안
- `examples.json`: 가상의 예시 학생과 선배 계획. 과목과 학기는 실제 교육과정에 맞춘다

시간표, 공지, 또래 자료, 만약에 계획은 `scripts/build_more.py`가, 메인 화면에 필요한 자료는 `scripts/build_main.py`가 만들고 `build_data.py`가 함께 부른다.

시간표와 비교과 목록은 학교 홈페이지 공지에 첨부된 PDF에서 읽는다. 종합정보시스템과 스마트자기관리시스템은 `robots.txt`가 자동 수집을 막지만, 같은 내용이 자동 수집을 허용하는 홈페이지에 올라온다.

```bash
uv run --group scrape python scripts/fetch_timetable.py   # 수강신청책자_강의정보 → data/hansung/timetable.json (약 30초)
uv run --group scrape python scripts/fetch_programs.py    # 비교과 가이드북 → data/hansung/guide_programs.json
uv run python scripts/fetch_notices.py                    # 한성공지 RSS → data/hansung/notices.json
```

새 학기 책자가 공지에 올라오면 `fetch_timetable.py`의 `BOOKS`에 한 줄을 더한다. 그러면 예상 시간표 대신 실제 시간표가 들어간다.

### 추천용 꼬리표

추천은 학생이 화면을 열 때 규칙으로 계산한다. AI는 그 전에 **과목과 직업에 꼬리표를 붙일 때만** 쓰고 결과를 파일로 남긴다. 학생 수만큼 밤마다 돌리는 작업은 없다.

```bash
uv run python scripts/tag_items.py && uv run python scripts/pick_core.py   # 새로 생겼거나 바뀐 것만. 바뀐 것이 없으면 AI를 부르지 않는다
uv run python scripts/build_data.py && uv run python -m app.seed --refresh
```

학교 자료를 새로 받은 뒤(한 학기에 한 번쯤) 돌린다. 처음부터 모두 붙여도 1~2달러이고, 학생 정보는 보내지 않는다. 마음에 들지 않는 꼬리표는 파일에서 고치고 `"by": "hand"`(분야는 `"fieldsBy": "hand"`)로 바꿔 두면 다시 덮어쓰지 않는다. `"unsure": true`는 AI의 답이 갈린 것이라 사람이 먼저 볼 것이다.

순위 셈은 `apps/web/src/server/index.ts`의 `fit`, `near`, `core`, `vary`에 있고, `features/plan/recommend.tsx`와 `lib/roadmap.ts`가 부른다. 팀의 원래 순위로 되돌리려면 `git diff main -- apps/web/src/features/plan/recommend.tsx apps/web/src/lib/roadmap.ts`에서 이 네 가지를 부르는 줄만 되돌린다.

`build_data.py`는 없는 과목, 그 학기에 열리지 않는 과목, 업무 칩이 빠진 과목이 있으면 `mock.json`을 쓰지 않고 고칠 곳을 알려 준다.

## 학사 규정 자료

`data/regulations/`에 한성대 홈페이지 27쪽을 모아 두었다. 새로 받기: `uv run python scripts/fetch_regulations.py` (받은 뒤 서버를 다시 켠다)

`uv run python scripts/eval_rag.py`로 검색 정확도를 잰다. 2026-12-23 결과 (상위 6개 안에 근거가 있는지):

| 질문 | 근거를 찾음 | 무관한 질문을 거절함 |
|---|---|---|
| 조정에 쓴 질문 | 15/15 | 3/3 |
| 검증용 질문 | 8/9 | 3/3 |

검증용 질문도 조정하는 동안 결과를 봤으므로 완전히 새로운 질문의 정확도는 이보다 낮을 수 있다.

## 테스트

```bash
uv run pytest                                  # SQLite
# 화면을 빌드하지 않았으면 화면 테스트 3개는 건너뛴다
# 느리면 파일별로 나눠 돌린다: uv run pytest tests/test_excel.py
docker exec sangsang-navi-db-1 psql -U navi -c 'create database navi_test'
TEST_DATABASE_URL=postgresql+psycopg://navi:navi@127.0.0.1:5433/navi_test uv run pytest
```

부하 확인은 `scripts/load_check.py` 맨 위의 설명을 본다. 서버를 `RATE_LIMIT=false`로 켜야 한다.

## 아직 없는 것

- 학교 로그인. 지금은 토큰을 가진 브라우저가 곧 그 학생이다. 토큰을 잃으면 데이터를 다시 열 수 없다. `app/security.py`의 `issue_token`을 부르는 곳에 학교 로그인을 붙인다
- 진짜 성적표로 해 본 시험. 성적표 PDF·사진·붙여 넣기는 시안이 브라우저에서 읽는데, 진짜 양식이 없어서 시안의 예시로만 확인했다
- 관리자 화면. 신고 처리와 선배 답 올리기는 주소(`/api/admin/...`)만 있다
- 대화의 실시간 연결. 화면이 몇 초마다 새 말을 물어본다
- 드문 트랙 조합을 가진 학생이 공개한 계획에서 누구인지 짐작될 수 있는 문제의 처리
