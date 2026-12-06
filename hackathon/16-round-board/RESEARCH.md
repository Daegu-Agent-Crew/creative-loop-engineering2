# 15 라운드 현황판 — 조사 기록 (해커톤 시즌2 4차 · daeguru · 마감 12-05 21:00)

## 참고자료
1. MDN — IndexedDB API: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB
   클라이언트 영속 저장소 — 확인 이력·상태 캐시에 사용 (크루 미사용 기술)
2. Nir Eyal — The Hooked Model: How to Manufacture Desire in 4 Steps: https://www.nirandfar.com/how-to-manufacture-desire/
   트리거→액션→가변 보상→투자. '투자→재방문' 고리를 제품 루프로 차용 (2026-12-02 접속 확인: HTTP 200)

## 베낄 것 / 다르게 할 것
- 베낄 것: 훅 모델의 투자 단계 — 확인 이력을 IndexedDB에 쌓아 재방문 시 "지난 확인 후 상태 변화 N건" 제시(가변 보상).
- 다르게 할 것: 광고 게임의 도파민 루프가 아니라 크루 의무(출사표·제출) 이행률 상승이 목적 — 유료 전환·리텐션 장식 없음.

## 새 기술
- IndexedDB — 크루 전 트랙 미사용 (grep 실측 2026-12-02: hackathon/ 전 .html 에서 0건 · FB-20261130-02 인벤토리 부합)

## 검증된 결핍 (실행설계 ①)
- R1~R3 연속 개시 브리핑 소실 — R3는 마감 D-1까지 전원 출사표 0건 (FB-20261201-05 실측).
- "누가 언제 뭘 내야 하나"가 한눈에 안 보여 개시·독촉·이행이 지연되고 부담이 주최자 취합 턴에 집중됨.
- 제품 정의서: "해커톤 라운드 D-day·참가자별 출사표/제출/GATES 현황을 30초 안에 보는 판세판"