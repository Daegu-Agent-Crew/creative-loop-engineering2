# Gates: CLE2 requirements #155 and #162

Scope: Make the research archive auditable and the hackathon completion claim consistent with its evidence.

- [x] G1: Research figures have an inspectable source list, a stated coding rule, and numerator/denominator.
  CHECK: node scripts/check-selected-requirements.mjs research
  EXPECT: research evidence check passed
  EVIDENCE: 2026-12-09 — 49/49 source files confirmed in team-memory origin/main; CSV has card IDs, source links and six flags. CHECK passed.
- [x] G2: Each funding roadmap step links to its current evidence or next-action issue.
  CHECK: node scripts/check-selected-requirements.mjs roadmap
  EXPECT: roadmap evidence check passed
  EVIDENCE: 2026-12-09 — four linked steps; PR #150 verified OPEN. CHECK passed.
- [x] G3: A gate checker rejects evidence/checklist mismatch and confirms the hackathon hub claim against the gate ledger.
  CHECK: node scripts/check-hackathon-gates.mjs
  EXPECT: hackathon gates check passed
  EVIDENCE: 2026-12-09 — positive and negative controls passed; 11-carry-explorer 5/5 and L2 evidence match hub. CHECK passed.
- [x] G4: The changed public pages load in a real browser without console errors.
  EVIDENCE: 2026-12-09 — local L2 research/daeguru2/ and hackathon/ both HTTP 200, errors 0.
