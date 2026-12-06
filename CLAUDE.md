# 화장품회사키우기 (beautycoon)

화장품 회사를 키우는 오리지널 모바일 방치형 + 경영 타이쿤 게임. iOS·Android 동시 출시가 목표.
사용자(harvey)는 코드를 직접 보지 않고 결과만 확인한다. 코드는 Claude 가 전부 작성한다.

## 소통

- 사용자에게는 한국어로, 쉬운 말로 결과를 설명한다. 코드 용어는 풀어서 쓴다.
- 코드 식별자·커밋 메시지·코드 주석은 영어, 사용자에게 보이는 문구는 i18n 키로만 넣는다.

## 기술 스택 (확정)

- TypeScript(strict) + Phaser 4 + Vite — 게임 화면
- Preact — 메뉴·상점·팝업 같은 HTML UI(게임 캔버스 위에 겹침)
- Capacitor 9 — iOS·Android 앱 포장 (Node 24 이상 필요)
- Firebase — Auth(익명), Firestore(세이브), Analytics, Remote Config, Crashlytics
- RevenueCat — 인앱결제 / @capacitor-community/admob — 보상형 광고
- break_eternity.js(큰 숫자), i18next(번역), zod(데이터 검사)
- 도구: ESLint(typescript-eslint strict-type-checked) + Prettier, 테스트는 Vitest

TypeScript 는 6.0.x 로 고정한다. typescript-eslint 8 이 TypeScript 7 을 아직 지원하지 않는다(peer `<6.1`).

## 명령어

- `npm run check` — 포맷 검사 + 린트 + 훅 테스트 (커밋 전 필수)
- `npm run lint` / `npm run lint:fix` / `npm run format` / `npm run typecheck`
- `npm run test:hooks` — Claude Code 훅 동작 테스트

## 작업 원칙 (항상)

1. **만들기 전에 찾는다.** 새 기능을 직접 만들기 전에 이미 있는 라이브러리·서비스·Phaser 기능을 먼저
   조사하고, 쓸 수 있으면 가져다 쓴다. 새 의존성은 유지보수 상태·라이선스·번들 크기를 확인한 뒤 추가한다.
2. **최신 문서를 확인한다.** Phaser 4, Capacitor 9, Firebase, RevenueCat, AdMob 은 버전마다 API 가
   바뀐다. 기억에 의존하지 말고 공식 문서·변경 로그를 확인한 뒤 코드를 쓴다.
3. **작게 나눈다.** 한 파일 = 한 책임. 줄 수 한도는 아래 표와 훅이 강제한다.
4. **검증하고 끝낸다.** 수정 후 `npm run check`(및 있으면 `npm run typecheck`, 테스트)를 통과시킨다.
   린트 규칙을 끄거나 `// eslint-disable`, `@ts-ignore`, `any` 로 덮지 않는다.
5. **비밀값은 코드에 넣지 않는다.** API 키·서명 파일은 `.env`(커밋 금지)에 두고 `.env.example` 에
   키 이름만 적는다.

## 파일 줄 수 한도 (훅이 강제)

설정: `.claude/line-limits.json` (기본값은 가정이며, 사용자 승인 후에만 바꾼다)

| 대상                     | 한도  | 경고(80%) |
| ------------------------ | ----- | --------- |
| 코드 `.ts/.tsx/.js/.mjs` | 300줄 | 240줄     |
| 테스트 `*.test.*`        | 400줄 | 320줄     |
| `.css/.html`             | 300줄 | 240줄     |
| `CLAUDE.md`              | 200줄 | 160줄     |
| `.claude/rules/*.md`     | 150줄 | 120줄     |
| 한 줄 길이(코드)         | 160자 | -         |

- 80% 를 넘으면 경고가 온다 → 기능을 더 넣기 전에 분리 계획부터 세운다.
- 한도를 넘는 저장은 차단된다 → 같은 내용을 재시도하지 말고 파일을 나눠 다시 작업한다.
- 줄 합치기·주석 삭제 같은 우회 금지. 함수는 60줄 이하를 목표로 한다(ESLint 경고).

## 폴더 구조 (목표)

```
src/
  core/       순수 게임 로직(경제·방치·이벤트·지표). Phaser/DOM/Capacitor 를 import 하지 않는다.
  data/       밸런싱 표(JSON) + zod 스키마
  game/       Phaser: main.ts(설정), scenes/, objects/, systems/
  ui/         Preact 컴포넌트, 화면별 폴더
  services/   firebase/, ads/, iap/, save/, analytics/ — 외부 SDK 는 여기서만 감싼다
  platform/   Capacitor 플러그인 래퍼(웹 대체 구현 포함)
  i18n/       i18next 설정, locales/ko.json, en.json
  shared/     EventBus, 타입, 상수(키 이름)
```

의존 방향: `ui`, `game` → `core`, `services` → `platform`. `core` 는 아무것도 의존하지 않는다.

## 세부 규칙

작업하는 파일 경로에 따라 `.claude/rules/` 의 규칙이 자동으로 불려온다:
typescript, phaser, preact-ui, core-logic(방치·경제·세이브), firebase, monetization(광고·결제),
capacitor, i18n, testing.

## 커밋·PR

- 작은 단위로 커밋. 메시지는 영어 명령형(`Add offline earnings calculator`).
- PR 설명은 사용자가 읽을 수 있게 한국어로 "무엇이 바뀌었고 어떻게 확인했는지"를 쓴다.
