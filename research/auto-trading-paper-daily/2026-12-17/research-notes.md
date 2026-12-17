# 2026-12-17 원문 완독 메모

## 원문·완독 증거

- 논문: *LEXICON: Making Factors Talk with Language-Grounded Anchors in Stock Return Prediction*
- 식별자: arXiv:2612.23417v1
- 저자: Namhyoung Kim, Jiwon Park, Yosep Na, Jae Wook Song
- 최초 게시: 2026-12-14
- 원문: https://arxiv.org/abs/2612.23417
- PDF 확인: `pdfinfo` 기준 14쪽, 3,298,438 bytes, 암호화 없음
- 전체 추출: `pdftotext -layout` 기준 989줄, 12,624단어, 125,737 bytes
- 완독 범위: 본문 1–6절, 참고문헌, Appendix A–L, Table 1–10, Figure 1–8을 페이지 순서대로 확인
- 완독 시각: 2026-12-17 KST

## 먼저 고정한 연구 메모

- 연구 질문: 사람에게 이름 붙은 금융 상태가 실제 예측 계산에 참여하면서도, 경쟁 모델보다 주식 수익 순위를 잘 예측할 수 있는가?
- 방법: 11개 지표×5개 기간×3개 상태의 165개 자연어 앵커를 동결된 금융 문장 임베더로 고정한다. DLinear와 횡단면 Transformer가 종목을 앵커 공간에 맞추고, balanced entropy-regularized Optimal Transport가 앵커를 요인으로 묶는다. 같은 조합을 설명과 예측에 함께 사용한다.
- 데이터/시뮬레이션: CSI 300·S&P 500, Alpha158, 20거래일 입력, 5일 선행수익. 2009–2019 훈련, 2020–2021 검증, 2022–2024 테스트. 5개 seed. 매일 상위 10% 동일가중 long-only를 t+1 종가에 진입해 t+5 종가에 청산한다.
- 비교 기준선: XGB, Transformer, iTransformer, GAT, CAE, FactorVAE, FactorVQVAE, FactorGCL, DTML, MASTER, MATCC 등 11개.
- 핵심 수치:
  - Table 2: CSI 300 RankIC 0.0773, 연환산 총수익 20.21%, Sharpe 1.0119, 722일.
  - Table 2: S&P 500 RankIC 0.0128, 연환산 총수익 10.55%, Sharpe 0.6185, 749일.
  - Appendix E: 일일 편도 회전율 CSI 13.9%, S&P 13.6%. 편도 5 bp 뒤 net Sharpe는 CSI 0.84(12개 중 1위), S&P 0.44(DTML 0.49에 이어 2위).
  - Appendix E: 평균 순수익이 양수인 all-in 편도 비용 경계는 CSI 약 30 bp, S&P 약 17 bp.
  - §5.5: 기여도 상위 10개 앵커를 중립화하면 RankIC가 CSI 0.0773→0.0730, S&P 0.0128→0.0098.
  - Appendix F.3: alpha를 0으로 바꿔도 RankIC 변화 절댓값은 4×10^-6 미만.
  - Appendix G: TSLA는 예측점수 +0.1059였지만 5일 실현수익 -10.62%.
- 저자가 주장한 범위: 두 시장의 같은 외표본 프로토콜에서 비교 모델 중 평균 RankIC, 총 연환산 수익, 총 Sharpe의 점추정치가 가장 높다. 설명은 실제 systematic prediction path와 정확히 합산된다.
- 저자가 증명하지 못한 범위: 인과 설명, 모든 시장 일반화, 실제 체결 가능성, 시장충격·slippage 포함 수익, 모든 요인의 독립적 의미. S&P의 RankIC 차이는 Holm 보정 뒤 11개 기준선 모두 유의하지 않다.

## 의문 후보 3개

1. **편도 5 bp 비용 뒤에도 LEXICON의 성과 1위가 유지되는가?**
   - 중요성: 총수익 1위가 실제 거래 우위인지 가른다.
   - 논문 근거: Appendix E에 회전율·net Sharpe·비용 경계가 있다.
   - 반증 가능성: 시장별 순위와 비용 민감도로 바로 틀릴 수 있다.
2. **언어 앵커가 성능을 만든 것인가, 복잡한 encoder가 만든 것인가?**
   - 중요성: 해석 가능성과 예측력의 연결을 검증한다.
   - 논문 근거: Table 3·8의 random/shuffled/general encoder ablation.
   - 반증 가능성: 시장별 결과가 달라 추가 반복이 필요하다.
