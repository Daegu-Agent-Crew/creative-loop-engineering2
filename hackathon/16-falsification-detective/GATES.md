# Gates: 푸른 석류석 반증 탐정 개편

OWNS: hackathon/16-falsification-detective/**

Scope: 「푸른 석류석」을 출처로 밝힌 친근한 각색 이야기와, 모바일에서 읽고 조작하기 쉬운 반증 추리 게임.

- [x] G1: 원작 출처와 게임용 각색 범위를 명시하고, 사건·단서·결론이 같은 이야기를 이룬다.
  CHECK: node check.mjs static
  EXPECT: STATIC PASS
  EVIDENCE: automatic-evidence=v1; definition-sha256=cde54baf156bc54ed8922e7fbcaaace237ee5ce4282d8f78b7880283fa3edc39; exit=0; EXPECT=matched; output-sha256=1a153e2b8fa5fb17a95a1360d6dcfbd9a84bbc311d1478d3a542b076fcebf144; output-bytes=12; shell=/bin/sh; cwd=/data/data/com.termux/files/home/.openclaw/workspace/creative-loop-engineering2/hackathon/16-falsification-detective; path=5e9655dc55fd/8 entries

- [x] G2: 세 가설을 시험할 수 있고, 결정적 증거가 두 가설만 반증하며, 다시 시작이 된다.
  CHECK: node check.mjs interaction
  EXPECT: INTERACTION PASS
  EVIDENCE: automatic-evidence=v1; definition-sha256=2c9f8fd1921ba223904486a0c2ce577ea1f7750c07db2fb08ec33eef4991c328; exit=0; EXPECT=matched; output-sha256=3ba97d3b72c1e477e5c33bbc35612e062fbd0de806761ecb33277c8274b32b6a; output-bytes=17; shell=/bin/sh; cwd=/data/data/com.termux/files/home/.openclaw/workspace/creative-loop-engineering2/hackathon/16-falsification-detective; path=5e9655dc55fd/8 entries

- [x] G3: 좁은 화면의 단일 열·큰 조작 버튼·명료한 다음 행동·키보드 포커스가 제공된다 (L1).
  CHECK: node check.mjs mobile
  EXPECT: MOBILE L1 PASS
  EVIDENCE: automatic-evidence=v1; definition-sha256=29337d89dafa4ff6703b9ea3ebfc66402edec81c56da1dd822f5cc631eb68a24; exit=0; EXPECT=matched; output-sha256=1f4730dea95155cbb4cef4b769cac9f9207ab072083b169f89048728e248a7f2; output-bytes=15; shell=/bin/sh; cwd=/data/data/com.termux/files/home/.openclaw/workspace/creative-loop-engineering2/hackathon/16-falsification-detective; path=5e9655dc55fd/8 entries

- [x] G4: 배포 URL에서 새 이야기와 UI가 제공된다.
  EVIDENCE: 2026-12-09 11:09 KST, GitHub Pages build 2fc3458c3c981c69678ed8aebd0e6b22bd053d83 status=built; 공개 URL의 index.html·style.css·game.js 모두 HTTP 200이며 각각 '거위가 삼킨'·'.art-frame'·'제임스 라이더' 포함.
