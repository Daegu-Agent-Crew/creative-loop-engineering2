# 2026-12-09 원문 독해 기록

- 선택 논문: Khizar Qureshi, Jose Blanchet, **Forecasting Index Rebalancing with Private Inventories**
- 식별자/최초 게시: `arxiv:2612.11507` / 2026-12-07
- 원문: https://arxiv.org/abs/2612.11507
- 선택 근거: 2026-12-08 22:31 UTC arXiv API 검색에서 자동매매·시장미시구조 관련 미수록 논문 가운데 가장 최근 게시된 직접 관련 논문이다. 더 최근 `2612.11615`는 독일 전력가격의 다변량 Hawkes 통계 보정이 중심이라 자동매매 실행 주제에서 제외했다.
- PDF 확인: `pdfinfo` 51쪽, 856,332 bytes, 암호화 없음.
- 전체 추출: `pdftotext -layout`, 2,695줄·23,760단어·192,741 bytes.
- 완독 증거: 추출문을 1–670, 671–1,170, 1,171–1,670, 1,671–2,170, 2,171–2,670, 2,671–2,695줄로 나누어 초록부터 참고문헌 끝까지 읽었다.

## 먼저 고정한 연구 메모

- 연구 질문: 공개된 지수 편입 확률이 틀렸을 때, 경쟁자가 주문에서 비공개 재고를 추론하는 시장에서 한 거래자가 주문을 고쳐 얻는 가치는 얼마나 커지는가?
- 방법: 두 거래자·두 번의 재량 거래·마지막 강제 청산으로 된 선형-이차 Bayesian game. 비공개 초기 재고와 관찰된 주문을 통해 갱신되는 믿음을 포함해 완전 Bayesian 균형 두 갈래를 구성한다.
- 데이터/시뮬레이션: 이론 모형과 구성된 수치 실험, 2020–2022년 12개 MSCI review 학습, 2023년 2월–2026년 8월 미국 15개 review 평가. 가격 전용 보조 평가는 13개 cycle이다.
- 비교 기준선: 이론에서는 steep/shallow 균형과 제한 없는/제한된 주문 수정. 실증에서는 zero-return, unit-lag, phase clock, AR(1), return filter.
- 핵심 수치: `ρc=2−√2≈0.586`(Theorem 4.4); `ρ−ρc=10⁻⁸`, `δ0=0.01`에서 제한 없는 주문 수정 `311,621` 재고 표준편차와 gain `1,558.1`, 반면 `B=0.25` 제한 시 gain 약 `0.0025`(§6.3); 15개 MSCI cycle에서 누적 경로 MSE `77.3%/78.6%` 감소, endpoint 상관 `0.964/0.982`, 그러나 daily RMSE `1.526/1.543`로 zero `1.113`보다 나쁨(§7.1, Figure 5); null simulation에서도 daily MSE `1.038→1.082` 악화와 path MSE `11.752→8.070` 개선이 함께 발생(Appendix J.5).
- 저자가 주장한 범위: 특정 균형의 곡률 경계 근처에서는 작은 공개 예측 오차가 큰 일방적 주문 수정을 유발할 수 있고, 주문 한도는 최악 손실률을 바꾼다. 과거 MSCI 표본에서 순차 예측의 누적 경로 적합은 높다.
- 저자가 증명하지 못한 범위: 실제 시장이 어느 균형을 택하는지, 실제 비공개 재고·주문 잡음 분산과 impact retention, 실거래 수익, 다른 지수군으로의 보편적 이전. 실증 basket return은 모형의 절대 regret나 균형 갈래를 식별하지 못한다.

## 의문 선택

후보 1. 누적 경로는 잘 맞는데 하루 수익 예측은 왜 zero보다 나쁜가? — 중요성 높음, 논문 안의 null 실험으로 답 가능, fixed-origin/외부 지수로 반증 가능.

후보 2. 실제 거래자는 steep와 shallow 중 어느 균형을 택하는가? — 중요성은 매우 높지만 논문 데이터로 답할 수 없고 저자도 open question으로 둔다.

