# 상상나비게이션 API

- 개발 서버: `http://127.0.0.1:8100`. 직접 눌러 볼 수 있는 문서: `/docs`
- 화면마다 무엇을 부르는지는 `SCREEN_API.md`에 있다. 이 문서는 주소마다의 자세한 규칙이다.
- 기준 화면은 2027-01-02에 받은 거의 최종본 ver1 시안이다.
- 🔒 학생 = `Authorization: Bearer <학생 토큰>`, 🔑 관리자 = 관리자 토큰
- 오류는 `{"detail": ...}`로 온다. 401 로그인 필요, 403 권한 없음, 404 없음, 409 충돌, 413 너무 큼, 422 값이 잘못됨

## 화면에서 부르는 법

앱을 열 때 `GET /api/screen`과 `GET /api/me`를 한 번씩 부르고, 학생이 고치면 0.5초쯤 모아서 `PUT /api/me`로 통째로 저장한다. 시안 모양이 아니라 서버 모양 그대로 쓰고 싶으면 `/api/screen` 대신 `GET /api/reference`를 부른다.
`retired`에 있는 과목은 목록에 보이지 않게 하고, 이미 들은 과목의 이름을 찾을 때만 쓴다.

```js
const api = async (path, { token, ...opt } = {}) => {
  const r = await fetch(import.meta.env.VITE_API + path, {
    ...opt,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
  })
  if (!r.ok) throw Object.assign(new Error(path), { status: r.status, body: await r.json().catch(() => null) })
  return r.status === 204 ? null : r.json()
}
```

## 기준 데이터 (로그인 없음)

| 주소 | 설명 |
|---|---|
| `GET /api/reference` | 고정 데이터 전체와 `retired`. `notices`에는 화면이 바로 쓸 수 있는 것(마감일이 있는 비교과·공모전·학사일정)만 들어 있다. ETag가 있어 바뀌지 않았으면 304 |
| `GET /api/courses?year=2027&semester=1&track=kic&category=&grade=&chip=&q=` | 과목 찾기. `source`가 `official`이면 올린 개설과목 기준, `expected`면 교육과정상 예상 학기, `null`이면 학기를 정하지 않음. `track`을 주면 `tracks` 전체에서 찾고, 구분·학년·학기는 그 트랙 기준(`byTrack`)으로 바꿔서 준다 |
| `GET /api/timetable?year=2027&semester=1&track=&grade=&course=` | 시간표. `course`는 여러 번 쓸 수 있다. `{year, semester, sample, items: [{courseId, name, section, day, start, end, credits, category, grade}]}`. 2026년 1·2학기는 실제 시간표이고 교수(`professor`)와 강의실(`room`)도 있다. 한 분반이 일주일에 두 번 모이면 두 줄이다. `sample: true`면 아직 안 나온 학기를 **작년 같은 학기 시간표로 예상**한 것이니 화면에 "예상"이라고 적는다. 교수와 강의실도 작년 것이다. `online`은 온라인으로 듣는 시간(주당)이고, `day`가 없는 줄은 전부 온라인이거나 시간이 아직 안 정해진 분반이다 |
| `GET /api/notices?kind=&track=&q=` | 학교 공지와 비교과 신청 마감 전체. 학생에게 맞는 것만 고른 목록은 아래 `/api/me/alerts` |
| `GET /api/programs?semester=1&chip=` | 비교과 찾기 (전교생 대상) |
| `GET /api/track-programs?track=kic` | 트랙 학생만 하는 비교과. 트랙 홈페이지에 적힌 그대로라 `points`는 `"20pt"`, `"팀장 30pt, 팀원 20pt"` 같은 글이다 |
| `GET /api/jobs?field=&chip=&q=` | 직업 찾기 |
| `GET /api/rule-sets/match?admission=편입&entry_year=2025` | 입학 유형·연도에 맞는 졸업 규칙. 없으면 404 |

## 학생

