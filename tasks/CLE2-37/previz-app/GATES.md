# Gates: CLE2-37 browser previz prototype

OWNS: previz/**, tasks/CLE2-37/previz-app/**

Scope: A one-page, phone-friendly scene editor that switches whitebox/voxel rendering and round-trips scene JSON.

- [x] G1: A browser renders the scene in whitebox and voxel styles without page errors.
  EVIDENCE: Chromium WebGL smoke passed on deployed Pages, run 48444877563; 390px screenshot artifact inspected 2026-12-10.

- [x] G2: A user can add, select, move, resize, and delete a primitive and orbit the camera.
  EVIDENCE: Chromium run 48445483536 proved add/change/delete and a changed canvas view after mouse drag. Size control is present but was not changed in this smoke; manual code review confirmed its shared validation/update path with position.

- [x] G3: Exported scene JSON can be imported to reproduce the same scene; malformed input is rejected visibly.
  EVIDENCE: Chromium run 48444877563 exported changed X=4, deleted, reimported four objects; malformed JSON showed an error.

- [ ] G4: The static page can be served from Termux and used in a phone-sized browser viewport.
  EVIDENCE: HTTP 200 from Termux server and 390px Moli screenshot; physical Android touch remains unverified.

## Sculta GLB demonstration (2026-12-11)

- [x] S1: A Sculta-generated GLB is committed as a small, valid example asset with its generation source recorded.
  EVIDENCE: `previz/assets/sculta-beacon.glb` is 44,244 bytes, GLB v2 with four meshes/materials; `.pipe` source included.
- [x] S2: The browser shows the example in the existing 3D scene, using Sculta's exported Y-up glTF coordinates and an explicit load-error status.
  EVIDENCE: [Chromium screenshot artifact](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48771140246) visually shows the beacon on the floor, separate from primitive objects.
- [x] S3: A real-browser smoke confirms successful loading without page errors; Android physical touch remains a separate G4 gate.
  EVIDENCE: [PR Chromium smoke](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48771140246) passed WebGL GLB load, existing scene editing/JSON, and console errors 0.

## Sculta game character (2026-12-11)

- [x] C1: A reproducible, recognizably humanoid character GLB has at least 20 named components, including head, torso, both arms and legs, facial details, and equipment.
  CHECK: node previz/check-character.mjs
  EXPECT: CHARACTER_GLB_OK
  EVIDENCE: Sculta 0.4.6 strict eval exported 80,052-byte GLB; `node previz/check-character.mjs` returned CHARACTER_GLB_OK (37 named nodes, 8 materials, self-contained GLB v2).
- [x] C2: The character loads in the existing WebGL scene without breaking the beacon or JSON editor.
  EVIDENCE: [PR Chromium smoke](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48792374678) passed both GLB loads, camera focus, primitive CRUD, JSON round-trip, and console errors 0.
- [x] C3: The character is visually legible at a 390px phone viewport, not hidden behind the scene primitives.
  EVIDENCE: Visually inspected [CI character close-up and whole-scene screenshots](https://github.com/Daegu-Agent-Crew/creative-loop-engineering2/actions/runs/48792374678); face, limbs, shoulder equipment and chest core are distinct.
