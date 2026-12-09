# 원문 완독·검증 메모

- 대상: *When do prophets profit in prediction markets?* (arXiv:2607.06166v3)
- 원문: https://arxiv.org/abs/2607.06166
- PDF 전체 확인: 2026-12-10 KST, `pdfinfo` 30쪽, `pdftotext -layout` 1,837줄·19,077단어. 본문 1–5절과 부록 A–D.8, 표 1–10, 그림 1–4까지 순서대로 읽음.
- 최초 게시: 2026-07-07. v3: 2026-09-23.
- 저자: Anri Gu, Nicole Kagan, Alec Sun, Jibang Wu, Haifeng Xu.

## 먼저 고정한 연구 메모

- 연구 질문: 시장보다 정확한 확률예측을 실제 주문으로 바꿀 때, 어떤 포지션 규칙만이 충분한 유동성 아래 양의 기대수익을 견고하게 보장하는가?
- 방법: strictly proper scoring rule의 convex potential `G`로 `s_G(p,q)=∇G(p)-∇G(q)`를 만들고, 기대수익을 `score gap + Bregman divergence - liquidity loss`로 분해한다(Theorem 1). 다른 규칙의 유일성은 Theorem 2로 보인다.
- 데이터/시뮬레이션: 오프라인 18개 모델·94,453 forecasts(모델별 600~약 3,900 resolved events)와 27,516 markets/3,511 questions persona 실험. 라이브는 Kalshi 26거래일.
- 비교 기준선: Max-Margin(시장별/그룹별), Inverse-Margin, Kelly-Alike, Kelly criterion; proper betting은 Brier·Log·Spherical.
- 핵심 수치: Table 2의 강한 모델에서 Brier가 휴리스틱 대비 일관되게 우세. Figure 3은 시작 $200, 26일, 1,605 forecasts, 396 signals/236 fills, 129 markets, 종료 $360.67, fee $26.31, ROI +80.33%, 3-trimmed ROI +24.2%, Sharpe 3.35(90% CI [0.90, 6.12]), 최대낙폭 $31.47(15.7%).
- 저자가 주장한 범위: 예측 `p`가 시장 `q`보다 해당 proper score에서 우수하고 divergence가 liquidity loss 이상이면 proper betting의 **기대수익**이 양수다. spread가 있으면 no-bet zone과 spread 비용을 포함한 더 강한 조건이 필요하다.
- 저자가 증명하지 못한 범위: 경로별 양수익, 원금 보전, 위험조정 수익 보장, 예측 우위의 단일 거래 전 관측, 대규모·장기간 라이브 alpha, drawdown/variance/leverage/capital allocation 최적화.

## 의문 후보 3개와 선택

1. 거래 전에 `내 예측이 시장보다 정확하다`는 조건을 어떻게 확인하며 비용 후에도 양수인가? — 중요성 높음, 논문 근거 높음, 보유외 표본으로 반증 가능. **선택**.
2. Brier/Log/Spherical 중 어느 규칙을 사전에 고르는가? — persona 단서가 있으나 규칙 선택 자체의 외부검증이 약함.
3. divergence가 음의 score gap을 덮어 만든 수익은 정보 우위인가? — 이론적으로 설명되지만 실전 지속성 검증이 더 필요.

## 선택 의문에 대한 답 탐색

- 논문 안의 단서: §3.3.3은 단일 사건의 ground-truth probability `p*`는 관측 불가라 기대 score 우위를 직접 검증할 수 없다고 명시한다. 여러 종료 사건의 empirical score와 평균 divergence가 평균 liquidity loss를 넘는지는 사후 검증할 수 있다(Corollary 2). §3.3.4는 spread를 score gap에서 빼야 한다.
- 가능한 설명 A: 과거 독립 표본에서 score 우위가 안정적으로 반복되면 미래에도 조건이 유지될 수 있다.
- 가능한 설명 B: Figure 3의 한 달 성과는 소수 큰 수익, 선택 규칙, 변화한 시장, 모델 오차 때문에 우연·비정상성일 수 있다. 3-trimmed ROI가 +80.33%에서 +24.2%로 줄어 꼬리 의존성도 보인다.
- 가벼운 재계산: fill rate `236/396=59.6%`, signal rate `396/1,605=24.7%`, fee/starting capital `$26.31/$200=13.2%`, net gain `$360.67-$200=$160.67`, maximum drawdown `$31.47/$200=15.7%`.
- 현재 답: 단일 주문 전에는 정리의 핵심 조건을 인증할 수 없다. 시간순 보유외 종료시장으로 `empirical score gap + divergence - spread - fee - slippage`의 하한이 0보다 큰지 확인하고, 그 하한이 깨지면 거래하지 않는 방식만이 실행 가능한 근사다. 주관적 판단으로 확신은 중간이며 외부 기간 검증은 미해결이다.
- 다음 반증 검증: 규칙·모델·비용식을 고정한 뒤 새 6개월의 모든 적격 시장에서 블록 bootstrap 하한을 계산한다. 비용 후 하한이 0 이하이거나 trimmed/비trimmed 결과가 반복해 갈라지면 현재 답이 틀린 것으로 본다. 이 검증은 실행하지 않았다.

## 6컷 콘티 대조

1. 문제 — 정확도 우위가 자연스러운 주문 규칙에서 손실로 바뀔 수 있음(Examples 1–2).
2. 아이디어 — proper score의 gradient 차이로 포지션을 정함(Definition 2).
3. 가정 — score 우위 + 충분한 유동성; 독립은 “한 사건이 다른 사건 확률을 바꾸지 않음”으로만 설명.
4. 반례 — spread·fee·model error·낮은 fill이면 보장 조건 실패(§3.3.4, §4.3).
5. 증거와 한계 — Figure 3의 26일 라이브 수치와 3-trimmed ROI 차이.
6. 현재 판단 — 단일 거래 전 인증 불가, 보유외 비용후 하한을 다음 검증으로 둠.