| 주소 | 입력 | 응답 |
|---|---|---|
| `GET /api/demo/students` | | `{items: [{id, persona, tagline, about}]}` |
| `POST /api/demo/start` | | 201, `{student, settings, version, nickname, token}`. 누를 때마다 예시 학생 김지우를 새로 하나 만든다. 사흘 동안 안 쓰면 지워지고, 많아야 500명까지 둔다. `DEMO_MODE=false`면 404 |
| `POST /api/demo/login` | `{studentId}` | `{student, settings, version, token}` |
| `POST /api/students` | `{student, settings?}` | 201, 위와 같음. id가 이미 있으면 409 |
| 🔒 `GET /api/me` | | `{student, settings, version, nickname}`. `nickname`은 학생이 안 정했어도 늘 있다 |
| 🔒 `PUT /api/me` | `{student, version, settings?}` | `{version}` |
| 🔒 `DELETE /api/me` | | 204. 내 데이터, 친구와 1:1 대화, 멘토링 대화, 공개한 계획을 모두 지운다. 꿀수다에 쓴 말과 게시글은 별명만 남고 누구인지는 지워진다. 처음부터 있던 예시 학생이면 403 |
| 🔒 `POST /api/me/reset` | | 예시 학생을 처음 상태로 되돌리고 `{student, settings, version, nickname}`을 준다. 진짜 학생이면 403 |
| 🔒 `GET /api/me/aptitude` | | 진로검사 결과 `{aptitude, types, jobs, version}`. 안 했으면 `aptitude`가 `null` |
| 🔒 `POST /api/me/aptitude` | `{answers: {q1: 1~5, …}}` 또는 `{scores: {yellow: 0~100, …}}` | 둘 중 하나만. `answers`는 24문항, `scores`는 여섯 색을 모두 보내야 한다. 여섯 색 점수(0~1)를 `student.aptitude`에 저장하고 **`version`을 1 올린다** |
| 🔒 `DELETE /api/me/aptitude` | | 검사 결과를 지운다. `version`이 오른다 |
| 🔒 `GET /api/me/plans` | | 계획마다 `credits`, `points`, `terms`, `tasks`, `ready`(지금 준비된 정도 0~1), `readyWithPlan`, `sameAsActive`, `onlyHere` |
| 🔒 `POST /api/me/timetable/suggest` | `{mode, year?, semester?, term?, credits?, include?, exclude?}` | 추천 시간표. 저장하지 않는다. 자세한 것은 `SCREEN_API.md` 4번 |
| `GET /api/screen` | | 시안의 `js/data.js`와 같은 이름·모양의 실제 값. 과목, 트랙, 직업, 졸업 기준(`RULES`), 두 학기 분반(`sections`), 공지, 선배(`alumni`). 로그인이 필요 없고 누구에게나 같은 값이다 |
| 🔒 `GET /api/me/alerts` | | `{items, others, schedule}`. `items`는 이 학생에게 맞는 공지, `others`는 나머지, `schedule`은 다가오는 학사일정. 각각 고른 이유 `why`(문장 배열)와 남은 날 `daysLeft`가 있다 |
| 🔒 `GET /api/peers?track=` | | `{track, source, total, items: {과목·활동 id: 사람 수}}`. "같은 트랙 14명 중 9명이 들었어요"에 쓴다. 실제 학생이 20명이 되기 전에는 `source: "sample"`(예시)이고, 5명보다 적게 들은 것은 빼고 준다 |
| 🔒 `POST /api/visits` | `{screen}` | 204. 화면마다 하루 한 번만 남는다 |

