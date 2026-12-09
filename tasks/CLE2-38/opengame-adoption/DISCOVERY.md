# Discovery — `nexu-io/opengame` 분석

## 배경 및 맥락
- `game-studio-infra`에서 `circuit-knockout` 등 2D/3D 웹 게임을 제작하고 Android `대구루 리더` 앱에서 실테스트 중.
- 최근 피드백(`game-studio-infra#25`)에서 모바일 터치 조작, 반응형 UI, 타격/전투 이펙트 부족 이슈가 발생함.
- `nexu-io/opengame` 조사 결과, AI 에이전트용 게임 제작 레퍼런스(`skills/openmotion-game/references/`), 성능 측정(`web-perf-review`), CI 스코핑(`ci-scope.mjs`), 경량 SDK(`packages/opengame-sdk`)가 Apache-2.0 라이선스로 공개되어 있음.

## 주요 레퍼런스
- https://github.com/nexu-io/opengame/tree/main/skills/openmotion-game/references
- https://github.com/nexu-io/opengame/blob/main/.agents/skills/web-perf-review/SKILL.md
- https://github.com/nexu-io/opengame/blob/main/.github/scripts/ci-scope.mjs
- https://github.com/nexu-io/opengame/blob/main/packages/opengame-sdk/README.md

## 미결/확인 필요 사항 (Unknowns)
- `대구루 리더` Android WebView(`yuja-daeguru-app`) 측 JSInterface/postMessage 규격 확정 필요 (P2-2).
