# 2026-12-24-window-pane-def (scene brief)

Question `amc_practice_amc8_mixed_template:c1-963` (AMC 8-style, level 4). Relation to parent: NEAR, `2026-11-15-square-midpoints-quad (topic only; no scene reused)`.
Answer: **12** (index 2, choice C). Variant answer: **15**.
Prompt (verbatim): Square \(ABCD\) has side length \(12\). Point \(E\) is the midpoint of \(CD\), and \(AE\) crosses diagonal \(BD\) at \(F\), as shown. What is the area of the shaded triangle \(DEF\)?
Choices, in order: 6, 9, 12, 18, 24. Show them as chips WITHOUT letters A-E: those letters name points here.

## Figure
Points in units, y up: A(0,12), B(12,12), C(12,0), D(0,0), E(6,0), F(4,4).
Until the pause ends (intro, question, asked, try1) draw it OFF scale, heights x 0.85; px, y down:
A (260, 331), B (788, 331), C (788, 780), D (260, 780), E (524, 780), F (436, 630).
Labels before the pause: 12 on the top side AB, and from asked L1 a 6 on DE. Both are horizontal, so as a ruler each gives 10.2, nearest 9. (Asserted in verify.py.) Tag the prompt card "not drawn to scale".
From sol1 on, draw it to scale; px: A (260, 252), B (788, 252), C (788, 780), D (260, 780), E (524, 780), F (436, 604).
Resize freely, keep the proportions; captions own the bottom of the frame. Variant figure (to scale), units: A(0,30) B(30,30) C(30,0) D(0,0) E(6,0) F(5,5).

## Scenes (L = line number in the scene, from 1)
- Note the letters: A is TOP left, B top right, C bottom right, D bottom left (as in the bank figure).
- intro: square drawn as a window frame, bars AE and BD, triangle DEF tinted, "?" badge.
- question: figure left, prompt card right, choice chips from L1. L2: 12 on AB, ticks on DE and EC. L3: AE, BD, F, DEF flash. L4: chips pulse in order.
- asked: L1 6 on DE. L2 dashed height from F down to DE with "?".
- sol1-cross: L1 DEF amber, BAF purple. L2 parallel arrows on DE and AB, matching angle arcs. L3 `6 : 12`; "half as wide, half as tall".
- sol1-height: L1 one vertical line through F, bottom to top, 12. L2 split 1 part below F, 2 parts above. L3 `12 / 3 = 4`; 4 on the lower piece.
- sol1-area: L1 `6 x 4 = 24`, then `24 / 2 =` with no result. L2 12 in the row and in DEF; chip 12 turns green.
- sol2: L1 fresh figure, dashed F to C. L2 DEF and CEF same tint, ticks on DE and EC. L3 "1 slice" on each, CDF outlined "2 slices". L4 fold: a ghost of ADF flips over BD onto CDF (reflection in BD, A to C, F stays). L5 "2 slices" on ADF, ADE outlined "3 slices". L6 `12 x 6 = 72`, `72 / 2 = 36`. L7 `36 / 3 = 12`. L8 "when to use it" pill.
- traps: one card per value. L1-2 24: base DC lit, then cut back to DE. L3-4 18: false F at the centre, height 6. L5-6 9: false F at height 3; then the right split in three parts. L7 6: `12 / 2`.
- variant: square side 30, E drawn 6 from D (label 6), DEF shaded, "?". The triangle is small: draw the square big, labels outside it.
- variant-answer: L1 `6 : 30 = 1 : 5`. L2 six equal parts on the vertical, each 5. L3 height 5, `1/2 x 6 x 5 =`. L4 15.
- recap: L1 the two triangles at F. L2 widths, then heights. L3 SignOff text "Happy puzzling!".
- try1, try2: PauseCard with Countdown 5; try1 keeps the prompt and chips, try2 the variant question (no choices).

## Traps
- 24: the whole side 12 used as the base (bank note).
- 18: F at the centre, height 6.
- 9: F one fourth of the way up, height 3.
- 6: halved one time too many.

## Not on screen too early
F's height 4, the parts on the vertical, 36, slices: not before sol1 / sol2. 12 is the side label and a chip before sol1-area L2, never an area. Variant: 15, height 5, parts of 5: not before variant-answer.
Numbers appear with the line that says them. The answer appears only on its own reveal line, chime at the line's end.

## Thumb
Hook "How Much Is Shaded?", chip "AMC 8 Practice". The off-scale question figure, big, with the shading and the given lengths. No parts on any
line, no helper line, no extra number, no answer, no choices. Title: "It Looks Easy: Area of Triangle DEF? | AMC 8 Geometry".