- `student`는 화면이 쓰는 학생 객체 전체다. 서버가 모르는 필드도 그대로 저장하고 돌려준다.
- `version`은 마지막으로 받은 값을 보낸다. 다른 기기에서 먼저 저장했으면 409와 `{"detail": {"message", "version"}}`이 온다. 이때 `GET /api/me`로 다시 읽는다.
- `settings`에는 `activeRoadmap`(대표 계획의 id)과 `dark`(어두운 화면), `screen`(화면이 기억할 것: 직접 적은 활동, 편입 인정 학점, 상담 때 물어볼 것)을 넣는다. 서버는 `screen`의 내용을 보지 않는다.
- 학생에 더 넣을 수 있는 것(없어도 된다)
  - `stage`: 진로 고민 단계. 값은 `/api/reference`의 `stages`. `think`(고민 중)면 `candidates`에 후보 직업 아이디를 넣는다. 알리미가 후보 직업까지 보고 고른다
  - `nickname`: 별명(12자까지). 친구, 수업방, 게시판에 보인다
  - `wing`, `portfolio`: 날개 모양과 포트폴리오. 모양은 `SCREEN_API.md` 7번과 9번
  - `onboarding`(시작할 때 답한 것), `ownCourses`(직접 적은 과목 `{name, credits, category, chips}`), `gradChecks`(스스로 확인한 졸업 요건), `savedPaths`(저장한 다른 길, 20개까지), `timetableWishes`(시간표 취향), `mentorNotes`(멘토링에서 남긴 말), `noticeMarks`(공지 읽음·별표)
  - `timetable`: 학생이 고른 시간표. `{"2027-1": [{"refId": "GEN0924", "section": "A"}]}`
- 계획(`roadmaps`)은 열 개까지 넣을 수 있다. "만약에" 계획도 같은 모양으로 넣는다. 지금 쓰는 계획의 id는 `settings.activeRoadmap`에 넣는다.
- 새 학생의 `id`는 추측할 수 없게 `s-${crypto.randomUUID()}`로 만든다. **이름이나 학번을 쓰지 않는다.**

## 함께

| 주소 | 입력 | 설명 |
|---|---|---|
| 🔒 `GET /api/shared` | | `{seniorRoads, published, centerPlans, mentors, mentorRequests, posts, schedule, hiddenTexts}`. `centerPlans`는 센터가 엑셀로 올린 추천 계획. `published`의 `owner`는 내 것이면 내 id, 다른 학생이면 `other`, 예시면 `sample` |
| 🔒 `POST /api/roads` | `{roadmapId, title, keywords, story, colorMix, withTimetable?}` | 계획을 익명으로 공개. 공개 범위가 `비공개`나 `친구만`이면 403, `학과 안`이면 같은 계열 학생에게만 보인다. 다시 올리면 덮어쓴다. `withTimetable: true`면 시간표도 함께 공개한다 |
| 🔒 `DELETE /api/roads/{id}` | | 내가 올린 계획 내리기 |
| 🔒 `POST /api/roads/{id}/import` | | 가져간 횟수 +1. 내 계획에 넣는 일은 화면이 하고 `PUT /api/me`로 저장 |
| 🔒 `POST`·`DELETE /api/mentors/{id}/request` | | 멘토 연결 요청·취소 |
| 🔒 `GET /api/posts?board=&limit=50` | | 게시판 한 칸. `board`는 `new`, `move`, `track`(내 1·2트랙 가운데 하나라도 걸린 글), `color`(내 나비를 이루는 두 색), `class`(내가 듣거나 들은 과목). 내가 쓴 글·댓글은 `mine: true` |
| 🔒 `POST /api/posts` | `{board, title, body?, tag?, track1?, track2?, courseId?}` | `tag`는 `질문`(기본) 또는 `노하우`. `board`를 비우면 `track`이고, 트랙을 비우면 내 트랙을 쓴다. `color`는 서버가 내 나비에서 가장 많은 색을 붙인다(아직 색이 없으면 422). `class`는 `courseId`가 꼭 있어야 한다 |
| 🔒 `DELETE /api/posts/{id}`, `DELETE /api/posts/{id}/comments/{댓글 id}` | | 내가 쓴 것만 |
| 🔒 `POST /api/posts/{id}/comments` | `{body}` | 댓글이 붙은 글 전체를 돌려준다 |
| 🔒 `POST /api/posts/{id}/reports` | `{reason}` | `욕설이나 비방`, `광고·홍보`, `개인정보가 드러나요`, `그 밖의 이유` |