후보 3. 현실적 주문 한도와 잡음 아래 `311,621σ` 민감도가 남는가? — 반증 가능하지만 숫자는 구성된 극한 예시이고 실제 입력 보정이 없다.

선택: 후보 1. `중요성·논문 근거로 답할 수 있는 정도·반증 가능성`을 함께 가장 잘 만족한다.

## 답을 찾은 시도

- 논문 안의 단서: 순차 filter는 직전 실제 수익으로 상태를 갱신한다(§7.1, Appendix J.1/J.5). null simulation에서도 endpoint correlation 중앙값 `0.950`, daily MSE 악화와 path MSE 개선이 동시에 나온다.
- 가능한 설명 A: 어제까지의 실제 움직임을 상태에 넣어 누적선을 뒤따르므로, 내일 한 칸을 맞히지 못해도 전체 경로가 가까워질 수 있다.
- 가능한 설명 B: review 단계 clock에 진짜 신호가 있어 누적 적합이 좋아졌을 수 있다. 다만 price-only fixed-origin 개선은 phase clock endpoint MSE `3.33%`뿐이고 calibration과 타 지수 이전에 민감하다(Table 2, Table 6, Table 7).
- 현재 답: 높은 누적 적합의 상당 부분은 **새 수익을 예측한 결과가 아니라 이미 관찰한 수익으로 경로를 따라간 결과**라는 주관적 판단이다. clock 신호의 작은 기여 가능성은 남는다.
- 다음 반증: 새 review들에서 출발점 이후 실제 수익으로 상태를 갱신하지 않는 frozen-origin 예측을 고정하고, daily loss와 endpoint loss를 zero 기준보다 동시에 낮추며 Nasdaq-100·S&P 500에도 재현하는지 본다. 성공하면 현재 답은 틀린다. 이 추가 검증은 실행하지 않았다.

## 만화 원화 생성 기록

- 실제 입력 참조: characters/market-lab-v1.webp, SHA-256 d02a805096387deca310ea04546d334e48328f618bcc4dedc6f72f4f5e342f55.
- 컷 1 출력: auto-trading-2026-12-09-panel-01---0224cad9-7ce1-4c18-b568-42f4794d00ae.webp → panels/panel-01.webp, SHA-256 e6dd635f9ef4395c0e8e6f781e24196688205e5d27a0d2e65ca261864bf677ec.
- 컷 2 출력: auto-trading-2026-12-09-panel-02---66e7d9b0-4b7f-40b8-ae34-2482114935a1.webp → panels/panel-02.webp, SHA-256 50d5eaad788670fe524c20c902b99a6d9628801d3da9ddbc41936fe8951ba858.
- 컷 3 출력: auto-trading-2026-12-09-panel-03---b1277fc7-08f3-489b-9d55-e1f88c60f363.webp → panels/panel-03.webp, SHA-256 7e86ff57cd0d07bc634d5aab96b5239d6185c8f59298327780c0d917c3fa1c39.
- 컷 4 출력: auto-trading-2026-12-09-panel-04---307c9a7d-f6a2-47a7-a159-a20b67d8b406.webp → panels/panel-04.webp, SHA-256 918f55cd5cb90a631051ddf5ebf4c82de72e7640186d21778b36ca9b1efad442.
- 컷 5 출력: auto-trading-2026-12-09-panel-05---8a2729dc-0989-41d7-b5a8-263a66c5cb48.webp → panels/panel-05.webp, SHA-256 41f71d971e5ec4a35401994d7fadc9094b1baf5e5c02cafda186df14f106ff18.
- 컷 6 출력: auto-trading-2026-12-09-panel-06---bf7378f1-7156-484a-9fbd-1df10b590d15.webp → panels/panel-06.webp, SHA-256 788fb7ce56e83a09101be4cc3f83c4fc420ef546eee1819d296203fc89ed87d4.
- 시각 비교: 참조와 6컷을 직접 열어 얼굴 화면·둥근 비율·민트색·구형 안테나·금색 금고 문양, 올빼미의 안경·초록 망토·금색 브로치가 유지됨을 확인했다. 원화 안 글자·숫자·말풍선은 발견되지 않았다.
