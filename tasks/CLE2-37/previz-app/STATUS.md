# STATUS — 게임 개발용 previz 앱 만들기

## 현재 상태
🟡 시제품 구현·검증 진행 중

## 진행률
- 전체 Phase: 2/3 완료 (Phase 1 3D 뷰어, Phase 2 씬 편집·JSON 검증; Phase 3 실제 스마트폰 터치 미검증)
- 현재 Phase: 3 스마트폰 실기기 확인

## 완료된 작업
- [x] 2026-12-10: `previz/`에 도형 배치·편집, 표현 전환, JSON 저장·불러오기 코드 작성.
- [x] 2026-12-10: Three.js 0.170.0 의존 파일을 저장소에 고정하고 Termux 정적 서버에서 로드 확인.
- [x] 2026-12-10: `scripts/l2-check`로 2D 대체 화면의 페이지 오류 0건, 자동 스모크로 추가·좌표 변경·삭제·JSON 왕복·잘못된 JSON 거절 확인.
- [x] 2026-12-10: [main Chromium 스모크](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48444877563)에서 배포 페이지의 WebGL 3D·화이트박스/복셀·편집·JSON 왕복·모바일 크기 스크린샷 통과.
- [x] 2026-12-10: [후속 Chromium 스모크](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48445483536)에서 마우스 OrbitControls 조작 후 뷰 변화 확인.
- [x] 2026-12-11: Sculta 0.4.6으로 예시 GLB 소품을 생성하고 프리비즈에 연결. [PR Chromium 스모크와 390px 캡처](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48771140246)에서 3D 표시를 확인. 소품은 JSON 편집 도형과 별개다.
- [x] 2026-12-11: Sculta 0.4.6으로 37부품 게임 캐릭터 센티넬-01을 생성하고 `캐릭터 보기` 카메라 동작을 추가. [PR Chromium 스모크와 근접·전체 캡처](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48792374678)에서 3D 표시를 확인. 실기기 터치는 아직 별도 미검증.

## 진행 중인 작업

## 다음 작업
- [ ] 스마트폰 실기기에서 터치·배치·JSON 저장/불러오기 확인.
- [ ] 실기기 증거를 확보한 뒤 Phase 3 완료 판정.