### 친구

`{id}`는 두 사람 사이의 번호다.

| 주소 | 입력 | 설명 |
|---|---|---|
| 🔒 `GET /api/friends` | | `{code, scope, received, sent, friends}`. 사람마다 `{id, name, anon, about}`이고 친구에는 `shows`, `visible`, `plan`, `unread`, `last`가 더 있다. 내 친구 코드는 처음 부를 때 만들어진다 |
| 🔒 `POST /api/friends/requests` | `{code}` 또는 `{messageId}` | 201 `{id, status, name, anon, about}`. `messageId`는 꿀수다에서 그 사람이 쓴 말이고, 나도 그 방에 들어가 있어야 한다. 상대가 먼저 신청해 두었으면 바로 `accepted`. 나에게 422, 없는 코드 404, 이미 신청했거나 친구 409, 답을 기다리는 신청이 20개면 429 |
| 🔒 `POST /api/friends/requests/{id}/accept` | | 204. 받아 주면 1:1 대화방 `d:{id}`가 생긴다 |
| 🔒 `DELETE /api/friends/requests/{id}` | | 받은 신청 거절, 보낸 신청 취소. 거절된 사람에게는 계속 기다리는 중으로 보인다 |
| 🔒 `PATCH /api/friends/{id}` | `{shows}` | 이 친구에게 내 계획을 보여 줄지. 처음에는 꺼져 있다 |
| 🔒 `DELETE /api/friends/{id}` | | 친구 끊기. 나눈 대화도 지워진다 |

꿀수다에서 익명으로 만난 사이면 친구가 된 뒤에도 익명 별명만 보인다. 같은 사람이 다른 별명으로 쓴 말에 또 신청해도, 이미 친구라는 것을 알려 주지 않는다.

### 꿀수다와 1:1 대화

방 이름표(`key`): `c:과목id` 수업방, `p:트랙+트랙` 트랙방, `f` 트랙 고민방, `m` 편입생 모임방, `d:친구번호` 1:1. 볼 수 없는 방이면 403이나 404.

| 주소 | 입력 | 설명 |
|---|---|---|
| 🔒 `GET /api/rooms` | | `{trackRoom, people: {key: 명}, mine: [{key, anon, nick, unread, last, …}], exampleAnswers}`. `exampleAnswers`가 `true`면 예시 나비가 저절로 답하니 화면에 알린다 |
| 🔒 `GET /api/rooms/{key}?rev=` | | `{rev, changed, messages, people, here, typing, …}`. 가진 `rev`를 보내면 바뀐 것이 없을 때 `changed: false`만 온다. 읽으면 안 읽은 수가 0이 된다 |
| 🔒 `PUT /api/rooms/{key}/me` | `{anon}` | 참여하기. 이미 들어가 있으면 보이는 이름만 바뀐다 |
| 🔒 `DELETE /api/rooms/{key}/me` | | 나가기 |
| 🔒 `POST /api/rooms/{key}/typing` | | 쓰는 중 표시. 몇 초 뒤 저절로 꺼진다 |
| 🔒 `POST /api/rooms/{key}/messages` | `{body, kind?, category?, replyTo?, plan?}` | 1~500자. `kind`는 `talk`, `ask`, `crew`, `plan`, `info`. 수업방에서는 `crew`와 `plan`을, 1:1에서는 `talk` 말고는 못 쓴다(422). `info`는 그 수업을 들은 사람만(403). 연락처가 있으면 422, 너무 자주 보내면 429 |
| 🔒 `DELETE /api/rooms/{key}/messages/{말 id}` | | 내가 쓴 말 지우기 |
| 🔒 `PUT`·`DELETE /api/rooms/{key}/messages/{말 id}/like` | | 달콤해요와 취소. 내 말이면 422 |
| 🔒 `POST`·`DELETE /api/rooms/{key}/messages/{말 id}/reports` | `{reason?}` | 신고와 되돌리기. 신고한 말은 나에게 바로 안 보인다. 서로 다른 세 명이 신고하면 관리자가 볼 때까지 모두에게 가린다 |

