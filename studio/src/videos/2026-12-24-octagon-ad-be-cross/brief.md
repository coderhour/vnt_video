# Build brief: 2026-12-24-octagon-ad-be-cross

AMC 8-style, Level 4, question `amc_practice_amc8_mixed_template:c1-634`. Answer **45** (choice B, index 1). Variant answer **40**.
NEAR (new script). `narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "\(ABCDEFGH\) is a regular octagon. Diagonals \(AD\) and \(BE\) cross at \(X\). What is the value of \(x\)?" (the bank's figure marks angle AXB as x°.)
Choices: A 30, B 45, C 60, D 90, E 135.

## Not on screen before its line
- 45 anywhere (choice row aside) and ✓ on B: sol1-x L5. The green angles are 45 too: until sol2 L3 they carry NO number, only the green color.
- Never `360 ÷ 8`. sol1-x L4 shows `180 − 135 = ?`. 90: sol2 L3–L4, so no right-angle square at B in the figure before that. 135: sol1-corner L3. 40: variant-answer L5.
- Before the pause no angle numbers on the figure, only the arc marked x° at X.

## Figure
Bank SVG, y down: A (95.6, 257.5), B (187.5, 257.5), C (252.4, 192.6), D (252.4, 100.7), E (187.5, 35.8), F (95.6, 35.8), G (30.7, 100.7),
H (30.7, 192.6); AD and BE cross at X (187.5, 165.6). Scale ×2.8. It must stay regular; it has no lengths. The point is capital X, the angle is x°.
Shape ABCD violet, shape BCDE teal, the angles BAD and CBE green, angle AXB amber. Variant: regular 9-gon, AB at the bottom, letters counterclockwise.

## Scenes
- intro: octagon draws on, then AD and BE; "?" at X. question: L1 octagon, L2 diagonals + X, L3 arc x°, L4 choice row, L5 name.
- asked: L1 sides, then corners pulse; L2 triangle AXB fills lightly, arc x° pulses. try1 / try2: PauseCard.
- sol1-corner: L1 "?" arc at B; L2 five lines from A, 6 triangles counted; L3 `6 × 180 = 1080`, `1080 ÷ 8 = 135`.
- sol1-copy: L1 shape ABCD fills violet, sides AB, BC, CD pulse, then AD; L2 a ghost of ABCD turns one step around the octagon's center (A→B, B→C, C→D, D→E)
  and lands on BCDE, teal; L3 arc BAD and arc CBE light up, a thin link between them; L4 both turn green, no number.
- sol1-x: L1 triangle AXB, green arc at A; L2 corner ABC `135°`, its part CBE green, the rest is angle ABX; L3 a bar: `green + (135 − green)`, the greens fly out,
  `= 135`; L4 `180 − 135 = ?`; L5 `45°` + ✓ B, chime.
- sol2: L1 shape ABCD, `360`; L2 `135 + 135 = 270` at B and C; L3 `360 − 270 = 90`, mirror line of ABCD, `45°` at A and D; L4 `45°` at CBE, `135 − 45 = 90` at ABE;
  L5 `180 − 45 − 90 = 45`; L6 tip card.
- traps: a card per choice with its angle lit; L3 three equal arcs crossed out, `90°` at B; L4 `30 + 45 + 90 = 165`, not 180.
- variant: 9-gon with AD, BE, X, "?". variant-answer: L1 `7 × 180 = 1260`, `1260 ÷ 9 = 140`; L2 the copy turns again, green arcs; L3 greens cancel, `= 140`;
  L4 `180 − 140 = ?`; L5 `40°`, chime.
- recap: L1 the ghost copy turns once more, card "same shape → same angle → cancel"; L2 10-gon with AD, BE, no number, then SignOff "Keep hunting for copies!".

## Traps
- 135 (E): the octagon's corner. 90 (D): angle ABE. 60 (C): triangle AXB taken as equal-angled.
- 30 (A): no natural slip; with 45 and 90 the triangle would total 165.

## Thumb
Hook "How Big Is x?" (chip "AMC 8 Practice"). Figure: the octagon with AD, BE and a red "x°" arc in AXB. No angle numbers, no green angles, no right-angle mark.

## As built
- sol1-corner: fan of 6 triangles with counter; `?` then `135°` at B. sol1-x: the 135° corner arc (black) with the green CBE and blue rest arc; rows `∠XAB = ■`, `∠ABX = 135° − ■`, then `■ + (135° − ■)` cancels; no bar and no 135° on the figure.
- sol2: right-angle square at B instead of a `90°` label (the triangle is too small for three labels), named by the row `∠ABE = 135° − 45° = 90°`; the mirror line fades at L3. traps: head chip struck (the equations are true); card C tag "one angle is 90°", card A tag "= 165°, not 180°".
- Variant and recap 9-gon / 10-gon drawn at R 275 (letters clear of the chapter pill). Thumb: no X point, red `x°` arc only.
