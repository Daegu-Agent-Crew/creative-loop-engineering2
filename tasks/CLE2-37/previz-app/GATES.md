# Gates: CLE2-37 browser previz prototype

OWNS: previz/**, tasks/CLE2-37/previz-app/**

Scope: A one-page, phone-friendly scene editor that switches whitebox/voxel rendering and round-trips scene JSON.

- [ ] G1: A browser renders the scene in whitebox and voxel styles without page errors.
  EVIDENCE: 2D fallback L2 errors 0 only; full 3D rendering awaits a working WebGL2 browser.

- [ ] G2: A user can add, select, move, resize, and delete a primitive and orbit the camera.
  EVIDENCE: automated DOM smoke proved add/change/delete; 3D camera orbit and touch remain unverified.

- [x] G3: Exported scene JSON can be imported to reproduce the same scene; malformed input is rejected visibly.
  EVIDENCE: Moli browser smoke 2026-12-10 exported changed X=4, deleted, reimported four objects; malformed JSON showed an error.

- [ ] G4: The static page can be served from Termux and used in a phone-sized browser viewport.
  EVIDENCE: HTTP 200 from Termux server and 390px Moli screenshot; physical Android touch remains unverified.