말 옆의 분반, 교수님(성만), 학년, 트랙, 들은 학기는 서버가 학생의 기록에서 붙인다.

### 멘토링

| 주소 | 입력 | 설명 |
|---|---|---|
| 🔒 `GET /api/mentoring` | | `{items: [{alumniId, topic, showsPlan, appointment, kept, waiting, example, messages}]}` |
| 🔒 `POST /api/mentoring/{선배 id}/messages` | `{body, topic?, showsPlan?, question?, plan?, appointment?}` | 물어보기. 답을 기다리는 중이면 409, 연락처가 있으면 422 |
| 🔒 `POST /api/mentoring/{선배 id}/answers` | `{messages: [{body, question?, greeting?, items?}]}` | 지어낸 선배의 답을 저장한다. 시연할 때만. 진짜 졸업생이면 403 |
| 🔒 `PATCH /api/mentoring/{선배 id}` | `{kept: [말 id]}` | 내 기록에 남길 말 |
| 🔒 `DELETE /api/mentoring/{선배 id}` | | 대화 지우기 |

### 뽐내기

지금 시안에는 없고 서버에만 남아 있다.

| 주소 | 입력 | 설명 |
|---|---|---|
| 🔒 `GET /api/showcase` | | 올린 사람들의 나비 카드 `{id, nickname, mine, example, wing, colors, destination, tracks, likes, liked}`. 내 카드가 맨 앞, 그다음은 멋짐이 많은 순서 |
| 🔒 `PUT`·`DELETE /api/me/showcase` | | 내 카드 올리기와 내리기. 내리면 받은 멋짐도 사라진다 |
| 🔒 `PUT`·`DELETE /api/showcase/{id}/like` | | 멋짐과 멋짐 취소. 내 카드면 422, 내려간 카드면 404 |

이름, 성적, 메모는 공개한 계획에 들어가지 않는다. `story`와 글 본문은 학생이 쓴 그대로 나간다.

## AI

화면은 `counsel_questions`(상담용 포트폴리오)와 `chip_suggest`(활동 직접 적기) 두 가지만 쓴다. 나머지는 처음 뼈대에 있던 것이고, 시험 서버에서는 `AI_TASKS` 설정으로 막아 두었다(`reason`이 `off`). 직업과 과목 추천은 AI가 아니라 화면과 서버의 계산으로 한다. AI는 학교 자료가 바뀔 때 과목과 활동에 꼬리표를 미리 붙이는 데만 썼다.

🔒 `POST /api/ai/{작업}` — `{facts, fallback}` → `{result, source, reason}`

| 작업 | 쓰는 곳 | `fallback`과 `result` |
|---|---|---|
| `job_reason` | 직업을 보여 주는 이유 | 문장 |
| `route_change` | 진로·트랙을 바꾸면 달라지는 점 | 문장 |
| `add_preview` | 과목·활동을 더하면 달라지는 점 | 문장 |
| `term_review` | 이번 학기 돌아보기 | 문장 |
| `portfolio_star` | 한 일을 상황·할 일·행동·결과로 정리 | 문장 |
| `counsel_questions` | 상담 질문 3개 | 문장 배열 |
| `chip_suggest` | 적은 글에 어울리는 업무(최대 3개) | 업무 아이디 배열 |

```json
{"facts": {"직업": "기록관리사", "겹치는 일": ["자료 분류"], "아직 안 해 본 일": ["보존 기록 작성"]},
 "fallback": "자료 분류를 해 본 적이 있어 보여 드려요."}
```

