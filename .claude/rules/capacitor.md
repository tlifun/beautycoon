---
paths:
  - 'src/platform/**/*'
  - 'capacitor.config.ts'
  - 'android/**/*'
  - 'ios/**/*'
---

# Capacitor 9 규칙

- Capacitor 9 는 Node 24+, iOS 16+, Xcode 27+, AGP 9 대 이상이 필요하다. 업그레이드 시 공식
  업데이트 가이드와 `npx cap migrate` 를 먼저 쓴다. 플러그인이 아직 9 를 지원하지 않으면 8.x 로 내리는 것을 검토.
- 플러그인 호출은 `src/platform/` 래퍼에서만. `Capacitor.isNativePlatform()` 으로 분기하고 웹 대체 구현을 둔다.
- 웹 코드를 바꾼 뒤에는 `npm run build && npx cap sync` 로 네이티브 프로젝트에 반영한다.
- 네이티브 폴더(`android/`, `ios/`)는 꼭 필요할 때만 손댄다. 바꾼 이유를 커밋 메시지에 남긴다.
- 권한(ATT 등)은 기능을 쓰기 직전에 이유를 설명하고 요청한다. Info.plist 설명 문구 필수.
- 앱 상태(`App.addListener('appStateChange')`)로 백그라운드 전환 시 저장, 복귀 시 오프라인 보상을 계산한다.
- 하드웨어 뒤로가기(Android)를 처리한다. 상태바·스플래시·safe area 를 설정한다.
- 서명 키(keystore, p12, p8)는 저장소에 넣지 않는다. 빌드 번호·버전은 한 곳에서 관리한다.
