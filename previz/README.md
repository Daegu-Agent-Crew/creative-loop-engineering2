# CLE2-37 장면 스케치 시제품

브라우저에서 상자·구·원기둥을 배치하고 화이트박스/복셀 표현을 바꾸며, 장면을 JSON으로 내보내거나 다시 읽는다. 빌드 도구와 라이선스 계정은 필요 없다. Three.js 0.170.0과 OrbitControls를 `vendor/`에 고정해 CDN 연결 없이 정적 서버에서 로드한다(원 라이선스: `vendor/LICENSE`).

Sculta 0.4.6으로 생성한 신호등 소품(`assets/sculta-beacon.glb`)을 3D 예시 장면에 표시한다. 생성 코드는 `assets/sculta-beacon.pipe`에 기록했다. GLTFLoader와 BufferGeometryUtils도 Three.js r170 버전을 로컬에 고정했으며 같은 `vendor/LICENSE`를 따른다. Sculta의 GLB 내보내기는 원본 Z-up 미터 좌표를 glTF Y-up으로 이미 변환한다. 예시 GLB는 편집 가능한 JSON 도형 수에 포함되지 않으며, WebGL2를 지원하지 않으면 표시하지 않는다.

게임 캐릭터 **센티넬-01**도 Sculta GLB(`assets/sentinel-01.glb`)로 추가했다. 머리·몸통·양팔·양다리·눈·장비를 포함한 37개의 이름 붙은 부품과 8개 재질로 구성한 하드서피스 탐사 로봇이다. 생성 코드는 `assets/sentinel-01.pipe`에 있고, `node previz/check-character.mjs`로 GLB 구조를 검사할 수 있다. `캐릭터 보기`로 카메라를 가까이 이동하고 `전체 장면`으로 돌아온다. 캐릭터와 신호등은 정적 예시 소품으로, JSON 도형 편집·저장 대상에는 포함되지 않는다.

## Termux에서 열기

저장소 루트에서 `python -m http.server 8767 --bind 0.0.0.0`을 실행한 뒤 같은 기기의 브라우저에서 `http://127.0.0.1:8767/previz/`을 연다. 다른 기기에서는 같은 Wi-Fi의 Termux 기기 IP로 접속한다. 공개 네트워크에서는 서버를 노출하지 않는다.

WebGL2가 정상인 브라우저는 Three.js 3D 뷰와 OrbitControls를 사용한다. WebGL2가 불완전한 검사 브라우저에서는 2D 대체 미리보기를 보여 주며 오른쪽 목록에서 물체를 편집할 수 있다. 대체 화면은 3D 렌더링 검증의 증거가 아니다.

## JSON 형식

`{"version":1,"objects":[{"id":"tower","name":"탑","kind":"box","position":[0,1,0],"size":[2,2,2]}]}`

도형은 `box`, `sphere`, `cylinder` 중 하나다. 좌표는 각 축 ±100, 크기는 각 축 0.5~12, 물체 수는 최대 40개다. 복셀 표현은 축당 최대 6칸으로 단순화한다. 불러오기에서 형식과 중복 ID를 검사하며 스크립트나 임의 속성은 받아들이지 않는다.
