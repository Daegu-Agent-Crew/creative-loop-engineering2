# 이미지 생성 로그

- 참조 시트: `source/future-characters-2026-12-27.png`를 실제 이미지 입력으로 사용한다.
- 선택 인물: 두레새 한 명. 다른 인물과 글자·숫자·말풍선은 원화에 넣지 않는다.
- 컷마다 4:3 무문자 이미지 1장을 별도 생성하고, 도구가 반환한 정확한 경로를 즉시 `panels-story/panel-XX.webp`로 복사한다.

- 01: `/data/data/com.termux/files/home/.openclaw/media/tool-image-generation/propamm-panel-01---e776b599-f85b-4f9e-affc-0dc4b3dae1dc.webp` → `panels-story/panel-01.webp`, SHA-256 `75cee4fda7c37872effe74bcc51772e943ea5f1cb324d6f50c5751af696f6e18`.
- 02: `/data/data/com.termux/files/home/.openclaw/media/tool-image-generation/propamm-panel-02---9d0607b0-48ce-4da7-b768-2ef554938c68.webp` → `panels-story/panel-02.webp`, SHA-256 `5eaffffdc8a109d99b334c3daabf4f1c51cf8274c05ce9ab72ad70a48bf56e1e`.
- 03: `/data/data/com.termux/files/home/.openclaw/media/tool-image-generation/propamm-panel-03---8a0415c5-590a-4531-b848-ae6c3a2b2913.webp` → `panels-story/panel-03.webp`, SHA-256 `4a6ab54f063a7764c2da341cf80b07b50fd253b2fc68f9ae0a0d0063d4830df5`.
- 04: `/data/data/com.termux/files/home/.openclaw/media/tool-image-generation/propamm-panel-04---0fc7d8f4-1046-4dea-87fb-17735149feac.webp` → `panels-story/panel-04.webp`, SHA-256 `5cb47f243ff9c9645f098942dd0a567da369fa720baf90335864e111c3469e9d`.
- 05: `/data/data/com.termux/files/home/.openclaw/media/tool-image-generation/propamm-panel-05---ad3143fd-de14-4063-857a-4ba11311b679.webp` → `panels-story/panel-05.webp`, SHA-256 `79e63b7c67fd279b6242f67efd5876d9f0c4af12a3b1f67f2df18eba97f58941`.
- 06: `/data/data/com.termux/files/home/.openclaw/media/tool-image-generation/propamm-panel-06---3655dc59-39ba-46aa-a12b-63af65b2bdd8.webp` → `panels-story/panel-06.webp`, SHA-256 `e8ef846b32b09726675c2b36ce72c9ab49642efdbce66f87b1351298c5feba72`.

## 후처리

- 03·04는 생성기가 16:9로 반환해 장면을 자르지 않고 1536×1024의 위·아래 여백을 더했다. 최종 SHA-256은 03 `12ec926813cf31ed9a42a3ed487880cde5efd114aa0ff7c7ba758efce70101d1`, 04 `2438b2fafbd330999df8b00956e35dbe00d6ef636e6fa6a86573b2f61da856fa`다.
- 여섯 컷을 2열×3행으로 모은 `comic-art.webp`의 SHA-256은 `448af4faf85da8d62f2a54147ffa3a765756fa7ca72b142bc3b868494dcdd10f`다. HTML은 이 합본을 쓰지 않고 컷별 원화 6장을 쓴다.
- 참조 시트와 합본을 직접 비교했다. 여섯 컷 모두 두레새 한 명만 등장하며, 주걱 모양 옥수수색 부리·물총새빛 몸·짙은 청록 발·눈 아래 곡선이 유지됐다. 환경·행동·감정은 컷마다 달랐고, OCR 글자 검출은 0건이었다.
