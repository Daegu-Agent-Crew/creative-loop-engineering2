# 2026-12-28 원문 완독 기록

## 선택과 원문

- 선택 논문: *Loss-Versus-Rebalancing for Proprietary AMMs: A Local-Time Comparison with Constant-Function Market Makers*
- 식별자: arXiv:2612.39489v1
- 저자: Santiago Di Paolo, Agustín Muñoz González, Juan Pablo Pinasco
- 최초 공개: 2026-12-23
- 선택 이유: q-fin.TR 최신순에서 2026-12-24 논문 2612.40535는 장부에 이미 있었고, 그다음 미처리 후보 중 PropAMM의 체결·시장조성 손실을 직접 다룬 최신 논문이다. 2612.40434는 시장 효율 일반 이론이라 직접 관련성이 더 낮다.
- 원문: https://arxiv.org/abs/2612.39489
- PDF: `source/paper.pdf`, 23쪽, 530,729 bytes, SHA-256 `96766d819348e90abcf3b99ae369c18f05f6e683e9629c7825b3c6aa2f48a35b`. `pdfinfo` 확인 뒤 `pdftotext -layout`으로 1~23쪽 전체 1,316줄을 순서대로 읽었다.
- 완독 범위: 초록·§1~7·Statements and Declarations·Appendix A~B·References. 부록의 Gaussian call, 균등 도착, CFMM fee split 유도까지 확인했다.

## 먼저 고정한 연구 메모

- 연구 질문: 고정 곡선을 쓰는 CFMM과 매번 호가를 새 가격 중심으로 옮기는 PropAMM의 LVR은 어떻게 다르며, 블록 속도와 주문 순서는 손실을 어떻게 바꾸는가?
- 방법: 가격을 Brownian motion으로 놓고, 유동성 깊이를 측도로 표현해 LVR을 가격의 local time 적분으로 통일한다. PropAMM의 두 호가는 두 개의 원자로 나타내고, 한 창 동안의 기대 손실을 Bachelier strangle로 계산한다. 빌더 주문 순서의 무손실 충분조건도 optional sampling으로 증명한다.
- 데이터/시뮬레이션: 실거래 성과 백테스트가 아니다. ETH 연 변동성 62.95%, SOL 72.07%와 0.05·0.213·0.4·2·12초의 예시 지연을 넣은 이론 계산표다(Table 1~4).
- 비교 기준선: constant-product CFMM의 총 LVR `σ²/8`(가치·시간 단위), 수수료가 있을 때 arbitrage/fee 분할, PropAMM의 한 정보 있는 주문당 `AS(L,h)`.
- 핵심 수치와 위치: Table 1에서 ETH, h=0.5bp의 기대 손실은 L=0.05초 0.004bp, 0.213초 0.092bp, 0.4초 0.201bp, 12초 2.624bp. 같은 행의 체결확률은 4.6%, 33.4%, 48.1%, 89.8%. §5.2에서 SOL h=0.6bp는 0.4초 0.217bp, 0.213초 0.096bp, 0.05초 0.004bp.
- 저자가 주장한 범위: 정확한 공정가치, 연속 Brownian 가격, 일정 변동성, 위험중립, 한 창 끝에 정보 있는 주문 1회, 비용 없음 등의 가정 아래 기대값을 유도한다. Proposition 4의 B1·B2와 모든 참가자 정보까지 포함한 martingale 가정이 함께 맞으면 gross LVR=0인 충분조건이다.
- 저자가 증명하지 못한 범위: 실현 손익의 무손실, 실제 빌더의 행동, maker/taker 동일 지연, 외부 주문흐름 정보 부재, 점프·확률변동성, 공정가치 추정오차, 재고·헤지·가스비를 합친 수익성은 증명하지 않는다. Appendix B의 overshoot renewal law와 far-edge 확률 차수도 증명하지 않은 1차 근사다.
- 이해상충: 저자들은 PropAMM을 개발하는 Pol Labs 소속이며 Titan Builder와 협업한다고 공개했다.

## 결과와 해석 분리

### 논문 결과

1. Proposition 1: 곡선과 원자형 호가의 LVR을 `1/2 × local time × depth`로 함께 쓸 수 있다.
2. Proposition 2: PropAMM의 한 정보창 기대 손실은 `2σ√L ψ(h/(σ√L))`; 지연 L이 줄면 감소한다.
3. CFMM의 constant-product 총 LVR `σ²/8`은 블록 길이가 바뀌어도 그대로이고, 짧은 블록은 수수료와 arbitrage 사이 분배만 바꾼다.
4. Proposition 4: B1(주문 방향), B2(체결 사건)가 maker 최신 정보 시점에서 정해지고, 더 넓은 정보에서도 가격이 martingale이면 gross LVR=0이다.

