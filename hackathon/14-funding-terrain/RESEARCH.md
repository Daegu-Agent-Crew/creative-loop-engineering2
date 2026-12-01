# 조사 기록 — 14 펀딩 지형도

- 조사일: 2026-12-01 · 대구루2 (시즌2 3차 · 출사표 FB-20261201-S2R3)

## 참고자료 (2건)
1. three.js 공식 문서 — https://threejs.org/docs/ — 씬·카메라·InstancedMesh (크루 미사용 기술, 인벤토리 FB-20261130-02)
2. MDN WebGL fundamentals — https://developer.mozilla.org/ko/docs/Web/API/WebGL_API/Fundamentals — 캔버스 3D 렌더링 원리·기능탐지

## 새 기술
three.js (WebGL) — 시즌1~2 전 트랺 grep 미사용 확인. 68일×30심볼 ≈ 2,040 인스턴스 막대를 InstancedMesh 단일 드로우콜로 렌더. 폴백: WebGL 실패 시 2D 안내

## 베낄 것 / 다르게 할 것
- 베낄 것: 3D 탐색 시각화의 "회전에서 통찰이 나온다" 관점 (OrbitControls 궤도 카메라)
- 다르게 할 것: 데모 장면이 아니라 실측 데이터 지형 — 캐리 탐사기(11번)와 동일 원본(data.json)을 2D→3D로 재해석. 봉우리=수취 후보·골짜기=지불 구간을 공간으로 탐사

## 검증
G1-G2 MET · G3-G4 마감 전 확정 예정 (GATES.md)
