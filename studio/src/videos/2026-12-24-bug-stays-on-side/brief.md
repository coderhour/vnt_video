# Build brief: 2026-12-24-bug-stays-on-side

Question `amc_practice_amc8_mock_test_template:c2-576` (level 5). Answer **42** (choice **B**, index 1). Variant (to (6, 3)) answer **48**.
Parent: `2026-11-19-paths-under-diagonal` (TWIN, the same path count; other choices, another letter). `narration.json` and `verify.py` are the contract.
Line numbers are 1-based (`at()` is 0-based). Copy the parent's `lat.tsx`, `bits.tsx`, `parts.tsx`. Numbers ≥ 48 px, stage above y ≈ 860.

Prompt (verbatim): "A bug walks from \((0,0)\) to \((5,5)\). Each step moves it \(1\) unit right or \(1\) unit up. It is never allowed to be above the line \(y = x\), though it may touch it. How many different paths can it take?"
Choices: A 14, B 42, C 126, D 132, E 252. No bank figure.

## Big changes from the parent
- `CHOICES = ['14', '42', '126', '132', '252']`, correct one is **B** (parent: 14, 32, 42, 126, 252 and C). Check every `ok=` index and trap letter.
- A small round bug (dot with legs and feelers, dark ink, no face) walks the paths, one dot at a time, never diagonally.
- No secret-twin hint in the intro. No trap about 32 / doubling. New trap card for 132.
- New variant, solved with the table (parent: (6, 4) with the mirror).

## Not on screen too early
- Before the pause: lattice, line, shaded "off limits" half, two sample paths. No table numbers, no running count, no dashed line.
- 42 and ✓ on B: the table badge at (5, 4) stays "14 + 28" until sol1-fill L6; then (5, 4) and (5, 5) both show 42.
- 132: trap L2 only. Variant's 48: badge at (6, 3) stays "28 + 20" until variant-answer L5.

## Scenes
- **intro** (1): lattice with the line at frame 0; the bug at (0, 0), feelers wiggling; line glows on "one line", shaded half on "one rule", (5, 5) gets a "?".
- **question** (4): QCard + choices from L1. L2 corners pulse, a right and an up arrow. L3 line labelled `y = x`, bug touches it at (1, 1), shaded half "off limits". L4 chips pulse as read.
- **asked** (3), **try1**: parent (same two sample paths, walked by the bug).
- **sol1-rule** (6): parent unchanged.
- **sol1-fill** (6): L1–L4 parent. L5 arrow from (5, 4) up to (5, 5), grey 0 at (4, 5). L6 both badges `42`, B ✓, chime at line END.
- **sol2-all** (4), **sol2-flip** (6), **sol2-count** (4): parent, same numbers (252, 210, 42). sol2-all L3 now says "first pick" (the first step picked, not the first up step in time).
- **traps** (5): L1 A 14: parent card, ring at (4, 4). L2 D 132, new: lattice grows one step (faint) to (6, 6), badge 132 there, tag "one point too far"; do NOT show the other new badges.
  L3–L4 C 126: parent's D card with the letter changed, `252 ÷ 2 = 126`, then `252 − 42 − 42 = 168`. L5 E 252: parent.
- **variant** (1): VarGrid with w = 6, h = 3, end point (6, 3), "6 right, 3 up", line up to (3, 3). **try2**: parent pause.
- **variant-answer** (5): `Tbl` on the 6 × 3 lattice, zeros above the line. L1 bottom row all 1s, row 1: `1 2 3 4 5 6` at x = 1…6. L2 row 2: `2 5 9 14 20` at x = 2…6. L3 row 3: `5 14 28` at x = 3…5.
  L4 `28 + 20`. L5 `48` at (6, 3), chime at END.
- **recap** (3): parent; L3 `<SignOff start={at(scene, 2, 0.1)} text="See you soon!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Don't Cross It!"** (last word red). Figure: lattice, green line, shaded half, the bug on a short green path that stops at (2, 1), "?" at the far corner.
Not the parent's figure (red path and its violet twin give the trick away). No numbers.

## As built (differences from the plan)
- All text ≥ 48 px, so try1 has the question card full width on top, a smaller lattice (u = 74) and the choices in two rows.
- sol1-fill L4: the `14 + 28` badge sits to the right of (5, 4); L5 shows "?" at (5, 5) until L6. Same for `28 + 20` in variant-answer.
- traps L1: no diagonal arrow (the bug never moves diagonally). L4 strikes "half of all paths are good?", not the true `252 ÷ 2 = 126`.
- Timing comes from `words.json` (`cues` in `bits.tsx`; a missing phrase throws). Captions of question L3 and sol1-fill L2 have no-break spaces.
- asked also shows the five choices under the panel (added in review; rows moved up to fit).
