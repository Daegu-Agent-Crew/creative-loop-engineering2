# Gates — CLE2-39 Phase 1

OWNS: tutorials/ai-hill-delivery/**, .github/workflows/cle2-39-smoke.yml, tasks/CLE2-39/ai-game-tutorial/GATES.md, tasks/CLE2-39/ai-game-tutorial/STATUS.md, tasks/CLE2-39/ai-game-tutorial/TESTS.md

Scope: 한국어 11단계 실습과 실제 플레이 가능한 「언덕 너머 배달」의 Phase 1 공개 후보.

- [ ] G1: 게임은 시작·주행·성공/실패·재시작을 지원하고 네 변형을 같은 코어에서 선택할 수 있다.
  CHECK: node tutorials/ai-hill-delivery/tests/check.mjs
  EXPECT: CLE2-39 static checks passed
  EVIDENCE: pending

- [ ] G2: 튜토리얼 11단계 각각에 학습자 선택, AI 작업, 검증, 보관 산출물이 있다.
  CHECK: node tutorials/ai-hill-delivery/tests/check.mjs
  EXPECT: CLE2-39 static checks passed
  EVIDENCE: pending

- [x] G3: 데스크톱·모바일 실브라우저에서 핵심 흐름과 조작·콘솔을 확인한다.
  EVIDENCE: GitHub Actions https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/49318158092 — L2 스크립트 성공, 콘솔·요청 오류 없음. 전 키·전 물리값 조합은 범위 밖.

- [x] G4: 실제 게임 화면 스크린샷과 공개 PR 링크가 있다.
  EVIDENCE: PR https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/pull/219 ; 데스크톱·모바일 화면 https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/49318158092/artifacts/16768372323
