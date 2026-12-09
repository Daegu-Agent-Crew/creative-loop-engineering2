# DECISIONS — 게임 개발용 previz 앱

## 결정 로그
### 2026-12-09
- 결정: 초기 구현은 단일 HTML + Three.js 기반으로 화이트모델링·복셀 스타일과 JSON 저장·불러오기에 집중한다.
- 근거: [CLE2-37의 사용자 기술 방향](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/issues/187#issuecomment-7535029906).
- 제외: Termux에서 실행할 수 없는 Blender MCP·언리얼·유니티. 2D/SVG 스토리보드, Playwright 프레임 캡처, 영상 생성 AI 연동은 후속 후보이다.

### 2026-12-10
- 결정: 텔레그램 챗 지시와 Pages 배포를 초기 완료 조건에서 제외한다. 기본 도형의 직접 배치·편집 및 Termux 정적 서버에서의 스마트폰 사용을 우선 검증한다.
- 이유: 이슈의 핵심 요구사항은 편집·저장·브라우저 사용이며, 챗 채널·공개 배포는 사용자 추가 노트에서 필수 조건으로 지정되지 않았다.

## 열린 쟁점
- [ ] JSON 씬 스키마와 Three.js 로드 방식은 프로토타입에서 정한다.