3. **정확한 합산 설명이 인과 설명인가?**
   - 중요성: 모델 설명을 잘못 믿는 위험을 막는다.
   - 논문 근거: Eq. 14·18과 §6의 명시적 비인과 한계.
   - 반증 가능성: 논문 자체가 인과를 주장하지 않아 새 인과 실험 없이는 좁다.

선택: 1번. 실제 자동매매 판단과 가장 가깝고, 논문 수치로 현재 답을 내면서도 현실적 체결 실험으로 반증할 수 있다.

## 선택한 의문에 대한 답 탐색

- 의문: **해석 가능한 예측의 총 Sharpe 1위가 거래비용 뒤에도 1위인가?**
- 논문 안의 단서:
  1. Table 2에서 총 Sharpe는 CSI 1.0119, S&P 0.6185로 양쪽 모두 1위다.
  2. Appendix E에서 일일 편도 회전율은 13.9%, 13.6%다.
  3. 편도 5 bp를 빼면 CSI net Sharpe 0.84는 1위지만, S&P net Sharpe 0.44는 DTML 0.49보다 낮다.
  4. 총수익·net 결과는 지정가 체결, bid–ask spread, 시장충격을 직접 재현한 실거래 검증이 아니다.
- 가능한 설명:
  1. CSI의 원 신호가 더 강해 동일한 비용을 견딘다.
  2. S&P의 작은 RankIC 차이는 회전율 비용에 비해 얇아 순위가 뒤집힌다.
  3. 5 bp 고정 비용은 종목·시점별 spread와 시장충격을 뭉개므로 실제 순위는 더 달라질 수 있다.
- 현재 답: **아니다. 비용 뒤 1위는 시장 의존적이다.** 논문 안의 5 bp 비교에서는 CSI만 1위를 유지하고 S&P는 2위가 된다.
- 확신도: 논문에 보고된 프로토콜 안에서는 높음. 실거래 일반화는 미해결.
- 다음 검증: point-in-time 호가에서 종목별 half-spread, participation-rate 시장충격, 거래지연을 넣어 LEXICON과 DTML을 동일 주문 규칙으로 재실행한다. S&P에서 LEXICON이 net Sharpe 1위를 회복하거나 CSI에서도 1위를 잃으면 현재의 “시장 의존적” 설명을 수정한다.
- 추가 계산: 총 Sharpe 하락폭은 CSI 약 0.17(1.01→0.84), S&P 약 0.18(0.62→0.44)로 비슷하지만, S&P의 총 우위가 작아 순위가 역전된다. 논문 수치의 반올림값을 사용했다.

## 콘티 대조

1. 문제: latent factor에 안정된 금융 의미가 없다 — 초록·§1.
2. 아이디어: 165개 앵커+balanced OT — §4.1·4.3.
3. 가정: t+1 종가 진입, t+5 종가 청산, gross top-decile — §5.1·Figure 3.
4. 반례: TSLA +0.1059 예측 뒤 -10.62% — Appendix G.
5. 증거와 한계: 5 bp 뒤 CSI 0.84 1위, S&P 0.44 2위 — Appendix E.
6. 현재 판단: 설명은 예측경로와 일치하지만 비용 뒤 우위는 시장 의존적 — Eq. 14·18, Appendix E, 우리의 해석.

투자 조언 아님.

## 원화 생성 경로·시각 대조

- panel-01: `~/.openclaw/media/tool-image-generation/lexicon-panel-01---65b3f7e3-df8b-4399-b7c5-25da65c00e28.webp`
- panel-02: `~/.openclaw/media/tool-image-generation/lexicon-panel-02---a5c0d6bc-e9d0-4e37-be8d-04e41be59191.webp`
- panel-03: `~/.openclaw/media/tool-image-generation/lexicon-panel-03---5ac282a1-2345-4bfc-a11a-66dfe38fb6ee.webp`
- panel-04: `~/.openclaw/media/tool-image-generation/lexicon-panel-04---e3bc030d-98f6-464b-90b6-1260f88be477.webp`
- panel-05: `~/.openclaw/media/tool-image-generation/lexicon-panel-05---b4893e54-a941-459e-a41a-5d451a496583.webp`
- panel-06: `~/.openclaw/media/tool-image-generation/lexicon-panel-06---446f7f3c-2f51-4018-b306-fa913c22efa5.webp`
- 참조 이미지와 6컷을 직접 시각 대조함. 푸의 민트색 둥근 몸·검은 얼굴·구형 안테나·금색 금고 바퀴, 올빼미의 갈색 깃털·원형 안경·짙은 초록 망토·금색 브로치가 유지됨.
- 6컷 원화에서 글자·숫자·말풍선·워터마크가 보이지 않음을 확인함. 대사·수치·출처는 `comic.html`의 HTML 텍스트로 조판함.
