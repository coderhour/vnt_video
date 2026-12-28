# Build brief: 2026-12-28-nine-plus-the-hidden-piece

Question `amc_practice_amc10_geometry_template:c1-425` (AMC 10, level 4). Answer **AM = 16** (index 3). Variant (AM = 20, MC = 12) answer **AI = 8**.
Parent: `2026-11-30-arc-midpoint-incenter`. `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac` if a fraction is ever needed. Badge "AMC 10-style · Level 4". App only: no mp4, no YouTube.

Prompt (verbatim): "In triangle \(ABC\) shown, \(I\) is the incenter, and ray \(AI\) meets the circle through \(A\), \(B\), \(C\) again at \(M\). If \(MB=7\) and \(AI=9\), what is \(AM\)?"
Choices (this order): \(7\), \(9\), \(14\), \(16\), \(18\).

## What differs from the parent (leftovers to hunt)
- Given here: MB = 7 and AI = 9; asked: the WHOLE segment AM (add). The parent gave MB = 6, MD = 4 and asked for AI (subtract).
- **No point D, no similar triangles, no crossing chords, no small circle, no point P.** Never label the crossing of AM and BC.
- Reused scene: the parent's sol1-isosceles angle chase (green + purple). Solution 2 (angle at M, orange), traps and variant are new.
- The parent's numbers 6, 4, 3, 5, 10, 25, 15 must not appear.
- The figure is another triangle: A is at the upper RIGHT and angle C is obtuse (106.4 deg).

## Letters
Points A, B, C are also choice letters. The voice never says "choice A". Choice chips show values only, no letters; reveal by value (the 16 chip).
"A M", "I M", "A I", "M B" are spaced for the voice; captions join them (`captions` map).

## Colours
Green `#0cc281` = half of angle A and every angle equal to it. Purple `#7b61ff` = half of angle B. Orange = the full angle C (sol2 only).
Traps `#ef4343`, correct `#21c45d`. Use one arc for green, two arcs for purple, three arcs for orange, so colour isn't the only cue.

## Main figure (the bank SVG x 3.6 + 8, to scale; checked in verify.py: AI = 9, IM = MB = 7, 30.96 px per unit)
- Circle centre (440, 440), r 309.6. A (737.4, 353.2), B (237, 673.6), C (643, 673.6), I (570.1, 576.1), M (439.8, 749.8).
- Triangle ABC, segment A to M (straight through I), segment MB. Dots at I and M. Segments BI and MC are added later (see scenes).
- Point labels: A (772, 335), B (197, 690), C (685, 692), M (440, 795), I (528, 556).
- Length labels: "7" for MB at (322, 755), outside the chord; "9" for AI at (577, 503), between AI and AB; "7" for IM at (572, 638), only from sol1-isosceles L5.
- Angles A, B, C = 41.0, 32.6, 106.4 deg, so halves are 20.5 (green) and 16.3 (purple). Never print degree values of these angles: they aren't given.
- Dashed incircle (question L1 only): centre I, r 97.5; it touches all three sides.
- Right panel for the card, chips and rows: x 860 to 1880.

## Not on screen too early
- 16, `9 + 7`, the label 7 on IM, and tick marks on IM / MB: not before sol1-isosceles (L5 for the 7 and ticks, L6 for `9 + 7`, L7 for 16).
- Green / purple / orange arcs, segments BI and MC: not before sol1. Orange not before sol2 L1.
- Variant: `IM = 12` not before variant-answer L1, `20 - 12` not before L2, 8 not before L3.

