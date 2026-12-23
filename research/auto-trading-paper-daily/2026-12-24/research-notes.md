# 원문 완독·질문 탐색 기록

## 원문 확인

- 논문: *Online Queue-Position Estimation from Level-2 Order Books Using Level-3 Supervision*
- 저자: Nick Firoozye, Philip Treleaven
- 공식 공개: arXiv:2612.36065v1, 2026-12-22
- 원문: https://arxiv.org/abs/2612.36065
- PDF: 14쪽, 514,669바이트. `pdfinfo`로 14쪽을 확인하고 `pdftotext -layout`으로 1~14쪽 전체 762줄·6,341단어를 추출해 순서대로 읽었다.
- 완독 범위: 초록, §1~§8, 부록 A, Table 1~13, Figure 1~5, 참고문헌 전체.

## 완독 뒤 고정한 연구 메모

- 연구 질문: 개별 주문이 보이지 않는 L2 주문장만으로 내 지정가 주문 앞에 남은 물량을 실시간 추정할 수 있는가?
- 방법: 과거 L3를 정답 교사로 쓰고, 3회 DAgger 학습과 취소 영향 `d/(Q-s)` 가중 손실로 L2 전용 추정기를 훈련한다. 최근 추가 주문 크기 32개를 기억해 같은 크기의 취소를 뒤쪽 주문 취소로 가려낸다.
- 데이터/시뮬레이션: 미국 주식 71개(L10, 2026년 3~6월, 20일 학습·10일 시험), AAPL·CSCO·INTC·BAC full-depth 일부(2026-08-03~07), CME ES 선물 1일(2025-03-03), 검증된 Rocq/OCaml 매칭 엔진.
- 비교 기준선: Trade-through, Pessimistic, Proportional, Power, Log, Optimistic 및 lookup/logistic/RFF/MLP.
- 핵심 수치: 71종목 중앙 위치 오차 6.57%→2.98%(Table 7); AAPL 7.2%→2.8%(Table 2); logistic model call 73ns, MLP 307ns(Table 4); 10ms 합치기에서 중앙 오차 2.58%→10.18%(Table 10); 실행 실험의 중앙 shortfall은 1.798~1.802 ticks, passive fill은 6.1~6.8%(§7.2).
- 저자가 주장한 범위: 시험한 L0/L10, 71개 미국 주식·ES, 0/1/10/100ms 합치기에서 학습 모델이 결정 규칙보다 queue-position 오차가 작다.
- 저자가 증명하지 못한 범위: 수익, 실제 거래비용 절감, 지연이 있는 실거래, 다른 거래소·기간 일반화. probe 약 90%가 원래 소유자에 의해 의사결정 전에 취소돼 downstream 경제가치를 검사하지 못했다(§7.2).

## 의문 후보 3개와 선택

1. 위치 오차가 절반 아래로 줄었는데 왜 실제 실행 shortfall과 체결률은 거의 같았나? 중요성 높음, 논문 단서 높음, persistent synthetic order 실험으로 반증 가능.
2. 10ms snapshot에서 오차가 10.18%로 뛸 때도 학습 모델의 실전 우위가 남나? 중요성 높음, 논문 단서 높음, feed별 재학습으로 반증 가능.
3. L10 truncation이 만든 가짜 non-FIFO를 제거하면 71종목 순위가 얼마나 바뀌나? 중요성 중간, 일부 4종목만 L0라 현재 답 제한, full-depth 확대 시 반증 가능.

선택: 1번. 예측 오차 개선과 거래 성과가 충돌하는 관찰이라 독자가 논문 결과를 수익 보장으로 오해하지 않게 하고, 저자가 제시한 다음 실험으로 명확히 반증할 수 있다.

## 선택 의문에 대한 답 탐색

- 논문 안의 단서: Table 7에서 6.57%→2.98%지만 §7.2의 shortfall은 1.798~1.802 ticks, passive fill은 6.1~6.8%로 거의 같다. probe 약 90%가 50~500ms 판단 시점 전에 원 소유자에게 취소된다.
- 가능한 설명 A: 더 정확한 상태 추정이 있어도 주문이 너무 일찍 사라져 취소·시장가 전환 결정이 발동하지 않았다.
- 가능한 설명 B: queue-position 오차 감소가 경제적으로 중요한 앞쪽/결정 경계에서 충분히 크지 않거나, 당시 정책의 50~500ms 대기 규칙이 개선을 흡수하지 못했다.
- 현재 답: 이 논문은 위치 추정 정확도는 입증했지만 거래 성과 향상은 입증하지 못했다. 주관적 판단으로는 설명 A가 본문의 직접 근거와 가장 잘 맞지만 B를 배제할 수 없어 경제가치는 미해결이다.
- 다음 검증: VMS 안에 원 소유자가 취소하지 않는 persistent synthetic orders를 넣고 모델만 바꾼 사전등록 비교를 한다. feed·order-entry latency, 수수료·슬리피지까지 동일하게 넣고 shortfall과 fill을 비교한다. 신뢰구간이 0을 포함하면 “정확도 개선이 실행 성과를 높인다”는 해석을 기각한다. 이 추가 실험은 실행하지 않았다.

