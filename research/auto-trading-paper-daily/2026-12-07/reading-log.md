# 원문 완독 및 판단 로그 — 2026-12-07

## 원문 확보·전체 읽기 증거

- 논문: **Reinforcement Learning of Active Weights for Portfolio Optimization**
- 저자: Joshua Rosaler, Keiko Kimura, Hanyi Chen, Guanchao Feng, Dan Mbanga
- 식별자: `arxiv:2612.04137` (최초 게시 2026-12-02)
- 원문: https://arxiv.org/pdf/2612.04137
- PDF SHA-256: `1c2c824c3b2f0de4626261f5736f16ede5ad30f33940294fbb6f30cc870088a0`
- `pdfinfo`: 15 pages, 459,677 bytes, letter, PDF 1.7, encrypted=no
- `pdftotext -layout`: 865 lines, 9,648 words, 87,951 bytes, form-feed 15개. 1쪽부터 15쪽까지 순서대로 전부 읽음.

### 페이지별 확인

1. 초록·서론: 전체 비중 대신 benchmark 대비 active weight를 PPO가 출력하고 differential information ratio(DIR)를 보상으로 사용.
2. 관련 연구: total/active 방식과 기존 PPO·MVO 비교 범위.
3. RL·PPO 배경, active return·tracking error·information ratio 정의.
4. additive risk adjustment와 active MVO, 2 bps 선형 거래비용.
5. DIR 유도: rolling mean/second moment의 변화로 한 시점 보상을 근사.
6. 실험 설계: 11개 sector ETF, 월별 재조정, 2018-07-01~2026-09-25 OOS.
7. XLC·XLRE 상장 전 proxy backfill, SPY regression benchmark, turnover 5% cap.
8. PPO: 8년 rolling train, 6년 fit+2년 validation, window마다 3 seeds 평균, 67 features.
9. MVO: Ledoit-Wolf, exponential windows 후보와 Dinkelbach ratio optimization.
10. 결과 도입·Table 2: PPO/MVO/benchmark의 IR, active return, tracking error, total return.
11. Figure 1~3: 누적수익, 월 active return, 분포. PPO의 양(+) 월 비율 59%/56%.
12. Figure 4: XLK·XLE가 PPO active return의 가장 큰 양(+) 기여.
13. Figure 5·결론: momentum feature 중요도가 가장 크며 active 설계의 주장 범위 정리.
14. 향후 연구·참고문헌: options sub-policy, generative feature learning, 더 큰 universe는 미래 과제.
15. Appendix A: Dinkelbach algorithm의 조건과 반복 절차.

## 먼저 고정한 연구 메모

- **연구 질문:** 벤치마크 전체 비중이 아니라 벤치마크 대비 작은 기울기(active weights)만 학습시키면 RL이 benchmark와 active MVO를 OOS에서 이길 수 있는가?
- **방법:** 11개 미국 sector ETF, 월별 PPO, DIR reward, 3 seed weight average. cap-weighted SPY proxy와 equal-weighted benchmark 각각 실험.
- **데이터/시뮬레이션:** Yahoo Finance adjusted close, OOS 2018-07-01~2026-09-25 약 8년. 9 rolling evaluation windows, 8년 training lookback(6 fit+2 validation). XLC/XLRE 상장 전 구간은 구성종목 proxy로 backfill.
- **비교 기준선:** benchmark 자체, 같은 benchmark 대비 IR을 최적화한 active MVO. 양쪽 모두 월 turnover cap 5%, 2 bps 선형 거래비용.
- **핵심 수치:** Table 2 Panel A PPO net IR `0.692`, net active return `2.02%`; MVO `0.204`, `0.30%`. Panel B 실제 SPY 대비 PPO IR `0.587`, active return `1.87%`. Panel C equal-weight PPO IR `0.686`, active return `1.73%`; MVO `−0.098`, `−0.18%`. Figure 2 월 active return 양(+) 비율 59%(cap)·56%(equal).
- **저자가 주장한 범위:** 두 benchmark와 11개 sector ETF의 해당 OOS backtest에서 active PPO가 benchmark와 active MVO를 상회했다는 proof of concept.
- **증명하지 못한 범위:** 라이브 체결, 시장충격·비선형 슬리피지, 다른 국가·자산·더 큰 universe, 통계적 유의성, post-2026 frozen forward 성과, 특정 sector/국면을 뺀 강건성.

