# apps/web

상상나비게이션 화면입니다. 저장소 맨 위에서 실행합니다.

```bash
npm install
npm run dev        # 개발 서버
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
| `src/store/` | zustand 저장소와 브라우저 저장 |
| `src/mock/` | 예시 자료. `packages/data`가 생기면 바꿔 끼울 자리 |
| `src/lib/` | 로드맵과 졸업 계산(`roadmap`, `terms`), 성적표 읽기(`transcript`, `ocr`). 계산은 `packages/engine`이 생기면 바꿔 끼울 자리 |
| `src/styles/` | 기존 CSS와 Tailwind 설정(`index.css`) |
| `public/vendor/` | 필요할 때만 불러오는 PDF.js, Tesseract.js |

지도 도형, 나비, 로고, 색은 `packages/ui`에 있습니다.

## 새로 만들 때

- 상태는 `useAppStore((s) => s.goal)`처럼 필요한 값만 읽습니다.
- 스타일은 Tailwind에 `tw:`를 붙여 씁니다. 예: `tw:flex tw:text-sub`. 기존 CSS와 이름이 겹치지 않게 하려는 것입니다.
- `src/setup.ts`의 순서는 바꾸지 않습니다.

## 남은 일

- `AppCore`와 `View`가 크고 타입이 대부분 `any`입니다. 화면을 고칠 때마다 조금씩 나눕니다.
- 학생, 선배, 교수님, 평점, 과목이 열리는 학기는 예시입니다.
- 상상부기는 한성대학교 캐릭터입니다. 사용 조건은 학교에 확인해야 합니다.
