---
paths:
  - 'src/**/*.{ts,tsx}'
---

# TypeScript 규칙

- `strict` + `noUncheckedIndexedAccess` 전제. `any`, `as` 강제 변환, `!` 단언 대신 타입 좁히기와 zod 검사를 쓴다.
- 외부에서 들어오는 데이터(세이브, Remote Config, Firestore, JSON 표)는 반드시 zod 스키마로 `safeParse` 한 뒤 쓴다.
  타입은 `z.infer<typeof Schema>` 로 스키마에서 뽑는다(타입과 스키마를 따로 쓰지 않는다).
- 타입만 가져올 때는 `import type`. 기본 export 대신 이름 있는 export.
- 문자열 키(씬 키, 이벤트 이름, 에셋 키, 레지스트리 키, 저장 키)는 `src/shared/` 의 `as const` 객체로 모은다.
  코드에 같은 문자열을 두 번 쓰지 않는다.
- `enum` 대신 `as const` 객체 + 유니온 타입. `switch` 는 모든 경우를 처리한다(`switch-exhaustiveness-check`).
- Promise 는 반드시 `await` 하거나 `.catch` 로 처리한다(떠다니는 Promise 금지).
- 에러를 삼키지 않는다. 사용자에게 영향이 없더라도 Crashlytics 로 기록한다(`services/` 의 래퍼 사용).
- 전역 변경 가능한 상태 금지. 상태는 명시적으로 전달하거나 하나의 게임 상태 저장소에서만 바꾼다.
