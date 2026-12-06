---
paths:
  - 'src/game/**/*.{ts,tsx}'
---

# Phaser 4 규칙

Phaser 4 는 Phaser 3 과 렌더러가 다르다. 인터넷 예제 대부분은 Phaser 3 이므로 API 를 쓰기 전에
공식 Phaser 4 문서·마이그레이션 가이드로 확인한다.

## 쓰면 안 되는 Phaser 3 API → Phaser 4 대체

- `Geom.Point` → `Phaser.Math.Vector2` / `Phaser.Math.PI2` → `Phaser.Math.TAU`
- `Phaser.Structs.Set` → 기본 `Set`
- `setPipeline`, `setPostPipeline`, `preFX`, `postFX` → `enableFilters()` 후 `filters.internal` / `filters.external`
- `BitmapMask`, `createBitmapMask` → `filters.internal.addMask()`
- `setTintFill` → `setTint(color).setTintMode(Phaser.TintModes.FILL)`
- `textures.generate` → Graphics + `generateTexture()`
- DynamicTexture/RenderTexture 에 그린 뒤에는 `render()` 를 호출해야 실제로 그려진다.
- `roundPixels` 기본값이 `false` 로 바뀌었다. 픽셀 아트면 게임 설정에 명시한다.

## 구조

- 씬 하나 = 화면 하나: `Boot` → `Preloader` → `Office`(메인) 등. 씬 키는 `src/shared/` 상수로.
- 씬은 조립만 한다. 게임 규칙(돈 계산, 생산, 이벤트 판정)은 `src/core/` 의 순수 함수를 호출한다.
- 반복되는 오브젝트(직원, 책상, 설비)는 `objects/` 의 클래스로, 씬 사이 공통 동작은 `systems/` 로 뺀다.
  깊은 상속 대신 조합(composition).
- 메뉴·버튼·팝업 같은 UI 는 Phaser 로 그리지 않고 Preact(HTML)로 만든다. 연결은 `shared/EventBus` 로만.
- 씬이 끝날 때(`shutdown`) EventBus 리스너, 타이머, 트윈을 반드시 해제한다.
- 에셋은 텍스처 아틀라스로 묶어 `Preloader` 에서 한 번에 불러온다. 에셋 키는 상수로.

## 성능(모바일)

- `update()` 에서 객체를 새로 만들지 않는다(가비지 컬렉션 끊김). 많이 생기는 오브젝트는 Group 풀을 쓴다.
- 방치 계산은 프레임마다가 아니라 고정 간격 틱(예: 1초)으로 `core` 에 위임한다.
- 화면 크기는 `Scale.FIT` 계열 + 세로 모드 기준. 노치 영역(safe area)을 고려한다.
- 렌더러는 WebGL 기준. `Phaser.AUTO` 를 쓰면 Canvas 대체 경로도 확인한다.
