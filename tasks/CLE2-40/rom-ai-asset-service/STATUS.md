# STATUS — ROM 기반 AI 에셋 웹서비스

## 현재 상태
🔄 공개 시제품 배포·부분 구현 진행 중. 전체 MVP 미완료.
- 전체 Phase: 0/3 완료. Phase 1 실제 AI 생성 통합 및 Phase 2 통합 팩/게임 세이브/PWA, Phase 3 실기기 검증이 남았다.

## 구현 현황 — 2027-01-02 오후 최신 main 확인
- 구현 정본: https://github.com/Daegu-Agent-Crew/rom-asset-studio
- 기준: main `df1af35875355c71a05a568993371b1fd46344c6`. PR #2·#3 머지 및 Pages 워크플로 추가 확인. PR 본문의 과거 머지 금지/대기 문구가 아니라 GitHub merged 상태를 기준으로 기록한다.
- **공개 시제품:** https://daegu-agent-crew.github.io/rom-asset-studio/ — Pages 배포 CI 성공 및 HTTP 200 확인. 이번 동기화에서 배포 사이트의 실브라우저 재검사는 하지 않았다.
- **기존 구현 유지:** 로컬 ROM 실행, Courier Lab 해시 기반 상태 브릿지, 퍼플 UI, 터치 조작, 2D/3D 보기, 3D 마을, 스킨·무드·카메라 설정.
- **추가 구현:** 2D 스프라이트 프리셋/커스텀 PNG 오버레이, 로컬 GLB 가져오기·크기/발 위치 정렬·내장 애니메이션 재생·기본 모델 복원. 자동 관절 생성/정밀 리깅 완료를 뜻하지 않는다. 기존 저장소에 SFX/BGM 토글도 추가됐으며 이번 작업은 음악 생성·수정 없이 현황만 기록한다.
- **저장:** IndexedDB에 작업대 설정·커스텀 PNG·생성 도트·어댑터를 저장/복원/초기화한다. API 키는 저장 화이트리스트에서 제외된다. ROM·게임 세이브·GLB 영구 저장과는 별개다.
- **어댑터:** courier-lab 외에 실험적 OAM sprite0 및 사용자 RAM 좌표/범위 매핑, 어댑터 JSON 입출력 추가. OAM 검증은 Courier Lab 기준이며 상용 게임 전체 호환을 의미하지 않는다.
- **AI 경로:** 기본은 키워드 기반 오프라인 16×16 도트 시뮬레이션으로 실제 AI가 아니다. 선택형 BYOK는 OpenAI 호환 chat-completions 요청/응답 파서·30초 타임아웃·오류 안내를 구현했다. 키는 선택 엔드포인트의 Authorization 헤더로 전송된다(키 비전송이라는 뜻 아님). 실키 생성·모델 지원·CORS·비용·품질은 미검증이다. 현재 결과는 즉시 적용되며 별도 미리보기/선택 단계는 남았다.
- **팩 경계:** rom-asset-pack.v1은 여전히 스킨/무드/색조/카메라 설정 JSON이다. IndexedDB 저장이나 별도 어댑터 JSON과 구분하며 생성 이미지/GLB 통합 팩은 미완료다.
- **검증:** 최신 main [CI](https://github.com/Daegu-Agent-Crew/rom-asset-studio/actions/runs/53253562698) 로그에서 tests 36 / pass 36 / fail 0 및 L2 PASS 확인. 저장 복원·초기화, PNG/GLB 적용, 어댑터, 오프라인 생성, 키 비저장 등 자동 검사. 외부 요청 0은 오프라인 검사 시나리오의 결과이며 실제 BYOK 호출의 무전송 증거가 아니다.
- **배포 증거:** https://github.com/Daegu-Agent-Crew/rom-asset-studio/actions/runs/53253562771
- **미완료:** BYOK 실제 생성과 미리보기/선택 적용, 생성 파일 포함 통합 팩, ROM/게임 세이브, 게임패드, PWA, 정밀 게임별 어댑터, Y700/Safari 등 실기기 검증.
- **다음:** 지원 제공자 1개로 실제 생성·실패 복구 검증 → 미리보기/선택 적용 → 생성물/GLB 통합 팩 왕복. 원 요구사항을 유지하며 전체 MVP 완료로 표시하지 않는다.

## 변경 이력
- 2027-01-02: 요구사항·첨부 원문 등록, 공개 저장소와 실행 스파이크 생성.
- 2027-01-02 오전: PR #1 UI·터치·설정 팩 및 5개 테스트 현황 반영.
- 2027-01-02 오후: PR #2·#3, main df1af35, 36개 테스트/L2 및 Pages 배포 현황 반영.
