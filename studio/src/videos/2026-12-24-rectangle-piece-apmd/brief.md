# 2026-12-24-rectangle-piece-apmd (scene brief)

Question `amc_practice_amc8_mock_test_template:c2-445` (AMC 8-style, level 4). Relation to parent: TWIN, `2026-10-30-rectangle-midpoint-area`.
Answer: **40** (index 2, choice C). Variant answer: **76**.
Prompt (verbatim): Rectangle \(ABCD\) has \(AB = 12\) and \(AD = 8\). Point \(M\) is the midpoint of \(CD\). Diagonal \(AC\) meets segment \(BM\) at \(P\). What is the area of the shaded region \(APMD\)?
Choices, in order: 32, 36, 40, 44, 48. Show them as chips WITHOUT letters A-E: those letters name points here.

## Figure
Points in units, y up: A(0,0), B(12,0), C(12,8), D(0,8), M(6,8), P(8,16/3).
Until the pause ends (intro, question, asked, try1) draw it OFF scale, heights x 0.88; px, y down:
A (260, 780), B (788, 780), C (788, 470), D (260, 470), M (524, 470), P (612, 573).
Labels before the pause: 12 on AB, 8 on AD, and from asked L1 a 6 on DM and MC (same ruler as 12). Used as a ruler, 12 gives 35.2 (nearest 36) and 8 gives 45.5 (nearest 44). (Asserted in verify.py.) Tag the prompt card "not drawn to scale".
From sol1 on, draw it to scale; px: A (260, 780), B (788, 780), C (788, 428), D (260, 428), M (524, 428), P (612, 545).
Resize freely, keep the proportions; captions own the bottom of the frame. Variant figure (to scale), units: A(0,0) B(16,0) C(16,10) D(0,10) M(12,10) P(12.8,8).

## Scenes (L = line number in the scene, from 1)
- Same question as the parent, but the choices are 32, 36, 40, 44, 48 (the parent's are different): redo the choice row and the traps scene. The parent's intro line about 48 is gone.
- intro: figure centre stage, APMD shaded, "?" badge.
- question: figure left, prompt card right, choice chips from L1. L2: 12 on AB, 8 on AD, ticks on DM and MC. L3: AC, BM, P. L4: APMD flashes. L5: chips pulse in order.
- asked: L1 6 on DM and on MC. L2 APMD outline pulses.
- big: parent scene. L2 ACD fills. L3 `12 x 8 = 96`, `96 / 2 = 48`. L4 PCM pulses amber.
- similar: parent scene. L1 6 on MC, "?" height. L2 PAB purple, 12. L3 parallel arrows, angle arcs. L4 `6 : 12`. L5 vertical through P, 8 long: 1 part above, 2 parts below. L6 `8/3` on the top piece.
- subtract: L1 `1/2 x base x height`. L2 `6 x 8/3 = 16`, `16 / 2 = 8`. L3 `48 - 8 =` with no result. L4 40; chip 40 turns green.
- split: parent scene, shortened. L1 dashed A to M. L2 ADM and APM tinted. L3 `6 x 8 = 48`, `48 / 2 = 24`. L4 AMC outlined, base MC 6, height 8, `24`. L5 AC in three equal parts, AP = 2. L6 `2/3 x 24 = 16`. L7 `24 + 16 = 40`. L8 "when to use it" pill.
- traps: one card per value. L1 48: ACD. L2 44: `8 / 2 = 4`, `48 - 4`. L3 36: false P at the centre, `1/2 x 6 x 4 = 12`, `48 - 12`. L4 32: height 16/3 given to PCM, `48 - 16`.
- variant: rectangle 16 wide, 10 tall, 4 on MC, APMD shaded, "?".
- variant-answer: L1 `4 : 16`, "4 times". L2 10 split into 1 + 4 parts, each 2. L3 `1/2 x 4 x 2 = 4`. L4 `16 x 10 = 160`, `160 / 2 = 80`, `80 - 4 =`. L5 76.
- recap: L1 similar triangles at P. L2 big minus small. L3 SignOff text "See you at the next one!".
- try1, try2: PauseCard with Countdown 5; try1 keeps the prompt and chips, try2 the variant question (no choices).

## Traps
- 48: all of triangle ACD (bank note).
- 44: the corner halved twice, 4 instead of 8.
- 36: P at the centre, so the corner is 12.
- 32: the two heights swapped, so the corner is 16.

## Not on screen too early
96, 8/3, parts on the vertical or on AC, 16: not before sol1 / sol2. 48 and 40 only as chips before big L3 and subtract L4. 76, 80, each part 2: not before variant-answer.
Numbers appear with the line that says them. The answer appears only on its own reveal line, chime at the line's end.

## Thumb
Hook "Four Odd Sides", chip "AMC 8 Practice". The off-scale question figure, big, with the shading and the given lengths. No parts on any
line, no helper line, no extra number, no answer, no choices. Title: "12 by 8 Rectangle: How Big Is APMD? | AMC 8 Geometry".