## 의문 후보 3개와 선택

1. **성과가 active-weight 설계 덕분인가, XLK·XLE와 momentum 국면 집중 덕분인가?** 중요성 높음 / 논문 단서 높음 / leave-one-sector-out로 반증 가능.
2. SPY proxy를 학습 benchmark로 쓴 것이 실제 SPY 대비 성과를 얼마나 부풀렸는가? 중요성 중간 / Table 2 A·B로 일부 답 가능 / exact-weight benchmark로 반증 가능.
3. 3개 seed 평균의 개선이 독립된 validation 밖에서도 재현되는가? 중요성 높음 / 단서 낮음 / 개별 seed·seed 수별 frozen test로 반증 가능.

선택: **1번**. Figure 4의 sector 기여와 Figure 5의 feature 중요도가 직접 충돌 단서를 주며, 제거 실험으로 명확히 반증할 수 있다.

## 답을 찾는 시도

- **논문 안의 단서:** Figure 4에서 XLK·XLE가 두 benchmark 모두 PPO gross active return의 최대 양(+) 기여. Figure 5에서는 short/long momentum이 큰 feature importance. 반면 Table 2의 net IR은 0.692이고 Figure 2의 월별 양(+) active return은 59%에 그침.
- **가능한 설명 A:** benchmark에서 작은 tilt만 배우는 구조와 DIR reward가 실제로 tracking-error 대비 초과수익을 효율적으로 만들었다.
- **가능한 설명 B:** 2018~2026의 기술·에너지 및 momentum 국면이 hand-crafted feature와 맞아 우연히 성과가 집중됐다.
- **현재 답:** active 설계가 유망하다는 증거는 있지만, sector·국면 집중을 제거한 강건성은 미해결. 이는 **중간 수준의 주관적 판단**이며 숫자형 확신도는 부여하지 않음.
- **답이 틀렸음을 보여줄 다음 검증:** 학습 절차를 고정하고 (a) XLK 또는 XLE를 하나씩 제외, (b) sector별 최대 active contribution 제한, (c) 2026-09-25 이후 frozen forward test를 실행한다. IR 우위가 유지되면 집중 설명은 약해지고, 사라지면 설계 자체의 일반성 주장은 약해진다. 이번 실행에서는 공개된 월별 weight/return 원자료가 없어 재계산하지 않았으며, 실행한 것처럼 쓰지 않는다.

## 6컷 콘티 대조

1. 문제 — full weights를 처음부터 학습하는 부담(초록·§1).
2. 아이디어 — benchmark+active tilt, DIR reward(§2.1·§4).
3. 가정 — 월별 재조정, 5% turnover cap, 2 bps 비용(§5·Table 2 주석).
4. 반례 — SPY proxy 대비 IR 0.692가 실제 SPY 대비 0.587로 낮아짐(Table 2 A·B).
5. 증거와 한계 — 2.02% net active return이지만 live fill·시장충격 미검증(Table 2·§7.1).
6. 현재 판단 — 유망한 proof of concept, 집중 제거·frozen forward 전까지 일반화 미해결(Figure 4·5, 우리의 해석).

## 원화 입력·시각 비교 기록

- 실제 이미지 입력: `../characters/market-lab-v1.webp`와 동일한 SHA-256 `d02a805096387deca310ea04546d334e48328f618bcc4dedc6f72f4f5e342f55` 참조를 6회 모두 `image_generate`의 이미지 입력으로 전달.
- 생성 뒤 참조 원화와 컷 1~6을 직접 시각 비교함. 푸의 민트색 둥근 몸·검은 얼굴 화면·구형 안테나·금색 금고 바퀴, 올빼미의 갈색 깃털·원형 안경·초록 망토·금색 브로치가 6컷에서 유지됨.
- 6컷 모두 글자·숫자·말풍선·워터마크가 없는 것을 눈으로 확인. 대사와 숫자는 `comic.html`의 HTML 말풍선/본문에만 조판.
