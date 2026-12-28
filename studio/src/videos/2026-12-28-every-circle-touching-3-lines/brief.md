# Build brief: 2026-12-28-every-circle-touching-3-lines

Question `amc_practice_amc10_mixed_template:c1-713` (AMC 10, level 4). Answer **D = 12** (index 3). Variant (20x + 21y = 420) answer **70**.
Parent (TWIN): `2026-12-22-four-circles-three-lines` (same lines, same four circles). Reuse its figure helper and the scenes sol1-where to sol2-cases.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "What is the sum of the radii of all circles that are tangent to all three lines \(x=0\), \(y=0\) and \(3x+4y=12\)?"
Choices: A \(7\), B \(9\), C \(10\), **D \(12\)**, E \(13\).

## What differs from the parent
- Choices (parent: 1, 6, 11, 12, 15) and every trap card. The correct letter is D in both.
- question: L2 is the real question (the parent's "is drawn" line is gone), 4 lines. asked L0 names A and B. sol2-setup has a new L4 ("Why five?").
- sol2-cases has 4 lines (no sum line); the sum moved to sol2-bonus L0, and "Pick this way" is now sol2-bonus L2.
- The variant is 20-21-29, not 5-12-13. traps has 4 lines, with no corner line. The sign-off is new.

## Figure (maths plane, y up, to scale; one helper `P(x, y)`)
O = (0, 0), A = (0, 3), B = (4, 0), AB = 5. Label only O, A, B.
| circle | center | r | touches x-axis | touches y-axis | touches AB | colour |
|---|---|---|---|---|---|---|
| inside | (1, 1) | 1 | (1, 0) | (0, 1) | (1.6, 1.8) | green `#0cc281` |
| across AB | (6, 6) | 6 | (6, 0) | (0, 6) | (2.4, 1.2) | purple `#7b61ff` |
| across OA (left) | (-2, 2) | 2 | (-2, 0) | (0, 2) | (-0.8, 3.6), beyond A | orange `#f59e0b` |
| across OB (below) | (3, -3) | 3 | (3, 0) | (0, -3) | (4.8, -0.6), beyond B | blue `#3b82f6` |
- Full view (intro, question, asked, sol1-where, sol1-answer, sol2, traps): u = 40 px, origin at screen (320, 590), visible x -4..12.5, y -6.5..12.5
  (screen x 160..820, y 90..850). Text and equations go in a right panel, x 900..1880.
- Draw all three as full lines across the box, not just the triangle; the slanted one runs from (-4, 6) to (12, -6). Triangle lightly filled mint, right-angle mark at O.
- Zoomed views: inside u = 150, origin (180, 700); big u = 56, origin (140, 780); left u = 90, origin (440, 620); low u = 75, origin (200, 330).
- Red is only for traps and crosses.

## Not on screen too early
- Before sol1-where L3 only the inside circle may show; L3 shows four "?" spots, not circles. Each outside circle first appears in its own solving scene.
- No radius value before its own solving line, no total 12 or tick on D before sol1-answer (the 12 in the line's equation is fine).
- Variant: no circles before variant-answer, no 70 before L5.

## Scenes
- **intro** (<= 8 s): three lines, triangle and the green circle from frame 0. L0 pulse the circle, big "How many circles touch all 3 lines?". L1 pill "Guess now!".
- **question**: L0 name line. L1 chips `x = 0`, `y = 0`, `3x + 4y = 12`, each line lights up as named (x = 0 is the VERTICAL axis). L2 the prompt as a card, plus a small "tangent = just touching" note. L3 choice row 7, 9, 10, 12, 13.
- **asked**: L0 label the axes, then dots A `(0, 3)` and B `(4, 0)`. L1 side labels 3 on OA, 4 on OB, 5 on AB.
- **try1**: pause card, figure with the inside circle only.
- **sol1-where**: L1 shade the seven pieces: triangle; three across a side; three corners (x < 0 and y < 0; x < 0 above the slanted line at A; y < 0 beyond the slanted line at B). L2 corner pieces get a cross; grey dashed circle center (-1.5, -1.5) r 1.5 touches both axes and misses the slanted line. L3 four "?" spots: inside, top right, left, below.
- **sol1-tools**: L0 a generic circle in a right corner, dashed r by r square, both touch points marked r from the corner. L1 an outside point with two tangent segments, equal tick marks.
- **sol1-inside**: L0 green circle, r marks. L1 `4 - r` from B and `3 - r` from A on the legs, with equal partners on AB. L2 `(4 - r) + (3 - r) = 5`, `7 - 2r = 5`, `r = 1`.
- **sol1-big**: L0 purple circle draws. L1 B to (r, 0): `r - 4`; A to (0, r): `r - 3`; partners on AB meet at (2.4, 1.2). L2 `(r - 4) + (r - 3) = 5`, `2r = 12`, `r = 6`.
- **sol1-left**: L0 orange circle. L1 A down to (0, r): `3 - r`. L2 B to (-r, 0): `4 + r`. L3 B to A to the touch point: `5 + (3 - r)`; `4 + r = 8 - r`, `2r = 4`, `r = 2`.
- **sol1-low**: L0 blue circle. L1 A down to (0, -r): `3 + r`. L2 A to B to the touch point: `5 + (4 - r)`. L3 `3 + r = 9 - r`, `2r = 6`, `r = 3`.
- **sol1-answer**: full view, all four circles, `1 + 6 + 2 + 3 = 12`, answer badge D 12.
- **sol2-setup**: L1 dots at (r, r), (-r, r), (r, -r), (-r, -r) on dashed diagonals. L2 dashed perpendicular from a center to the slanted line, "= r". L3 `\dfrac{|3x + 4y - 12|}{5} = r`. L4 `\sqrt{3^2 + 4^2} = 5` beside the 5.
- **sol2-cases** (one row per line, its circles light up): L0 `(r, r): |7r - 12| = 5r`, then BOTH `7r - 12 = 5r -> r = 6` and `12 - 7r = 5r -> r = 1`. L1 `(-r, r): |r - 12| = 5r`, `12 - r = 5r`, `r = 2` (note: `r - 12 = 5r` gives a negative r). L2 `(r, -r): |-r - 12| = 5r`, `r + 12 = 5r`, `r = 3`. L3 `(-r, -r): 7r + 12 = 5r`, "no positive r", grey dashed circle crossed.
- **sol2-bonus**: L0 `1 + 6 + 2 + 3 = 12`, then `3 + 4 + 5 = 12` with the side labels pulsing. L1 card "Every right triangle: the 4 radii add up to the perimeter". L2 chip "Hard to draw? Use the distance formula".
- **traps** (one red card per line, with the figure): L0 A `1 + 6 = 7`, green and purple lit, dashed diagonal y = x, others greyed. L1 B `1 + 2 + 6 = 9`, blue greyed with a "?". L2 C `1 + 6 + 3 = 10`, orange greyed with a "?". L3 E `12 + 1 = 13`, green circle with a "counted x2" tag.
- **variant**: triangle O, A = (0, 20), B = (21, 0), full lines, no circles. L0 `x = 0`, `y = 0`, `20x + 21y = 420`. L1 "Sum of the radii?".
- **try2**: pause card with the variant figure.
- **variant-answer**: u = 7.5, origin (300, 620) fits all four circles; each draws on its own line.
  L0 sides 20 (OA), 21 (OB), 29 (AB) with `20^2 + 21^2 = 841 = 29^2`. L1 center (6, 6): `(21 - r) + (20 - r) = 29`, `r = 6`. L2 center (35, 35): `(r - 21) + (r - 20) = 29`, `r = 35`.
  L3 center (-14, 14): `21 + r = 29 + (20 - r)`, `r = 14`. L4 center (15, -15): `20 + r = 29 + (21 - r)`, `r = 15`. L5 `6 + 35 + 14 + 15 = 70 = 20 + 21 + 29`.
- **recap**: L0 four circles, "1 inside + 1 across each side". L1 "r from the corner + equal tangents". L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 7: only centers (r, r), so 1 + 6 (our reading) · B 9: circle below missing (our reading) · C 10: circle on the left missing (our reading) · E 13: inside circle counted twice (bank note).

## Thumb
Chip "AMC 10 Practice", hook **"Add the Radii"** ("Radii" red). Figure: the three full lines, the mint triangle and the green circle only, no outside circles, no "?" spots, no radius values, no 12.
Title: "Can You Find Every Tangent Circle? | AMC 10 Geometry" (no shared key word).

## As built
- Question card, tangent note and choice row show from the start of `question` (visible by frame 240); asked and both pauses repeat the question (+ choices on try1).
- Variant-answer: u = 6.6, origin (345, 590) so all four circles fit; each case is an equation row plus a coloured `r = …` row. sol1-big u = 48 (u = 56 clipped the circle).
- Traps: one red card per line with the chip struck (A 7, B 9, C 10, E 13) and its sum; a one-line red note below; ghost "?" on the missing circle; E gets a red ring and "counted ×2".
- Cases: one panel per line (fades at the next line); the extra `r − 12 = 5r gives r < 0` note follows the r = 2 row.
