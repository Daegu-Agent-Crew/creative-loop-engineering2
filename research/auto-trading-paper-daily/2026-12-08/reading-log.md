# 원문 완독 및 제작 메모 — 2026-12-08

## 원문 확인과 선택

- 선정 논문: *BATTLE: Belief-Augmented Two-Timescale Learning Algorithm for General-Sum Stochastic Games and its Application in Algorithmic Collusion*
- 식별자/게시일: `arxiv:2612.07868` v1 / 2026-12-04
- 저자: Nan Chen, Yumin Xu, Ruixun Zhang, Mingyue Zhong
- 원문: https://arxiv.org/abs/2612.07868
- 최신 q-fin 후보를 게시일 내림차순으로 대조했다. 이 논문은 2026-12-04 게시이며 알고리즘 시장조성을 직접 실험해 미독 후보 중 가장 최신인 범위 일치 논문이다.
- PDF 직접 다운로드 후 `pdfinfo`: 79쪽, 암호화 없음, PDF 1.7. `pdftotext -layout`: 4,630줄·35,795단어·315,616바이트.
- 읽은 범위: 1–79쪽 전체. 초록, §1–6, 참고문헌, Appendix A–F, Algorithm 1, Theorem 4.5와 증명, Figure 1–8·F.1–F.5, Table 1–5·A.1·F.1–F.5를 순서대로 확인했다.

## 완독 뒤 고정한 연구 메모

- 연구 질문: 일반합 다중에이전트 게임에서 경쟁자의 행동만 관찰하는 AI가 안정적으로 학습할 수 있는가, 그리고 시장조성 AI는 어떤 조건에서 보상–처벌 담합을 배우는가?
- 방법: BATTLE은 (1) fictitious play로 경쟁자 정책에 대한 belief를 갱신하고, (2) Gumbel perturbed best response로 정책을 바꾸며, (3) Q-value를 정책·belief보다 빠른 timescale로 갱신한다(§3, Algorithm 1). Lyapunov-stable rest point의 basin 안에서 높은 확률로 ε-Nash equilibrium에 수렴함을 증명한다(Theorem 4.5).
- 데이터/시뮬레이션: 실제 체결 데이터가 아닌 모의실험. 시장조성 실험은 AMM 2개, 한 기간 한 투자자의 1주 매수, ask grid, 상태는 직전 두 ask다. 기준 설정 `σ=5`, `Δv=4`, `β=0.95`에서 100 runs를 수행한다(§5.2, Figure 8). 비교정태는 각 설정 100 runs×500,000 periods(Table 4–5).
- 비교 기준선: 경쟁적 Glosten–Milgrom(G-M) zero-profit price, no-lagged-state MARL, Q-learning(Appendix F.2), 그리고 learned state-dependent BATTLE policy.
- 핵심 수치: 기준 설정의 G-M price는 $3 또는 $4지만 learned collusive quote의 mode는 $5, 평균 quoted spread(QS)는 2.58, realized spread(RS)는 1.72(Figure 8, §5.2.1). $5→$4 한 tick undercut은 즉시 +$0.13이지만 continuation gap은 d=1에서 −$0.35, d=50에서 −$6.08(Table 3). `σ=5`에서 `Δv`가 0→8로 커지면 RS는 2.35→0.79로 낮아지고, `Δv=8`의 learned $6 quote는 discrete G-M $6와 같아진다(Table 5). 반대로 `Δv=4`에서 `σ`가 0.5→7로 커지면 RS는 0→2.26으로 늘어난다(Table 4).
- 저자가 주장한 범위: belief와 직전 rival quote를 이용한 state-dependent 정책은 처벌 가능한 진짜 담합을 만들 수 있다. informed trading이 강할수록 담합 rent가 줄어 competitive benchmark로 후퇴하므로 adverse selection은 규율 장치다.
- 저자가 증명하지 못한 범위: 정리는 local convergence이며 basin 전체를 해석적으로 특정하지 않는다. 상태·행동은 유한해야 한다. 실험은 모형·이산 quote·두 AMM·한쪽 ask·1주 주문·무재고·무호가잔량이며 현장 데이터가 아니다. 실제 양방향 order book, inventory/queue/latency/fees/market impact는 검증하지 않았다(§6 및 실험 설정).

## 의문 후보 3개와 선택

1. **양방향 호가·재고위험을 넣어도 informed flow가 담합을 약화시키는가?** 중요성 높음 / 논문 단서 높음 / 반증 가능성 높음 → 선택.
2. 양의 RS가 담합 rent인지, 이산 tick 때문에 남는 경쟁 가격 오차인지 어떻게 분리하는가? 중요성 높음 / Table 5 주석으로 일부 답 가능 / 반증 가능성 높음.
3. local convergence의 collusive basin은 공통 vendor 초기값에서 실제로 얼마나 커지는가? 중요성 높음 / Figure 2는 상품가격 모형만 다룸 / 시장조성 추가 실험 필요.

