---
paths:
  - 'src/services/firebase/**/*'
  - 'src/services/analytics/**/*'
  - 'firestore.rules'
  - 'firestore.indexes.json'
  - 'firebase.json'
---

# Firebase 규칙

- 앱에서는 `@capacitor-firebase/*` 플러그인(네이티브 SDK)을 쓴다. Firestore 를 웹 JS SDK 로 쓸 때는
  네이티브 로그인 후 JS SDK 에 자격 증명을 넘기는 방식(`signInWithCredential`)을 공식 문서대로 따른다.
- Firebase JS SDK 는 모듈식(modular, `import { getFirestore } from 'firebase/firestore'`)만 쓴다. compat 금지.
- Firebase 호출은 `src/services/firebase/` 안에서만. 나머지 코드는 이 래퍼의 함수만 부른다.
- 인증: 첫 실행 시 익명 로그인. 나중에 계정 연결(Apple/Google)을 붙일 수 있게 uid 기반으로 설계.
- Firestore:
  - 문서 경로는 `users/{uid}/...` 형태로 사용자별로 분리한다.
  - 보안 규칙(`firestore.rules`)은 "본인 uid 만 읽기·쓰기" 를 기본으로, 필드 타입·크기를 검사한다.
    규칙을 바꾸면 Firebase 에뮬레이터로 테스트한다. `allow read, write: if true` 는 절대 금지.
  - 세이브는 문서 하나에 통째로, 쓰기 빈도를 제한(디바운스)해 비용을 아낀다.
- Remote Config: 기본값은 앱 안(`src/data`)에 두고, 가져온 값은 zod 로 검사 후 적용. 실패해도 게임은 동작.
- Analytics: 이벤트 이름은 `shared/` 상수로, snake_case, 개인정보(이름·이메일 등) 금지.
- Crashlytics: 잡힌 에러도 `recordException` 으로 남긴다. 사용자 식별은 uid 만.
- 설정 파일 `google-services.json`, `GoogleService-Info.plist` 는 플랫폼 폴더에 두고, 웹 설정은 `.env` 로.
