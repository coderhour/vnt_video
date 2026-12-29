# Build brief: 2026-12-24-hexagon-holds-its-middle
Question `amc_practice_amc8_mock_test_template:c2-446`, AMC 8-style, level 4. Relation NEAR; nearest by wording 2026-12-22-center-vs-three-corners (different problem). 2026-12-14-hexagon-wide-corners sorts the same 20 triangles (by angle): its hexagon coordinates and three bins can be reused, its angle marks cannot.
Answer **1/10 (choice B, index 1): 2 of 20**. Variant answer **2/5** (regular heptagon: 14 of 35).
Prompt (verbatim): Three of the six corners of a regular hexagon are chosen at random and joined to form a triangle. What is the probability that the center of the hexagon is strictly inside the triangle (not on its edge)?
Choices A to E: 1/20, 1/10, 1/5, 1/2, 7/10.
The numbers in `narration.json` are checked by `verify.py`. Numbers appear when spoken, not earlier.
## Look
A regular hexagon drawn exactly (the method needs it; no lengths are labelled), flat top, center (cx, cy), radius r, h = 0.866 r: corners (cx ± r, cy), (cx ± r/2, cy ± h). A red-orange center dot. Corners are unlabelled dots (no letters: the choices use A to E). Triangles have a light fill; the center dot stays on top.
## Scenes (line numbers are 1-based)
- intro: hexagon and center dot; three corners pulse, NO triangle drawn.
- question: the prompt card is up from L1. L2 corners pulse. L3 three loose segments beside the hexagon form a small generic triangle icon. L4 the center dot pulses, pill "strictly inside". L5 the choices.
- asked: small stand-alone icons, not in the hexagon. L1 a triangle with a dot inside, tick. L2 a triangle with a dot on a side, cross.
- try1: PauseCard, Countdown 5.
- sol1-total: L2 slots 6, 5, 4, `6 × 5 × 4 = 120`. L3 `120 ÷ 6 = 20 triangles`.
- sol1-sort: three bins "on a side", "outside", "inside". L1 two opposite corners light up. L2 their line through the dot, one triangle on it. L3 the three long diagonals in turn, each with its 4 third corners, `3 × 4 = 12`; then two long diagonals together need 4 corners, red cross. L4 three corners in a row, the longest side drawn bold. L5 the dot past that line; the triangle turns through the 6 middle corners, "6". L6 `12 + 6 = 18`, `20 − 18 = 2`, the two every-other-corner triangles, one after the other. L7 equal ticks on three sides, dot in the middle, green. L8 `2/20`, both ÷ 2, empty slot. L9 big 1/10, chime at line end. L10 tick on B.
- sol2: L1 a marker walks the sides and counts steps between chosen corners. L2 `gap + gap + gap = 6`. L3 gap 3: opposite corners, dot on the side. L4 gap 4: gaps 4, 1, 1, dot outside. L5 `2 + 2 + 2 = 6`. L6 the two triangles, "2 of 20". L7 pill.
- traps: one red card per choice, see below.
- variant: a regular heptagon with its center dot, no triangle.
- try2: PauseCard, Countdown 5.
- variant-answer: L1 `7 × 6 × 5 = 210`, `210 ÷ 6 = 35`. L2 "lap = 7", "half = 3½", "gap ≤ 3". L3 `2 + 2 + 2 = 6` too small, then 3 with "4 left". L4 triangles with gaps 3, 3, 1 and 3, 2, 2; the corner where the two equal gaps meet glows. L5 each turns through the 7 corners: `7 + 7 = 14`. L6 `14/35`, both ÷ 7. L7 big 2/5.
- recap: L1 the three bins; L2 "every gap < half a lap"; L3 SignOff "See you next time!".
## Traps
A 1/20: finds only one of the two every-other-corner triangles. C 1/5 = 4/20: no natural slip; only two triangles remain. D 1/2: guesses that inside and not inside are equally likely. E 7/10 = 14/20: also counts the 12 with the center on a side.
## Not before
No triangle joining hexagon corners, no long diagonal and no bins before sol1-sort. 1/10 as the result and the tick on B only from sol1-sort L9 and L10. No heptagon triangle before variant-answer L4; 2/5 only on L7.
## Thumb
Chip "AMC 8 Practice". Hook "Caught or Missed?" (last word red). Figure: the hexagon with its center dot and three corners marked "?", nothing joined.

## As built (where it differs from the plan above)
- Source: word-cue helper from 2026-12-21-only-one-triangle; the parent's figure and scenes did not fit, so everything else is new.
- question: choices are up from the start of the scene, each pulses when read. asked: also shows the question, the choices and the hexagon.
- sol1-sort L3: the three diagonals in turn, then the 4 third corners for ONE diagonal only (no time for all 12), with "each pair: 4 triangles". L4 is an arrow from the line to the dot. L9 the bins give way to the choice row.
- sol2: a gap table on the right; L7 switches the figure to an octagon and clears the hexagon's table (its numbers are false for eight corners).
- Trap picture and chip switch together 8 frames into the line.
- variant-answer: gap rows stay on the right, two small heptagons on the left from L4. "Turning" is a hard cut from corner to corner, 18 frames each.
