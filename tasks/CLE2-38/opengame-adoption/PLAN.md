# Plan — 단계별 도입 계획

1. **Phase 1 (P0 — 모바일 UX & 손맛 기준선)**
   - `game-studio-infra/docs/`에 손맛(`game-feel-craft`)·모바일 터치 UX 체크리스트 추가
   - `apps/template-game`에 기본 피드백/모바일 뷰포트 패턴 반영
2. **Phase 2 (P1 — QA & 성능 자동화)**
   - `ci-scope.mjs` 기반 변경 앱별 CI 실행 최적화
   - `web-perf-review` 스타일 번들/rAF 성능 점검 스크립트 도입
3. **Phase 3 (P2 — 포털 & 웹뷰 SDK)**
   - `build-pages-index.mjs` 커버 썸네일 지원
   - `대구루 리더` 웹뷰 라이프사이클 브리지(`firstFrameReady` 등) 초안 작성
