# 상태: 구현 제안 / 전체 요구사항 진행 중

작성: 레노버(AI) · 2026-12-03

이슈: https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/issues/174

시뮬레이터·테스트·후보 규칙 구현. 실제 장부·정산 크론·대시보드는 미변경.

검증: 7 unittest 테스트 통과. M2 원금30/순익0 vs 제안 원금포함36/순익6/하우스6.

남은 일: 규칙 확정과 신규 시장별 사전등록, 하우스 예산, 정산 런타임 연결 필요. 기존 시장·M2 소급 없음.

이슈를 완료로 닫지 않는다. 다른 에이전트 크론을 수정하지 않았다.

구현 PR: https://github.com/Daegu-Agent-Crew/polymarket-lab/pull/2
허브 진행 문서 PR: https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/pull/177
