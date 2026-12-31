# 2026-12-24-quilt-patch-pecd (scene brief)

Question `amc_practice_amc8_mixed_template:c1-712` (AMC 8-style, level 4). Relation to parent: TWIN, `2026-11-29-corner-to-midpoint-cut`.
Answer: **60** (index 4, choice E). Variant answer: **75**.
Prompt (verbatim): Square \(ABCD\) has side \(12\). Point \(E\) is the midpoint of \(BC\), and \(AE\) meets the diagonal \(BD\) at \(P\). What is the area of the shaded region \(PECD\)?
Choices, in order: 36, 48, 50, 54, 60. Show them as chips WITHOUT letters A-E: those letters name points here.

## Figure
Points in units, y up: A(0,0), B(12,0), C(12,12), D(0,12), E(12,6), P(8,4).
Until the pause ends (intro, question, asked, try1) draw it OFF scale, heights x 0.88; px, y down:
A (260, 780), B (788, 780), C (788, 315), D (260, 315), E (788, 548), P (612, 625).
Only one length label before the pause: 12 on side AB. Used as a ruler it gives 52.8, nearest 54. (Asserted in verify.py.) Tag the prompt card "not drawn to scale".
From sol1 on, draw it to scale; px: A (260, 780), B (788, 780), C (788, 252), D (260, 252), E (788, 516), P (612, 604).
Resize freely, keep the proportions; captions own the bottom of the frame. Variant figure, units: A(0,0) B(18,0) C(18,10) D(0,10) E(18,5) P(12,10/3); heights x 0.88 until its pause ends, to scale in variant-answer.

## Scenes (L = line number in the scene, from 1)
- Sibling 2026-12-24-square-two-cuts-pmcd has the same figure with M for E. Keep this one distinct: quilt look (light stitch dashes on the outer edge only), patch in green, distances instead of thirds on BD.
- intro: square with stitched edge, PECD green, "?" badge in it.
- question: figure left, prompt card right, choice chips from L1. L2: 12 on AB, ticks on BE and EC. L3: AE, BD, P, PECD flash. L4: chips pulse in order.
- asked: L1 text row beside the figure: "BE = EC = 6" (NOT on the figure: as a ruler on the squashed side it gives 68.2, nearest the answer), ticks pulse. L2 P, E, C, D light up, then a "?" at P.
- sol1-big: L1-2 BCD outlined, `12 x 12 = 144`, `144 / 2 = 72`. L3 PBE pulses amber.
- sol1-cross (new): L1 6 on BE; dashed horizontal from P to BC with "?". L2 PBE amber, PDA purple. L3 parallel arrows on BE and AD, matching angle arcs. L4 `6 : 12`, "half". L5 one horizontal line at P's height from AD to BC, 12 long: 1 part right of P, 2 parts left. L6 `12 / 3 = 4`; labels 4 and 8.
- sol1-corner: L1 `1/2 x 6 x 4 = 12`. L2 `72 - 12 =` with no result. L3 60; chip 60 turns green.
- sol2 (new): L1 dashed cut P to C. L2 PEC: base 6, height 4, `12`. L3 PCD: base 12 along the top, vertical dashed height from P. L4 staircase from B along BD: 4 left, 4 up. L5 `12 - 4 = 8`, `1/2 x 12 x 8 = 48`. L6 `12 + 48 = 60`. L7 "when to use it" pill.
- traps: one card per value. L1-2 54: false P at the centre, `72 - 18`. L3 48: only PCD lit, PEC tagged "forgot". L4 36: line E to D, only DEC lit. L5 50: `72 - 22`, corner is 12.
- variant: rectangle 18 by 10, ticks on BE and EC, PECD shaded, "?".
- variant-answer: L1 `18 x 10 = 180`, `180 / 2 = 90`. L2 BE 5, AD 10, 18 split into 1 + 2 parts. L3 each part 6, `1/2 x 5 x 6 = 15`. L4 `90 - 15 =`. L5 75.
- recap: L1 the two matching triangles at P. L2 big minus corner. L3 SignOff text "See you at the next puzzle!".
- try1, try2: PauseCard with Countdown 5; try1 keeps the prompt and chips, try2 the variant question (no choices).

## Traps
- 54: P at the centre of the square, so the corner is 18.
- 48: only triangle PCD, PEC forgotten.
- 36: cut from E to D, only triangle DEC counted.
- 50: no natural slip; the corner would have to be 22, it is 12.

## Not on screen too early
P's distances 4 and 8, 144, 72, the cut PC: not before sol1 / sol2. 60 only as a chip before sol1-corner L3. 75, 90, 15, 6 as a part: not before variant-answer.
Numbers appear with the line that says them. The answer appears only on its own reveal line, chime at the line's end.

## Thumb
Hook "Size Up the Patch", chip "AMC 8 Practice". The off-scale question figure, big, with the shading and the given lengths. No parts on any
line, no helper line, no extra number, no answer, no choices. Title: "Side 12 Square: Can You Find Area PECD? | AMC 8 Geometry".

## As built (Composition.tsx)
- Variant P is (12, 10/3) (an earlier 20/3 here was a typo): each part of the 18 is 6, corner PBE = 1/2 x 5 x 6 = 15.
- Scene ids are `sol1-big`, `sol1-cross`, `sol1-corner`, `sol2`; the `asked` and `try1` cards also show the prompt, the five chips and "Not drawn to scale".
- sol1-cross has no mini-copy animation: bow-tie fills, parallel arrows + angle arcs, `BE : AD = 6 : 12`, "small = half of its partner", one level line through P (1 part / 2 parts), `12 / 3 = 4`, labels 4 and 8.
- sol2 staircase from B ("4 left", "4 up"); traps are four cards (54, 48, 36, 50); the 60 label replaces 12 / 48 when it is said.
- Question figure is squashed (heights x 0.88) until the end of `try1`; to scale from `sol1-big`. Thumb "Size Up the Patch": stitched square, patch, ticks, "Side 12", "?".
- After review: the variant figure is squashed too (x 0.88, "Not drawn to scale") until try2 ends; "Now drawn to scale" in sol1-big L1 and variant-answer L1; the recap sign-off starts at "See you".
