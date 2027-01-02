# STATUS — ROM 기반 AI 에셋 웹서비스

## 현재 상태
🔄 개발 중 — 초기 실행·UI·로컬 설정 팩 구현. 전체 MVP 미완료.
- 전체 개발 Phase: 0/3 완료. Phase 1의 ROM/상태 브릿지와 Phase 2 일부 UI/설정 팩은 구현됐지만 Phase 1의 실제 AI 생성 통합이 남았다.

## 구현 현황 — 2027-01-02 최신 main 확인
- 구현 정본: https://github.com/Daegu-Agent-Crew/rom-asset-studio
- 기준: [main 28f8ec3](https://github.com/Daegu-Agent-Crew/rom-asset-studio/commit/28f8ec36b41d38f9f2f4630f19e63f6e7613d9f7), [디자인·에셋 작업대 PR #1](https://github.com/Daegu-Agent-Crew/rom-asset-studio/pull/1) 머지 완료. PR 본문에 남은 “머지하지 않음” 문구보다 GitHub merged 상태를 기준으로 삼았다.
- **반영됨:** ROM 로컬 실행·검증, 데모 해시 전용 상태 브릿지, 퍼플 클램셸 UI, 분할/2D/3D 보기 및 2D 색조 전환, 터치 D-pad 슬라이드·대각선 입력과 버튼 조작, 코드로 구성한 낮빛 마을·배달 캐릭터.
- **작업대:** 스킨 4종·무드 4종·카메라 3종, 캐릭터 이름/색상 변경, `rom-asset-pack.v1` JSON 내보내기/가져오기. 팩에는 스킨 이름·색상/무드/색조/카메라 설정만 포함되며 ROM·GLB·생성 이미지·키를 포함하지 않는다.
- **검증:** [최신 main CI](https://github.com/Daegu-Agent-Crew/rom-asset-studio/actions/runs/53232959524)에서 Node 테스트 5/5 및 L2 PASS 확인. 데스크톱/모바일 뷰포트, 방향 조작·보기 전환·프리셋·팩 입출력, 테스트 시 외부 요청 0/localStorage 0. 이는 실제 Y700/Safari 실기기 또는 네이티브 멀티터치 전체 검증을 의미하지 않는다.
- **미완료:** BYOK 실제 AI 생성·모델/비용 확인, 생성 이미지/GLB 팩·리깅, 2D 스프라이트 교체, ROM/세이브 영구 저장, 게임패드, PWA/공개 웹 배포, 범용 게임 어댑터 및 실기기 검증.
- **다음:** 사용자 키 기반 생성 1건→미리보기→선택 적용→생성물 포함 팩 왕복. 기존 로컬 설정 팩과 별도 검증한다.
- 기존 기능·비기능 요구사항은 유지한다. UI/설정 팩 구현을 MVP 전체 완료로 판정하지 않는다.

## 변경 이력
- 2027-01-02: 요구사항과 첨부 원문 등록.
- 2027-01-02: 공개 구현 저장소 개설 및 ROM/WASM 실행 스파이크.
- 2027-01-02: 최신 main/PR/코드/CI 대조 후 UI·터치·로컬 설정 팩 진행 현황 갱신.
