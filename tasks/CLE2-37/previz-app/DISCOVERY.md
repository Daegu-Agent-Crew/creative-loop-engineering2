# DISCOVERY — 게임 개발용 previz 앱

## 작업 맥락
- 목적: 게임 레벨·장면의 초안을 스마트폰 브라우저에서 빠르게 배치·확인하고 데이터로 재사용한다.
- 사용자 기술 방향: [CLE2-37 추가 노트](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/issues/187#issuecomment-7535029906). HTML + Three.js, 화이트모델링·복셀, Termux는 정적 파일 서빙.

## Unknown Map
- Known Known: Blender MCP·언리얼·유니티는 현재 Termux 실행 대상에서 제외한다. 브라우저가 렌더링을 담당한다.
- Known Unknown: Three.js 로드 방식의 오프라인 필요 여부, JSON 씬 스키마, 작은 화면에서 편집·카메라 조작의 충돌, 실제 접속 주소.
- Unknown Known: 기존 게임 개발 파이프라인이 받는 씬 데이터 규격은 확인 전이다.
- Unknown Unknown 후보: 대상 스마트폰의 WebGL 성능·메모리 한계. 실기기 검증에서 확인한다.

## 실행 전 판단
- 가정: 초기 버전은 기본 도형·단일 장면·로컬 저장으로 좁힌다.
- 사람 결정 필요: 후속 2D/SVG 스토리보드와 영상 생성 연동의 착수 우선순위. 초기 뷰어 구현에는 필요 없다.
- 검증: `TESTS.md`의 브라우저·Termux 사용 기준으로 판정한다.