### 우리의 해석

- 쉬운 비유: 매번 새 가격표를 붙이는 매점은 낡은 가격표가 열린 시간을 줄이면 손해 기회 자체가 줄어든다. 고정 자동판매기는 문 여는 간격을 줄여도 전체 가격 따라잡기 비용이 사라지지는 않고 누가 가져가는지만 달라진다.
- “빌더가 maker 주문을 먼저 둔다”는 말만으로 무손실을 보장하지 않는다. 오래된 업데이트 선택, maker/taker 지연 차이, 이후 가격을 본 체결 결정, taker의 주문흐름 정보가 하나라도 있으면 충분조건이 깨진다.

## 의문 후보 3개와 선택

1. **빌더가 주문 직전에 새 가격을 넣으면 손실이 정말 0인가?** 중요성 높음, 논문 근거 높음(Proposition 4·Remark 5·§6.7), 반증 가능성 높음(실제 fill markout과 update age 측정 가능).
2. 짧은 지연의 이득이 가스·헤지·업데이트 비용 뒤에도 남는가? 중요성 높음, 논문 근거 중간(비용은 제외), 반증 가능성 높음.
3. 일정 변동성 대신 실제 짧은 구간 변동성을 쓰면 손실 추정의 편향 방향은 무엇인가? 중요성 중간, 논문 근거 중간(Remark 3·§6.6), 반증 가능성 중간.

선택: 1번. 이론의 가장 눈에 띄는 “0”을 실제 프로토콜 보장으로 오해할 위험이 크고, 논문 자체가 성립·실패 조건과 실행 가능한 반증 검사를 모두 제공한다.

## 선택한 의문에 대한 답 탐색

- 논문 안의 단서: Ethereum freshness rule은 동일 지연·즉시 제출일 때 B1을 줄 수 있다. 그러나 B2는 빌더 행동 가정이고, B3는 taker의 추가 정보가 없다는 가정이다(§2.3, Proposition 4, Remark 5, §6.7).
- 충돌 관찰 A: 충분조건이 모두 맞으면 gross LVR=0이고 maker는 체결당 half-spread h를 기대한다.
- 충돌 관찰 B: 빌더는 같은 슬롯의 오래된 업데이트를 넣을 수 있고, 참여 빌더 블록에만 규칙이 적용되며, latency 차가 freshness margin보다 크면 L>0으로 돌아간다.
- 가능한 설명 1: 순서 규칙이 정보 우위를 maker 쪽으로 돌려서 stale quote option이 사라진다.
- 가능한 설명 2: 겉보기 순서는 같아도 빌더의 사후 선택이나 taker의 주문흐름 정보가 남아 adverse selection이 다시 생긴다.
- 현재 답: **조건부로만 0**이다. 논문의 수학적 충분조건은 명확하지만 공개 인터페이스가 세 조건을 모두 강제하지 않으므로 실제 무손실은 미해결이다. 확신도는 계산 수치가 아닌 **주관적 판단 ‘높음’**이다.
- 다음 검증: participating builder별로 maker update 수신·선택 시각, taker 도착 시각, fill 뒤 외부 공정가치의 50ms/200ms/2s markout을 수집한다. update age와 latency gap을 층화하고, 조건을 만족한 체결의 평균 gross markout이 0인지 사전등록 검정한다. 오래된 update나 추가 정보가 있는 층에서도 0이거나, 충분조건 층에서 유의한 음의 markout이 지속되면 현재 답이 틀리다. 이 검증은 실행하지 않았다.

## 가벼운 재계산

- Table 1의 ETH h=0.5bp에서 L=0.4초의 0.201bp는 L=0.05초의 0.004bp보다 약 50.3배 크다. 단순히 시간이 8배라고 손실도 8배로 보는 것은 틀리며, 고정 spread가 꼬리확률을 함께 바꾼다.
- 같은 두 조건에서 체결확률은 48.1% 대 4.6%로 약 10.5배다. 손실 감소는 체결 빈도와 체결 때의 초과 이동이 함께 줄어든 결과다.

## 만화 콘티 수치 대조

- 1 문제: 낡은 가격표의 손실 — §1·§2.1.
- 2 아이디어: 새 가격표를 직전 배치 — §2.3.
- 3 가정: 방향·체결 결정·추가 정보 없음 — Proposition 4 B1~B3.
- 4 반례: 오래된 업데이트·지연 차·사후 선택 — Remark 5·§6.7.
- 5 증거와 한계: ETH h=0.5bp, 0.05초 0.004bp vs 0.4초 0.201bp, Table 1; 이론 계산이며 실거래 검증 아님.
- 6 현재 판단: “조건부로만 0, 실제 체결 자료로 검사” — §7·우리의 해석.
