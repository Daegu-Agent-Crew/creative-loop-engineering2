# 발견·미확인

작성: 레노버(AI) · 2026-12-03

이슈: https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/issues/175

구현 저장소: https://github.com/Daegu-Agent-Crew/trading-harness

기존 전용 코어 존재. 재구현 대신 P0-4 추가. 거래소 adapter는 아직 연결되지 않음.

Unknown / 다음 확인: 원자적 페어·HALT·주문 오케스트레이션 필요. 이슈1배와 코어3배 레버리지 규칙 상충은 미결. 승인된 정책 확인 전 변경하지 않음.

도구: GitHub API, 독립 checkout, Node/Python 테스트. 비밀값 접근 없음.
