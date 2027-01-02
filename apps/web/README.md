# apps/web

상상나비게이션 화면입니다. 저장소 맨 위에서 실행합니다.

```bash
npm install
npm run dev        # 개발 서버. 자료는 https://yj-dev.duckdns.org 에서 받는다
npm test           # 테스트
npm run typecheck  # 타입 확인
npm run build      # 배포용 빌드 (dist/)
```

## 폴더

| 위치 | 내용 |
|---|---|
| `src/router.tsx`, `src/app/pages.ts` | 주소와 화면 이름 |
| `src/app/` | 앱의 상태와 동작(`AppCore`), 전체 화면 틀(`View`) |
| `src/features/` | 화면별 코드: 지도, 학기 계획, 졸업, 트랙 게시판, 비교, 함께, 나비, 마이, 시작, 로그인, 휴대폰 |
| `src/store/` | zustand 저장소와 저장하는 값의 목록 |
| `src/server/` | 서버와 잇는 곳. 화면은 여기서 `NAVI`만 불러 쓴다 |
| `src/mock/` | 값의 모양. 앱이 켜질 때 `NAVI.fill`이 서버의 실제 자료로 바꿔 채운다 |
| `src/lib/` | 로드맵과 졸업 계산(`roadmap`, `terms`), 성적표 읽기(`transcript`, `ocr`). 계산은 `packages/engine`이 생기면 바꿔 끼울 자리 |
| `src/styles/` | 기존 CSS와 Tailwind 설정(`index.css`) |
| `public/vendor/` | 필요할 때만 불러오는 PDF.js, Tesseract.js |

지도 도형, 나비, 로고, 색은 `packages/ui`에 있습니다.

## 서버

앱이 켜지기 전에 `/api/screen`(과목, 직업, 공지)과 `/api/me`(내 기록)를 받고, 바뀐 것은 잠시 뒤 `PUT /api/me`로 저장합니다.

| 파일 | 하는 일 |
|---|---|
| `server/boot.ts` | 서버와 주고받기, 처음 받는 자료 |
| `server/index.ts` | 예시 값을 서버 자료로 바꾸기, 트랙마다 다른 이수구분, 추천 순위 |
| `server/save.ts` | 학생 기록 불러오기와 저장 |
| `server/time.ts` | 실제 분반으로 짜는 시간표 |
| `server/talk.ts` | 꿀수다, 친구, 멘토링 |
| `server/ai.ts` | AI가 거드는 두 곳. 꺼져 있으면 원래 규칙대로 보인다 |

- 내 컴퓨터의 서버로 개발하려면 `API=http://127.0.0.1:8100 npm run dev`로 켭니다.
- 테스트는 서버 없이 `src/test/server.ts`의 가짜 서버로 돕니다.

## 새로 만들 때

- 상태는 `useAppStore((s) => s.goal)`처럼 필요한 값만 읽습니다.
- 스타일은 Tailwind에 `tw:`를 붙여 씁니다. 예: `tw:flex tw:text-sub`. 기존 CSS와 이름이 겹치지 않게 하려는 것입니다.
- `src/setup.ts`의 순서는 바꾸지 않습니다.

## 남은 일

- `AppCore`와 `View`가 크고 타입이 대부분 `any`입니다. 화면을 고칠 때마다 조금씩 나눕니다.
- 학생과 선배는 지어낸 예시입니다. 과목, 분반, 교수님은 한성대 자료입니다(2026년 12월 확인).
- 상상부기는 한성대학교 캐릭터입니다. 사용 조건은 학교에 확인해야 합니다.
