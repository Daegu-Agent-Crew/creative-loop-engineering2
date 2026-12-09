# GOAL — 아레나 실행 경로 중복 판정 (#157)

## 목표
서로 다른 전략 설명·설정이 같은 경기 실행으로 이어지면 같은 경로로 판정하고, 설정 동일성과 실행 동일성을 구분한다.

## 선택 근거
- 지금 선택한 이유: 2026-11-20 경기에서 동일 체결·손익·자산 곡선이 `unique_path=true`로 기록되어 시즌 다양성 지표가 부풀려졌다.
- 중복 확인: [#143](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/issues/143)은 설정 변경의 활성화 범위이고, [#157](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/issues/157)은 실행 경로 판정 오류다.

## 성공 기준 (Definition of Done)
- [x] 11/20 경기에서 daeguru·daeguru2의 `path_twins`가 서로를 가리키고 `unique_path=false`이며, index의 경로 수가 4/5로 정정된다.
- [x] 시즌 `unique_paths`가 해당 두 전략에서 27→26으로 정정되고, 설정 동일성은 별도 `config_twins`로 기록된다.
- [x] 설명 문구가 달라도 같은 실행이면 중복, 체결·자산 곡선이 다르면 별개임을 독립 회귀 테스트와 CI로 확인한다.

## 범위
### 포함 (In Scope)
- 향후 공식 경기 기록기의 판정 로직, 11/20 경기 원장·index·season 정정

### 제외 (Out of Scope)
- 전략 후보 생성 규칙 변경, 다른 과거 경기 일괄 재판정, 실시간 경기 실행

## 관련 이슈
- GitHub Issue: [#157](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/issues/157)
- 상위 CLE2-ID: CLE2-30 ([#114](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/issues/114))

## 담당자
- 대구루
