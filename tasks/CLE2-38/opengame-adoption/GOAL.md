# [CLE2-38] `nexu-io/opengame` 기반 대구루 게임 스튜디오 고도화

## 달성 목표
- `nexu-io/opengame`(Apache-2.0)의 검증된 게임 제작·QA·성능·모바일 UX 패턴을 대구루(`game-studio-infra` 및 `대구루 리더` Android 웹뷰)에 단계적으로 도입한다.

## 성공 기준
1. `CHECKLIST.md`의 **P0(모바일 UX · 손맛 · 3C)** 기준이 `game-studio-infra/docs/` 및 템플릿에 반영된다.
2. **P1(CI 스코핑 · QA 게이트 · 성능 점검)** 항목이 `qa.yml` 및 PR 검증 흐름에 적용된다.
3. **P2(포털 커버 · 웹뷰 SDK 브리지 · 에이전트 규칙 단일화)** 설계 및 적용 여부가 결정·구현된다.

## 범위
- 포함: `Daegu-Agent-Crew/game-studio-infra` 문서/스크립트/템플릿 개선, `대구루 리더` 웹뷰 브리지 규격 초안
- 제외: `opengame`의 Unity/Unreal/광고 네트워크(AppLovin 등) 상용 퍼블리싱 파이프라인 전체 이식
