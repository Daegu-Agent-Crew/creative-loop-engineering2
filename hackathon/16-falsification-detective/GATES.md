# Gates: 반증 탐정 전면 재구축

OWNS: hackathon/16-falsification-detective/**

Scope: 모바일에서 실제로 플레이 가능한, 증거에 근거해 두 가설을 반증하고 살아남은 가설의 한계를 설명하는 단일 페이지 게임.

- [x] G1: HTML·JS가 파싱되고 접근 가능한 조작 요소가 있다.
  CHECK: node check.mjs static
  EXPECT: STATIC PASS
  EVIDENCE: automatic-evidence=v1; definition-sha256=cde54baf156bc54ed8922e7fbcaaace237ee5ce4282d8f78b7880283fa3edc39; exit=0; EXPECT=matched; output-sha256=1a153e2b8fa5fb17a95a1360d6dcfbd9a84bbc311d1478d3a542b076fcebf144; output-bytes=12; shell=/bin/sh; cwd=/data/data/com.termux/files/home/.openclaw/workspace/creative-loop-engineering2/hackathon/16-falsification-detective; path=93eef41afec1/8 entries

- [x] G2: DOM 상호작용에서 세 가설 모두 선택할 수 있고, 결정적 증거가 두 가설만 반증하며, 정답은 '입증'으로 과장되지 않는다.
  CHECK: node check.mjs interaction
  EXPECT: INTERACTION PASS
  EVIDENCE: automatic-evidence=v1; definition-sha256=2c9f8fd1921ba223904486a0c2ce577ea1f7750c07db2fb08ec33eef4991c328; exit=0; EXPECT=matched; output-sha256=3ba97d3b72c1e477e5c33bbc35612e062fbd0de806761ecb33277c8274b32b6a; output-bytes=17; shell=/bin/sh; cwd=/data/data/com.termux/files/home/.openclaw/workspace/creative-loop-engineering2/hackathon/16-falsification-detective; path=93eef41afec1/8 entries

- [x] G3: 재시작이 상태를 초기화하고 좁은 화면 대응 CSS가 있다 (정적·DOM 검증, L1).
  CHECK: node check.mjs mobile
  EXPECT: MOBILE L1 PASS
  EVIDENCE: automatic-evidence=v1; definition-sha256=29337d89dafa4ff6703b9ea3ebfc66402edec81c56da1dd822f5cc631eb68a24; exit=0; EXPECT=matched; output-sha256=1f4730dea95155cbb4cef4b769cac9f9207ab072083b169f89048728e248a7f2; output-bytes=15; shell=/bin/sh; cwd=/data/data/com.termux/files/home/.openclaw/workspace/creative-loop-engineering2/hackathon/16-falsification-detective; path=93eef41afec1/8 entries

- [x] G4: 배포 URL이 새 버전을 제공한다.
  EVIDENCE: 2026-12-09 10:43 KST, https://daegu-agent-crew.github.io/creative-loop-engineering2/hackathon/16-falsification-detective/ HTTP 200; 새 제목 '사라진 파일의 밤' 있음, 옛 제목 없음. GitHub Pages latest build=761e331b878a5c8b293b67c0dc8e4eeea3e25cd6, status=built.
