---
paths:
  - 'src/ui/**/*.{ts,tsx,css}'
---

# Preact UI 규칙

- 함수형 컴포넌트 + hooks 만 쓴다. 상태 공유는 `@preact/signals` 를 우선 검토한다(전역 store 라이브러리 추가 전).
- 컴포넌트 파일 하나에 컴포넌트 하나. 화면(screen) 폴더 안에 하위 컴포넌트를 둔다.
- 게임 규칙을 UI 안에서 계산하지 않는다. `core` 함수 결과를 표시만 한다.
- Phaser 와는 `shared/EventBus` 로만 소통한다. 구독은 `useEffect` 정리 함수에서 반드시 해제한다.
- 화면에 보이는 모든 문구는 i18next 키(`t('shop.buy')`)로. 하드코딩 금지.
- 숫자 표시는 공용 포맷터(한국어 단위: 만·억·조…)를 쓴다. break_eternity 값을 직접 문자열로 만들지 않는다.
- 터치 대상은 최소 44×44pt. `env(safe-area-inset-*)` 로 노치를 피한다. 호버에 의존하는 UI 금지.
- 스타일은 CSS 파일(또는 CSS Modules)로. 색·간격은 CSS 변수로 한 곳에서 관리한다.
- 접근성: 버튼은 `<button>`, 이미지 버튼에는 `aria-label`.
