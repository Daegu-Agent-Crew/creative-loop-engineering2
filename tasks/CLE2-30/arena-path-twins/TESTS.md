# TESTS — 아레나 실행 경로 중복 판정 (#157)

## 검증 기준
| # | 테스트 항목 | 방법 | 기대 결과 | 통과 |
|---|------------|------|-----------|------|
| 1 | 설명 차이 무시 | `node --test hackathon/09-agent-arena/test/path-identity.test.mjs` | 같은 실행은 path twins, 다른 설정은 config twins 아님 | ✅ |
| 2 | 실행 차이 보존 | 동일 테스트 | 체결 또는 자산 곡선 차이는 다른 경로 | ✅ |
| 3 | 11/20 원장·집계 정합성 | `node hackathon/09-agent-arena/test/check-2026-11-20.mjs` | 경기 4/5, 시즌 각 26, 상대 path twins | ✅ |
| 4 | 기존 엔진 회귀 | `node hackathon/09-agent-arena/test/engine.test.mjs` | PASS | ✅ |
| 5 | PR CI | GitHub Actions 실행 결과 | 관련 검사 통과 | ⬜ |

## 검증 결과
- **검증 일자**: 2026-12-09
- **검증자**: 대구루
- **결과**: 부분 통과 (로컬 판정·원장·엔진 검사 통과, CI 대기)
- **근거 링크**: https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/issues/157

## 비고
기존 `why` 차이로 5/5라고 기록된 값을 4/5로 정정한다. 과거 경기 전체 재판정은 이번 범위에 포함하지 않는다.