## Scenes
- **intro**: figure from frame 0 with labels 9 and 7. AI pulses with "nine", MB with "seven"; on "isn't even on the line" the line AM glows and MB sits apart in grey.
- **question**: prompt card and chips on the right by L1. L1 dashed incircle, I pulses. L2 ray A to I runs on to the circle, M pops, the circle glows. L3 MB "7", AI "9", then a "?" bracket along AM. L4 chips pulse 7, 9, 14, 16, 18 in order.
- **asked**: L0 trace A, I, M. L1 row `AM = AI + IM`, then `= 9 + ?`; IM dashed. L2 MB glows, a "?" arrow from MB to IM (no equal sign).
- **try1** (pause, hold 5): `Countdown seconds={5}`, figure, card and chips visible.
- **sol1-green**: L0 AM glows and splits angle A. L1 two green arcs at A (BAM, MAC). L2 side note "same arc, same angle". L3 arc MC (the short arc, lower right) glows; draw segment MC faintly; rays from A (AM, AC) and from B (BM, BC) end on it. L4 green arc at B for angle MBC, which lies BELOW side BC.
- **sol1-isosceles**: L0 draw BI, two purple arcs at B (ABI, IBC), above BC. L1 angle MBI = green + purple stacked at B; row `angle MBI = green + purple` (coloured chips). L2 outline triangle ABI, mark angle MIB between IM and IB, outside that triangle. L3 green from A (angle BAI) and purple from B (angle ABI) fly to I; row `angle MIB = green + purple`. L4 tint triangle MBI, matching marks at B and I. L5 the side across from B is IM, across from I is MB: ticks on both, label 7 on IM; row `IM = MB = 7`. L6 rows `AM = AI + IM`, `= 9 + 7`. L7 16 reveal, 16 chip green, the one strong beat, chime at the END.
- **sol2**: reset the figure (keep green and purple arcs, drop the matching marks and rows). L0 M pulses. L1 arc AB glows: the long arc over the top left, from A to B, NOT the part with M and C; orange at M (AMB) and at C (ACB). L2 row for the big triangle: 2 green + 2 purple + 1 orange = 180°. L3 tint MBI, orange at M (angle IMB is the same angle as AMB). L4 green and purple at B. L5 row for the small triangle: orange + green + purple + `?` = 180°, drawn under the big row so the chips line up. L6 `?` becomes green + purple; matching marks at B and I. L7 `IM = 7`, `AM = 9 + 7 = 16`, soft check. L8 tip pill "tricky outside angle? share out 180°".
- **traps**: red cards, figure on the left. L0 card 7: only IM lit, `IM = 7`. L1 card 9: only AI lit, `AI = 9`. L2 card 14 `2 x 7`, then card 18 `2 x 9`. L3 AM as a straight bar cut 9 | 7 with the true middle marked at 8: I isn't there. (The 8 is not spoken: mark the middle with a tick, no number.)
- **variant** + **try2** (pause, hold 5): variant figure below, MC drawn, MB not drawn. L1 labels 20 and 12, "?" on AI. Card: "\(I\) is the incenter, ray \(AI\) meets the circle again at \(M\). \(AM=20\), \(MC=12\). What is \(AI\)?" No choices.
- **variant-answer**: L0 arc MB glows (short arc, lower left), draw MB faintly; green at A (MAB) and at C (MCB, below BC). L1 draw CI, half of angle C in purple, inside triangle; angle MCI = angle MIC marked equal; ticks, `IM = MC = 12`. L2 `AI = AM - IM = 20 - 12`. L3 8 reveal, chime at the END.
- **recap**: main figure without numbers. L0 bisector glows, M pops. L1 equal ticks on MB, MC, MI (lit one after another as named). L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Variant figure (to scale: AM = 20, MC = IM = 12, AI = 8; 29.59 px per unit)
Circle centre (440, 440), r 309.6. A (266.3, 183.7), B (149.1, 545.9), C (730.9, 545.9), I (335.8, 410.1), M (440, 749.6). Angles 70, 72.1, 37.9 deg.
"12" for MC at (610, 684), outside the chord. "20": a thin bracket parallel to AM, 60 px to its right, from (324, 166) to (497, 732), label at (455, 440). "?" for AI at (263, 309). I label left of I, at (298, 424).

## Traps in one line each
7: IM only · 9: AI only · 14: doubled 7 (2 x MB) · 18: doubled 9 (2 x AI). Doubling needs I in the middle of AM, and 9 is not 7.

## TTS notes
If `--check` mishears "A I" or "A M", write "segment A I" / "segment A M" in the line (and in the `captions` key) and list it. Three lines open with a number word ("Seven is I M…"): keep the noun close if reworded.

## Thumb
Chip "AMC 10 Practice", hook **"Missing Piece?"** ("Piece?" red). Figure: circle, triangle, AM, MB with "7", AI with "9", "?" bracket on AM. No angle arcs, no BI, no ticks, no 16.
Title: "Through the Incenter: How Long Is AM? | AMC 10 Geometry" (55 characters).

## As built (deviations from the plan above)
- Before the pause (intro, question, asked, try1) the figure is OFF-scale (angles A, B = 50, 28, `OFF` in Composition.tsx, asserted in verify.py section 7: ruler AI = 9 gives 19.1, MB = 7 gives 13.2, never 16), with a "not to scale" tag; it morphs to the to-scale bank figure (`ON`) at the start of sol1-green.
- The variant has its own off-scale triangle (`VAR`, angles A, B = 54, 51, verify.py section 8) with a "not to scale" tag, not the to-scale variant coordinates above.
- Solution 2 marks the matching angles at B and I in blue: orange is the angle at M / C there.
- "?" / "20" brackets sit left of AM; the AI label sits 68% of the way along AI (clear of the angle-A wedges). Sol 2 rows use coloured angle signs. No label 16 on the figure (green AM + chip + badge).
- Question card + chips from the question scene on; asked / pause scenes show the givens, the goal, the figure and the chips.
