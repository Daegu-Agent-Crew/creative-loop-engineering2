# 원문 완독 기록 — 2026-12-05 KST

- 논문: **The Consensus Trap: LLM-Driven Algorithmic Trading, Crowding, and Fragility in Digital Asset Markets**
- 저자: Yiyao Yang
- 식별자: `arxiv:2612.05866`
- 최초 게시: 2026-12-03
- 원문: https://arxiv.org/abs/2612.05866
- PDF 확인: `pdfinfo` 기준 51쪽, 13,193,794 bytes, PDF 1.4
- 전체 텍스트화: `pdftotext -layout` 결과 2,763줄·19,221단어·197,253 bytes
- 독해 범위: 1–51쪽 전부. 초록·연구질문·자료·방법·실험설계·Tables 1–15·Figures 1–12·결론·논의·한계·참고문헌·Appendix proposition까지 순서대로 확인.

## 먼저 고정한 연구 메모

- 연구 질문: GPT-4 공개 뒤 뉴스 민감 암호자산에서 LLM 기반 거래가 유동성·가격발견·급락 꼬리위험과 시장 전염을 어떻게 바꿨는가?
- 방법: GPT-4 공개 시점 전후 × 뉴스 집중/희소 자산 × 상위 15% 변동성 시간을 비교하는 DDD, XGBoost+SHAP, 1,000회 bootstrap mediation, GMM/Isolation Forest/network, 위험회피 백테스트.
- 데이터: Binance 1분봉·taker buy volume, 20 USDT 현물, 2023-02-28~03-29. 원시 862,400 asset-minute → 14,360 asset-hour.
- 비교 기준선: 뉴스 희소 10자산, 평온 시간, GPT-4 전 기간. placebo·SVB 제외·다른 변동성 문턱·BTC/ETH 제외·5분봉도 사용.
- 핵심 수치: Table 5 spread −23.4%(DDD −0.00028391, p=0.0086), Table 6 가격발견 +9.0% 방향이나 p=0.1317, Table 7 급락위험 +48.3%(DDD 0.0013, p=0.0019), Table 10 crowding mediation 47.2232%, Table 11 co-crash breadth 12.9178%→19.9726%(상대 +54.57%), Table 14 max drawdown −5.2126%→−1.3645%.
- 저자가 주장한 범위: 공개 GPT-4 이후 뉴스 충격 시간에 spread는 좁아지지만 꼬리위험과 전염은 커지며, cross-asset crowding이 주요 전달 경로라는 주장.
- 저자가 증명하지 못한 범위: 개별 거래자의 LLM 사용·모델 종류·실제 주문장을 관측하지 못함(Discussion p.46–47). 30일 Binance 표본 밖 일반화, 규제시장 실거래, GPT-4 공개가 채택을 직접 일으켰다는 연결도 직접 관측하지 못함.

## 의문 후보 3개

1. **선택:** `AlgoCrowding = −SD(20자산 OFI)`가 정말 “한쪽 방향으로 몰린 주문”을 식별하는가? 중요성 높음·논문 식과 반례로 점검 가능·새 지표 재검증으로 반증 가능.
2. GPT-4 공개를 기관 채택 충격으로 볼 수 있는가? 중요성은 높지만 거래자별 채택 자료가 없어 이 논문만으로 답하기 어렵다.
3. 30일 event window의 자산별 top-15% volatility를 정보 도착으로 부르면 결과변수인 worst return과 기계적으로 얽히지 않는가? 중요하지만 원자료 재추정이 필요하다.

## 선택한 의문의 답 탐색

- 논문 안의 단서: crowding은 각 분 20자산 OFI의 **횡단면 표준편차에 음수**를 붙인 뒤 시간 평균한다(§IV.3, p.11). 저자는 값이 0에 가까울수록 one-sided synchronization이라고 해석한다.
- 가능한 설명 A: 실제 자료에서 낮은 분산이 큰 양(+) 또는 음(−) 평균과 함께 나타나므로 이 대리변수가 방향 군집을 잘 따라갔을 수 있다.
- 가능한 설명 B: 모든 OFI가 0에 가까워도 표준편차는 0이다. 즉 “아무도 강하게 밀지 않는 상태”와 “모두 매수/매도하는 상태”가 같은 최대 crowding으로 기록될 수 있다.
- 가벼운 논리 재검산: `[0,0,…,0]`, `[+1,+1,…,+1]`, `[−1,−1,…,−1]`의 횡단면 SD는 모두 0이다. 따라서 정의만으로는 방향이나 압력을 구분할 수 없다.
- 현재 답: **이 지표 하나만으로 one-sided crowding을 식별하지 못한다.** 논문의 상관·예측 결과는 유효할 수 있지만, “방향 군집이 원인”이라는 기제 해석은 추가 검증 전 미해결이다. 숫자형 확신도 대신 근거가 강한 논리 판단으로 둔다.
- 다음 검증: `similarity = −SD(OFI)`와 `directional pressure = |mean(OFI)|` 또는 sign-agreement를 분리해 DDD·SHAP·mediation을 다시 실행한다. 효과가 높은 similarity이면서 높은 directional pressure 구간에만 남으면 저자 해석을 지지하고, 낮은 pressure에서도 같으면 해석이 틀렸음을 보인다.

## 한계 판정

- 저자가 명시: 익명 exchange data라 거래자·wallet·사용 LLM을 식별하지 못함.
- 추가 독해 판정: 공개 시점=채택이라는 가정, 주관적 뉴스 집중/희소 분류, 변동성 기반 shock과 꼬리위험의 결합, 동시적 mediator의 인과 mediation, 시간 순서가 아닌 asset-grouped CV 백테스트는 각각 일반화·인과·실거래 성과 해석을 제한한다.
- 이 발표와 만화는 논문 결과와 우리의 해석을 분리하며 투자 조언이 아니다.

## 만화 제작 확인

- 실제 이미지 입력: `characters/market-lab-v1.webp`를 image generation reference로 전달했고 SHA-256 `d02a805096387deca310ea04546d334e48328f618bcc4dedc6f72f4f5e342f55`를 확인했다.
- 컷별 6장을 각각 생성했다. 생성 뒤 참조 이미지와 6컷을 눈으로 비교해 푸의 민트색 몸·검은 얼굴·구형 안테나·금색 금고 문양, 올빼미의 갈색 깃털·원형 안경·초록 망토·금색 브로치가 유지됨을 확인했다.
- 원화 안에 글자·숫자·말풍선·로고가 없음을 눈으로 확인했다. 화살표와 도형은 방향 개념을 나타내는 비문자 그림 요소이며, 모든 한국어·수치·출처는 `comic.html`의 HTML로 조판했다.
