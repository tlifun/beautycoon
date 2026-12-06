---
paths:
  - 'src/services/ads/**/*'
  - 'src/services/iap/**/*'
  - 'src/ui/shop/**/*'
---

# 광고·인앱결제 규칙

## 공통

- 광고·결제 SDK 는 `src/services/ads/`, `src/services/iap/` 래퍼 안에서만 호출한다.
- 웹(브라우저)·테스트 환경용 가짜 구현(mock)을 함께 만들어 SDK 없이도 게임이 돌아가게 한다.
- 개발 중에는 항상 테스트 광고 ID·샌드박스 결제를 쓴다. 실제 ID 는 `.env`/빌드 설정으로만 주입.

## AdMob (@capacitor-community/admob)

- 순서: 화면 준비 후 `requestConsentInfo()` → 필요하면 `showConsentForm()` → `canRequestAds` 가 true 일 때만
  `initialize()`. iOS 는 UMP 동의 다음에 ATT(`requestTrackingAuthorization`)를 묻는다.
- 설정 화면에 개인정보 옵션(`showPrivacyOptionsForm`) 진입점을 둔다.
- 보상형 광고만 쓴다(강제 전면 광고 없음). 보상은 광고 완료 이벤트(rewarded)를 받은 뒤에만 지급.
- 가치가 큰 보상은 SSV(`ssv: { userId: uid }`) 로 서버 검증을 붙인다.
- 광고 로드 실패·없음은 정상 상황으로 처리(버튼 비활성 + 재시도), 게임 진행을 막지 않는다.

## RevenueCat (인앱결제)

- 상품·혜택은 RevenueCat 대시보드의 Offerings/Entitlements 로 관리하고, 코드는 그 식별자 상수만 쓴다.
- 앱 사용자 ID 는 Firebase uid 로 `logIn` 해 기기 변경 시 복원되게 한다. "구매 복원" 버튼 필수.
- 소모성 재화 지급은 구매 성공 콜백 1회당 정확히 1회. 중복 지급 방지를 위해 거래 ID 를 기록한다.
- 가능하면 지급은 서버(RevenueCat 웹훅 → Firebase)에서 확정한다. 클라이언트에 비밀 API 키를 넣지 않는다.
- 가격은 하드코딩하지 않고 스토어에서 받은 현지화 가격 문자열을 표시한다.

## 스토어 정책

- 확률형 상품이 생기면 확률을 표시한다. 미성년자 결제·환불 안내 문구를 준비한다.