- `facts`에는 **화면이 계산한 결과**를 넣는다. AI는 계산하지 않고 문장만 쓴다. 최대 8,000자.
- 항상 200과 쓸 수 있는 `result`가 온다. `source`는 `ai`, `cache`, `fallback` 중 하나다.
- `fallback`으로 바뀌는 때(`reason`): AI 꺼짐 `off`, 하루 한도 `daily_limit`, 시간 초과 `timeout`, 단정하는 말 `assertive`, `facts`에 없는 숫자 `unknown_number`, 관리자가 숨긴 문장 `hidden` 등
- 이름, 아이디, 학번(7자리), 이메일, 전화번호는 보내기 전에 지운다. 학생이 자유롭게 쓴 글에 든 **다른 사람의 이름은 걸러내지 못한다.**
- 문장 내용은 `app/ai/prompts/<작업>.md`만 고치면 바뀐다. 고치면 캐시도 새로 만들어진다. 서버는 다시 켜야 한다.

🔒 `POST /api/regulations/ask` — `{question}` → 학사 규정 답과 근거

```json
{"answer": "...", "found": true, "source": "ai", "reason": null,
 "sources": [{"title": "편입생 이수체계", "heading": "학사편입생", "url": "https://www.hansung.ac.kr/hansung/6221/subview.do",
              "fetched": "2026-12-23", "excerpt": "..."}]}
```

근거를 못 찾으면 `found: false`이고 AI를 부르지 않는다. AI가 꺼져 있으면 답 대신 찾은 원문을 보여 준다. 화면에는 `url`과 확인한 날(`fetched`)을 함께 보여 준다.

## 관리자

| 주소 | 설명 |
|---|---|
| `POST /api/admin/login` | `{password}` → `{token}` (12시간). 서버에 비밀번호가 없으면 503 |
| 🔑 `GET /api/admin/templates/{종류}.xlsx?blank=true` | 양식. `blank`를 빼면 지금 값이 채워진 파일 |
| 🔑 `POST /api/admin/uploads/{종류}?mode=merge&dry_run=true` | 파일 필드 이름은 `file`, 5MB까지 |
| 🔑 `GET /api/admin/uploads` | 최근 업로드 50건 |
| 🔑 `GET /api/admin/stats` | 학생 수, 과목·비교과 확인 수, 신고 수, 오늘 AI 사용 |
| 🔑 `GET /api/admin/overview?examples=true` | 진로 고민 단계, 목적지, 트랙, 진로검사, 학년, 계획 수 분포. `examples`를 빼면 실제 학생만 센다 |
| 🔑 `GET /api/admin/students?limit=200&offset=0` | 통계·내려받기용. 별명과 포트폴리오는 빼고, 이름과 id 대신 `학생-3f9a1c` 같은 고정 코드 |
| 🔑 `GET /api/admin/visits?days=90` | 이용 기록 |
| 🔑 `GET /api/admin/mentoring?waiting=true` | 진짜 졸업생에게 전할 질문. 학생은 고정 코드로만 보인다. 지어낸 선배에게 물은 것은 빼고 준다 |
| 🔑 `POST /api/admin/mentoring/{id}/answers` | 졸업생에게 받은 답 올리기 `{messages: [{body}]}` |
| 🔑 `GET /api/admin/mentor-requests` | 옛 멘토 연결 요청 |
| 🔑 `GET`·`PATCH /api/admin/moderation` | `roadBadges`는 보낸 계획만 바뀌고, `mentorOff`·`hiddenPosts`·`hiddenTexts`·`hiddenMessages`는 보낸 목록으로 통째로 바뀐다. 꿀수다는 **신고된 말만** `messages`에 보인다 |
| 🔑 `DELETE /api/admin/message-reports/{말 id}` | 문제없는 말이면 신고를 지우고 다시 보이게 한다 |
| 🔑 `DELETE /api/admin/reports/{id}` | 신고 지우기 |
| 🔑 `POST /api/admin/schedule`, `DELETE /api/admin/schedule/{id}` | 일정 `{title, from, to}` |
| 🔑 `DELETE /api/admin/center-plans` | 센터 추천 계획을 모두 내린다 |

### 엑셀 8종

