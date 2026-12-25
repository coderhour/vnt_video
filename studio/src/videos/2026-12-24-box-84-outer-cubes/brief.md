# Build brief: 2026-12-24-box-84-outer-cubes

Question `amc_practice_amc8_mock_test_template:c2-610`. Answer **8** (choice E, index 4). Variant (4 × 5 × n, 138 surface cubes) answer **9**.
Parent: none (NEAR). Voxel drawing: `2026-12-21-three-tunnel-cube/Composition.tsx`.

Prompt (verbatim): "A solid box \(3\) by \(4\) by \(n\) is built from unit cubes. Exactly \(84\) of the cubes are on the surface of the box. What is \(n\)?"
Choices, in this order: A \(4\) · B \(5\) · C \(6\) · D \(7\) · E \(8\)

## Rules for every scene
Badge "AMC 8-style · Level 4". `narration.json` and `verify.py` are the contract. Lines (L1…) are 1-based inside a scene.
New numbers appear on the line that says them. Numbers ≥ 48 px, traps #ef4343, correct #21c45d. Surface cubes blue, hidden cubes violet #7b61ff.
try1 / try2: question card + figure + `<Countdown seconds={5}>`; the variant card has no choices.

## Figure
Iso box: 3 across, 4 down, length n going back to the right. Label the edges "3", "4", "n".
**Before the pause (intro to try1), OFF-scale:** grid lines on the 3 × 4 front only; the long faces are plain, without cube lines (nobody can
count n), with a zigzag break mark. Draw the n edge 5.3 cube edges long (nearest choice 5, never 8; asserted in verify.py). Corner note "not to scale".
Solution scenes: separate slices with a "…" gap between them; 8 slices may be drawn only from sol1-total L4 on.
Variant: same style, front 4 × 5 (4 across, 5 down), n edge 5.3 cube edges, break mark, no cube lines on the long faces.

## Scenes
- intro: box spins slowly, "n = ?" along the length.
- question L2: labels 3, 4, n; L3: chip "84 on the surface"; L4: choice row.
- asked L1: a small sample 3 × 3 × 3 cube, one corner cube glows "surface"; L2: its center cube glows violet, "hidden".
- sol1-ends L1: the box fans into slices (first, second, "…", last). L2: one slice 3 × 4, "12", "n slices". L3: the two end slices fully blue. L4: `12 + 12 = 24`.
- sol1-middle L1: one middle slice, ring of cubes blue, two cubes in the middle violet. L2: ring peels off, 3 → 1, 4 → 2. L3: `1 × 2 = 2`, `12 − 2 = 10`.
- sol1-total L1: `84 − 24 = 60`. L2: `60 ÷ 10 = 6`. L3: `6 + 2`, "n = ?". L4: `n = 8`, choice E green, all 8 slices close up (reveal, chime).
- sol2 L2: `3 × 4 × n = 12n`. L3: shell turns to glass, violet inner box; arrows "−1" at both ends of each side.
  L4: `1 × 2 × (n − 2) = 2n − 4`. L5: `12n − 2n = 10n`, then "+4 back" and `12n − (2n − 4) = 10n + 4` on a new row. L6: `10n + 4 = 84`, `10n = 80`, `n = 8`. L7: `96 − 12 = 84`. L8: chip "one equation".
- traps: chip per line, red. L1 D `12n = 84`. L2 `84 − 10 = 74`. L3 C "6 middle slices", the two ends flash. L4 A `44`, B `54`.
- variant: card + figure. variant-answer L1 `4 × 5 = 20`, `20 + 20 = 40`. L2: 4 → 2, 5 → 3, `2 × 3 = 6`. L3 `20 − 6 = 14`.
  L4 `138 − 40 = 98`, `98 ÷ 14 = 7`. L5 `7 + 2`. L6 `n = 9`.
- recap L1: glass box with the violet box inside. L2: ends + rings. L3: a loaf of bread; SignOff "See you soon!".

## Traps
- D 7: 12n = 84, hidden cubes forgotten (bank note). A box 7 long has 74 surface cubes.
- C 6: "what you'd get if" only the 6 middle slices are counted, without the ends. A box 6 long has 64.
- A 4, B 5: no natural slip; shown to give only 44 and 54.

## Not on screen early
8 before sol1-total L4 (choice row excepted); hidden cubes, 10, 24 before the pause; 9 before variant-answer L6.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook: "Measure This Box" + the off-scale box with the edges 3, 4, "?", no cube lines along the length. No 84-count shortcut, no hidden box.