## 선택 의문에 대한 답 탐색

- 의문: **실제처럼 bid·ask 양쪽을 내고 inventory를 관리해도 adverse selection이 AI 시장조성 담합을 약화시키는가?**
- 충돌 관찰 A: Table 5에서 `Δv` 0→8일 때 RS 2.35→0.79, 높은 `Δv`에서는 모든 run이 near-competitive로 수렴한다.
- 충돌 관찰 B: 실험은 ask 한쪽·1주 매수·재고 없음이다. 실제 AMM은 informed flow가 강할수록 inventory와 hedge 위험 때문에 경쟁적으로도 spread를 넓힐 수 있다.
- 가능한 설명 1: informed trader에게서 얻을 수 있는 rent가 줄어드는 경제 원리는 재고 모형에서도 남아, competitive benchmark 대비 초과 RS가 줄어든다.
- 가능한 설명 2: 재고·비대칭 양방향 flow가 rival quote의 상태 신호와 처벌 경로를 바꿔, 단순 모형의 단조 감소가 사라지거나 반전된다.
- 현재 답: **이 논문의 단순 모형 안에서는 “그렇다”, 실제 시장에는 미해결.** 숫자형 확신도는 두지 않고, 모형 내부 증거는 강하지만 외삽은 약하다는 주관적 판단으로 표시한다.
- 다음 검증(미실행): 두-sided LOB에 inventory penalty, buyer/seller informed flow, queue·tick·fees를 넣고 informed share를 변화시킨다. 각 설정에서 learned RS에서 동일 모형의 competitive RS를 뺀 초과 rent와 $5→$4형 impulse punishment gap을 100+ seeds로 비교한다. 초과 rent가 informed share와 함께 줄지 않으면 현재 해석은 틀린다.

## 6컷 콘티와 원문 대조

1. 문제 — 자율 AMM 둘이 경쟁자의 과거 quote를 보고 비싼 가격을 함께 유지할 수 있는가(§1, §5.2).
2. 아이디어 — belief·느린 정책·빠른 Q 학습을 결합한 BATTLE(§3, Algorithm 1).
3. 가정 — AMM 2개, ask grid, 기간당 한 투자자 1주 매수, 직전 quote가 상태(§5.2).
4. 반례/처벌 — $5→$4 undercut은 즉시 +$0.13이지만 1기간 continuation gap −$0.35(Table 3).
5. 증거와 한계 — 기준 RS 1.72, `Δv` 0→8에서 RS 2.35→0.79이나 실데이터·재고·양방향 호가는 없음(Figure 8, Table 5).
6. 현재 판단 — adverse selection의 규율 효과는 모형 안에서 지지되지만 실제 LOB로의 이전은 미해결.

## 하네스 기록

- 기준선: 원문 전체 독해 뒤 발표·만화를 제작.
- 불변 게이트: 결정적 validator, 360/390/768/1440 실브라우저, DOM 수·overflow·console/page error, Pages 200.
- 도메인 게이트: catalog 중복, 수치·표 번호 대조, 결과/해석/한계 분리, 의문·반증 검증, 정본 캐릭터 기반 컷별 무문자 이미지.
- 최초 후보 초안은 더 최신인 시장조성 논문을 확인한 즉시 폐기했고, 최종 산출물에는 `arxiv:2612.07868`만 남긴다.

## 이미지 생성 경로 기록

- 정본 입력: `/data/data/com.termux/files/home/.openclaw/media/reference-market-lab-v1.webp` (SHA-256 `d02a805096387deca310ea04546d334e48328f618bcc4dedc6f72f4f5e342f55`).
- 생성 출력: `battle-2026-12-08-panel-01---e4534b21-4a46-4c5d-b12f-721abe23376f.webp`
- 생성 출력: `battle-2026-12-08-panel-02---54b5d6ea-0471-4f90-be97-fedd4854b609.webp`
- 생성 출력: `battle-2026-12-08-panel-03---f00a9c7c-9c43-42bb-b28a-8b454d2612d5.webp`
- 생성 출력: `battle-2026-12-08-panel-04---d1e8ee26-42c9-475c-b170-1deb36519e2f.webp`
- 생성 출력: `battle-2026-12-08-panel-05---72a7a5a5-1019-4840-9059-f38aaaaf9fd1.webp`
- 생성 출력: `battle-2026-12-08-panel-06---b8a11bf7-74b1-4a6f-bf71-20cf944c6719.webp`
- 각 출력은 반환된 정확한 경로에서 즉시 `panels/panel-XX.webp`로 복사했다. 정본과 6컷 contact sheet를 직접 비교해 푸·올빼미의 주색·의상·식별점을 확인했으며, 수치·대사·출처는 원화가 아닌 HTML로만 조판했다.