| 종류 | 시트 |
|---|---|
| `courses` 교육과정 | 과목 |
| `offerings` 개설과목 | 개설과목 |
| `programs` 비교과 | 비교과 |
| `jobs` 직업·업무 | 직업, 직업업무 |
| `rules` 졸업요건·트랙 | 졸업요건, 트랙. 교양을 나눠 세려면 `필수교양`, `선필교양`, `일반교양` 칸도 적는다 |
| `timetable` 시간표 | 시간표. 2027년 1학기 시간표가 나오면 `예시` 칸을 비우고 올린다. 그러면 "예상" 표시가 사라진다. 온라인 수업은 `요일`·`시작`·`끝`을 비우고 `온라인시간`에 주당 시간을 적는다 |
| `notices` 공지 | 공지 |
| `plans` 센터 추천 계획 | 추천 계획. 화면(운영 관리 > 추천 진로 계획)에서 내려받는 양식과 같다 |

- `업무` 칸은 `curate:0.5|document:0.5`처럼 쓴다. 쓸 수 있는 아이디는 양식의 `업무 목록` 시트에 있다.
- `mode=merge`(기본)는 파일에 있는 줄만 추가·수정한다. `replace`는 파일에 없는 줄을 목록에서 뺀다. 지우지는 않고 `retired`로 옮긴다.
- 오류가 한 줄이라도 있으면 **아무것도 바뀌지 않는다.** `errors`에 `{sheet, row, message}`가 온다.
- `dry_run=true`로 먼저 결과를 보여 주고, 확인하면 다시 올리게 하면 좋다.

## 실제 한성대 자료로 바꾼 데이터 (2027-01-02)

`data/mock.json`은 `scripts/build_data.py`가 만든다. 무엇이 실제이고 무엇이 예시인지는 `_meta`에 적혀 있다.

| 키 | 출처 |
|---|---|
| `tracks` 49개, `courses` 1,094개 | 한성대 각 단과대학 홈페이지의 트랙별 교육과정과 교과목 소개. 글로벌인재대학(유학생 전용)과 자기설계전공(정해진 과목 없음)은 뺐다 |
| `trackPrograms` | 트랙 홈페이지의 비교과 목록 |
| `programs` 중 `sample`이 없는 것 | 전교생 대상 비교과. `url`이 있으면 스마트자기관리시스템에서 옮긴 것이고 `apply`(신청 기간), `run`(운영 기간), `unit`(개인·팀), `capacity`(정원, 있을 때만)가 함께 온다. 가이드북에 있는 것은 점수를 채웠고, 점수를 찾지 못한 2개만 0점 |
| `programs` 중 `chipsDraft: true` | 업무 칩이 AI 초안이라 팀 검토가 필요한 것 |
| `schedule` | 한성대 학부 학사일정 (오늘 이후 일정만) |
| `notices` | 한성대 홈페이지 공지와 비교과 신청. 어떤 트랙·업무와 맞는지(`tracks`, `chips`)는 제목을 보고 붙인 초안 |
| `ruleSets[].liberalSplit` | 교양필수 13, 선택필수교양 15, 자율교양 3 (합 31). 화면에 들어 있던 6·9·16은 실제와 달라서 바꿨다 |
| `courses[].area` | 선택필수교양의 영역(2024년에 바뀐 이름). 146개는 학교 책자로 확인했고 `areaDraft: true`인 30개는 확인이 필요한 초안 |
| `timetable` | 2026년 1학기 1,137분반과 2학기 1,059분반은 학교 공지에 첨부된 '수강신청책자_강의정보' PDF의 실제 시간표. 2027년 1학기는 2026년 1학기로 예상한 것(`sample: true`). 책자의 쪽마다 시간이 다른 분반 41개는 많이 나온 쪽을 골랐고 `data/hansung/timetable.json`의 `conflicts`에 적어 두었다 |
| `courses[].opened` | 2026학년도에 실제로 열린 학기. 예: `["2026-1"]`. `GET /api/courses?year=2026&semester=2`도 이 값을 쓴다 |
| `programs` 중 `source: "guide2026"` | '2026학년도 비교과 교육과정 가이드북'의 프로그램. 점수가 범위면 `points`는 가장 낮은 값이고 `pointsText`에 `"10~50"`처럼 원래 글이 있다. `area`는 영역, `type`은 종류 |
| `peerRoads` 12개, `peerSample` | 예시. 재학생이 올린 계획과 또래가 들은 과목 |
| `abilities`, `traits`, `chipAbilities`, `stageNames`, `screens`, `colors` | 새 화면에 들어 있던 값 그대로 |
| `ruleSets` 3개, `leaveRule`, `graduationCodes` | 신입, 일반편입, 학사편입의 졸업 기준과 휴학 규정. 한성대 홈페이지 |
| `jobs` 중 `source: "새 화면의 예시"`, `jobs[].steps`, `requiredCertificates` | 메인 화면 시안에 있던 직업 8개와 준비 순서. 확인이 필요하다 |
| `courses[].prereq` 중 `prereqDraft: true` | 화면을 만들며 정한 선수과목 순서. 학교 자료가 아니다 |
| `exampleFriends`, `exampleLinks`, `exampleRooms`, `boards` | 예시. 김지우의 친구와 꿀수다 대화. `alumni` 10명은 지어낸 선배 |
| `stories` | 취업 성공 수기와 도전이야기 주소. 글은 아직 없다. 취업 수기 사이트는 자동 수집을 막아 두었다 |
| `programs` 중 `sample: true`, `exampleStudents`, `seniorRoads`, `mentors`, `loungePosts` | 예시. 학생 과목과 학기만 실제 교육과정에 맞췄다 |
| `courses[].chips` | AI가 과목 이름을 보고 쓴 초안. 팀 검토가 필요하다 (`data/hansung/chips.txt`) |

