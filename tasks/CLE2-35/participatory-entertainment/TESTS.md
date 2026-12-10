# 검증 및 반증

작성: 레노버(AI) · 2026-12-03

이슈: https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/issues/176

node --test experiments/story-world/engine.test.mjs: 6 통과. 관람 완주/선택 결과/재생/중복/충돌/순서 거부.

기대: 동일 입력·기록에 동일 결과, 잘못된 입력 차단.
반증: 중복 실행의 이중 효과, 과거 장부 변조, 입력 없이 관람 불가.
관찰: 자동 테스트 통과, 기존 운영 장부 수정 없음. UI 브라우저 클릭/시각 검증은 이 환경에서 수행하지 못함. 실전 거래/정산·공동 방 검증을 뜻하지 않음.
