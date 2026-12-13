# 취업 지원 현황(job-board-ts)

지원한 회사의 단계(관심 · 지원 · 면접 · 결과)와 마감을 한 화면에서 관리하는 보드입니다. HTML · CSS · TypeScript 로 작성했고 Vite 로 빌드합니다. 고객 문의 관리 화면(inquiry-desk-ts)과 같은 구조로, 소재와 화면만 바꿨습니다.

- 배포한 주소: https://seedevk8s.github.io/job-board-ts/
- 「AI 초안」 은 개발할 때 내 PC 의 서버(inquiry-server · 경로 /api/draft)를 거쳐 실제 AI 를 호출하고, 배포한 주소에서는 준비된 응답(public/data/assist-sample.json)으로 동작합니다. 회사 이름은 모두 예시입니다.

## 화면

![지원 보드 화면](images/screen.png)

## 기능

- 지원 추가(회사 · 포지션 · 직무 · 마감일의 검증) · 단계 이동(◀ ▶) · 삭제
- 마감까지 남은 날(D-n) · 마감 임박 표시 · 지원 의지(높음 · 보통 · 낮음)
- 숫자 카드(전체 · 진행 중 · 면접 · 마감 임박) · 직무별 막대
- 다크 모드(운영체제의 설정을 따르고, 단추로 바꾸면 저장)
- 새로 고침해도 남는 저장(localStorage) — 형식이 다른 글은 받지 않는다
- AI 초안 — 추천 직무와 지원 동기 초안(서버가 답의 형식을 확인한 뒤 화면으로)

## 실행 방법

```
npm install
npm run dev      # http://127.0.0.1:5500
```

AI 초안을 실제 AI 로 받으려면 다른 터미널에서 10일차의 서버 폴더(inquiry-server)로 이동해 서버를 실행한다 — 키는 그 폴더의 .env 에만 있다(이 저장소에 넣지 않는다).

```
npm start        # http://localhost:3000 — inquiry-server 폴더에서
```

| 명령 | 하는 일 |
| --- | --- |
| `npx tsc --noEmit` | 타입 검증 |
| `npm run lint` | 린트(Biome) |
| `npm run build` | 배포할 파일을 docs/ 에 만든다 |
| `npm run preview` | 빌드한 화면을 확인한다 |

## 고객 문의 관리와 같은 곳 · 바뀐 곳

| 파일 | 고객 문의 관리 | 취업 지원 현황 |
| --- | --- | --- |
| types.ts | Inquiry · STATUSES · TYPES | Job · STAGES · ROLES |
| data.ts | 기한 초과(isOverdue) | 마감 임박(isUrgent) · 단계 이동(stepStage) |
| validate.ts · storage.ts | isInquiry · 저장 이름 inquiry-desk.inquiries | isJob · 저장 이름 job-board.jobs(구조는 같다) |
| api.ts | 내 PC 의 서버 /api/assist | 내 PC 의 서버 /api/draft · 배포한 주소는 준비된 응답 |
| dom.ts | — | 그대로 |
| theme.ts | 없다 | 다크 모드(새 파일) |
| render.ts | 목록 · 집계 글 | 칸반 보드 · 숫자 카드 |

## 학습한 것

- (내 말로 세 줄 — 같은 구조로 소재를 바꿀 때 바뀐 파일 · 바뀌지 않은 파일 · 다음에 바꿔 볼 것)