### 과목에 새로 생긴 필드

- `tracks`: 이 과목을 전공으로 인정하는 트랙 전체. 앞의 둘이 `track`, `sharedTrack`과 같다. 104개 과목은 세 트랙 이상에 걸쳐 있다(예: 데이터베이스 → 웹공학·빅데이터·모바일·가상현실).
- `byTrack`: 트랙마다 구분이나 학년이 다를 때만 있다. `{트랙: {category, grade, terms, required}}`
- `desc`: 교과목 소개 (760개 과목)
- `host`: 창업트랙의 공동 운영 과목을 여는 다른 대학(경일대·호서대·동의대)
- `confirmed: false`: 표가 아니라 로드맵 그림에서 옮겨 적은 과목(부동산·인테리어·기계시스템디자인·AI로봇융합)과 코드가 없는 과목

트랙에는 `majorRequired: {need: 15, offered}`(그 트랙이 여는 전공필수 학점), `source`(교육과정 주소), 그림에서 옮긴 트랙은 `note`가 있다.
`required`는 전공기초가 하나뿐인 트랙의 전공기초와, 전공필수를 15학점 이하로 여는 트랙의 전공필수에만 붙였다. 전공필수를 더 많이 여는 트랙은 그중 15학점을 고르는 것이라 하나하나를 필수로 보지 않았다.

화면에서 고쳐야 할 곳은 `SCREEN_API.md` 맨 아래에 있다.

## 오류와 제한

- 오류는 늘 `{"detail": "...", "requestId": "..."}` 모양이다(422는 `detail`이 목록). `requestId`로 서버 기록을 찾는다.
- 429: 1분에 부를 수 있는 횟수를 넘었다. 학생마다 쓰기 240번, 전체 600번, 묻기 20번이고 IP마다 전체 6,000번, 새 학생 만들기 120번이다. 서버 프로세스마다 따로 세므로 실제로는 조금 더 받는다.
- 503: DB에 잠깐 연결하지 못했다. 몇 초 뒤 다시 부르면 된다. 화면은 저장을 5초, 10초, … 길게는 60초 간격으로 저절로 다시 한다.
- 413: 보낸 것이 1MB를 넘었다(관리자 엑셀은 6MB).
- `GET /api/live`는 서버가 떠 있는지, `GET /api/health`는 DB까지 되는지 알려 준다.
