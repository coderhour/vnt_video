# 2026-12-24-six-on-line-p-q (NEAR; dots and flat-group art as in 2026-11-18-hexagon-midpoint-triangles)
Question `amc_practice_amc8_counting_template:c1-562`. Answer **35** (choice B, index 1). Variant answer **48**.
Prompt: "Six points lie on a line. Points \(P\) and \(Q\) are on opposite sides of the line, and segment \(PQ\) passes through one of the six points, as shown. How many triangles have all three vertices among these 8 points?"
Choices: A 30, B 35, C 36, D 41, E 56.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Traps #ef4343, right answer #21c45d. Reveal lines: chime at line end. One equation per row, never a chained false one.
question: prompt card + chips A to E up by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question still visible.

## Figure
From the bank SVG, times 3.2: line y = 440 from x = 60 to 830; six dots at x = 125, 253, 381, 509, 637, 765 (r = 14); P (285, 248), Q (477, 632), segment PQ through the third dot
(381, 440). Labels P and Q above / below their dots. P-triangles green #0cc281, Q-triangles violet #7b61ff, both amber #f59e0b. Right panel x >= 920.
Segment PQ is part of the bank figure, so it is drawn from frame 0. **Not before the pause:** the hit dot in red, "flat", any count other than 6 and 8.
Not before sol1-total L2: 35, a tick on B.

## Scenes
- intro: figure at frame 0, the six dots pop in a row, then P and Q. question L2: 6 dots glow. L3: P, Q, then the segment. L4: "8 points".
- asked L1: one triangle P + two line dots. L2: a second one overlapping it, "different".
- sol1-cases L1: three line dots, red line, "flat". L2: three empty case cards "P only", "Q only", "P and Q". L3: P + two dots. L4: 6 x 5 = 30, 30 / 2 = 15 pairs.
  L5: card 1 = 15. L6: the same pairs swing down to Q, card 2 = 15.
- sol1-both L1: P, Q stay lit; a marker steps dot by dot (never slides between dots). L2: at the third dot the triangle collapses onto PQ, red. L3: the other five light, card 3 = 5.
- sol1-total L1: 15 + 15 + 5 (no result). L2: = 35, chip B ticks: main motion beat.
- sol2 L1: plan. L2: 8 x 7 x 6 = 336, "6 orders". L3: 336 / 6 = 56. L4: the six-dot line red, 6 x 5 x 4 over 6 = 20. L5: PQ red, "+ 1". L6: the single crossing point pulses, the other five dots stay plain.
  L7: two line dots + P make a real triangle. L8: 56 - 20 - 1 = 35. L9: pill.
- traps: L1 A 30 = 15 + 15, card 3 crossed out. L2 C 36 = 56 - 20, PQ trio kept. L3 E 56. L4-5 D 41 = 56 - 15; then one pair (2 dots) beside one flat trio (3 dots).
- variant: same picture with a seventh dot at x = 893 (shift the figure left 60 px or scale to fit), line extended. PQ still through the third dot, not red.
- variant-answer L1: 7 x 6 = 42, half = 21. L2: 21. L3: 7 - 1 = 6. L4: 21 + 21 + 6 (no result). L5: = 48.
- recap L1: the three case cards. L2: a flat trio with a cross. L3 SignOff "Until next time!".

## Traps
A 30: both-P-and-Q case missing (bank). C 36: PQ trio not removed (bank). E 56: no flat groups removed (bank). D 41: pairs (15) removed instead of flat groups (20 + 1).

## Thumb
Chip "AMC 8 Practice". Hook "Join Any Three?". Figure as in the bank, nothing red, no number.
