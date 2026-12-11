# TESTS — 게임 개발용 previz 앱 만들기

## 체크 목록
- [x] 뷰어 페이지가 실브라우저에서 오류 없이 로드된다 (배포 페이지 Chromium WebGL 스모크 통과, Moli 2D 대체 화면 L2 errors 0).
- [x] 화이트모델링↔복셀 **3D 렌더링** 전환이 동작한다 (Chromium WebGL 스모크).
- [x] JSON 씬 저장 후 재로드 시 동일한 물체 데이터가 재현된다 (자동 스모크: 4개 물체, 변경 좌표 X=4, 재불러오기 4개; 잘못된 JSON 거절)
- [x] 브라우저에서 기본 도형을 배치·이동하고 카메라를 조작할 수 있다 (추가·좌표 변경·삭제와 마우스 궤도 뷰 변화 [Chromium CI](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48445483536) 통과). 실제 스마트폰 터치는 별도 항목이다.
- [ ] 스마트폰 브라우저(Termux 정적 서버 URL)에서 터치로 카메라 조작 가능
- [x] Sculta GLB 예시 소품이 실제 Chromium WebGL 장면에 표시된다 ([CI run 48771140246](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48771140246): GLB 로드·캡처 확인, 콘솔 오류 0).
- [x] 센티넬-01 캐릭터 GLB가 WebGL 장면에 로드되고 근접 보기 후에도 도형 편집·JSON 왕복이 동작한다 ([CI run 48792374678](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48792374678): 390px 캡처 2장 육안 확인, 콘솔 오류 0).

## 현재 검증 상태
- **L2 부분 검증**: 2026-12-10 [main Chromium 스모크](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48445483536) 통과 — 배포 페이지 WebGL 3D, 표현 전환, 도형 CRUD, 마우스 카메라 조작, JSON 왕복·입력 거절, 390px 스크린샷. Termux Moli 2D 대체 화면 `l2-check` 오류 0건. 실제 스마트폰 터치는 미검증.
