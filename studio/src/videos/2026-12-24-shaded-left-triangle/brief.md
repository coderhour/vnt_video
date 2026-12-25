# Build brief: 2026-12-24-shaded-left-triangle
AMC 8-style (Level 4), app-first. Question `amc_practice_amc8_geometry_template:c1-385`. Answer **1/3** (second choice, index 1).
Variant (15 by 15, right side hit 10 up) answer **3/10**. NEAR: no parent; every scene is new. `narration.json` + `verify.py` are the contract.
Lines are 1-based within a scene. Stage above y = 860. Numbers at least 48 px, fractions `\dfrac`.

Prompt (verbatim): "In the \(4\) by \(4\) square, a segment joins the bottom left corner to the midpoint of the right side, and another segment joins two opposite corners. What fraction of the square is shaded?"
Choices in order: 1/4, 1/3, 3/8, 2/5, 1/2.

## Figure (rigid)
Square with the bank's light 4 by 4 grid. Units: 130 px each, bottom left (0,0), y up. First segment (0,0) to (4,2), green #0cc281.
Other segment (0,4) to (4,0), purple #7b61ff. Crossing P = (8/3, 4/3). Shaded triangle (0,0), (0,4), P: grey fill.
The prompt fixes every proportion, so it can't be off-scale. Before the pause: NO labels except the "4 by 4" tag, no dot on P, no height line, no coordinates.
Before the pause both segments are dark #333333; colours start in sol1-rules.

## Must not appear early
- 1/3, 16/3 or a tick on the 1/3 choice before sol1-area L5 (16/3 from L3). 8/3 and 4/3 only from sol1-rules L6.
- 3/10 only at variant-answer L6; 9, 6 and the crossing dot of the variant only from variant-answer L3.
- In L4 of sol1-area show "16/3 of 16" as 16 cut in three equal bars, without writing the fraction 1/3.

## Scenes
- intro: figure big and centred, the two segments draw on, then the grey fill. Pill "How much is shaded?".
- question: prompt card left, figure right. L2 first segment pulses with a midpoint dot at (4,2); L3 other segment pulses; L4 the five choices light in turn.
- asked: L1 outline the shaded triangle; L2 outline the whole square.
- try1: pause card, 5 s countdown, question still visible.
- sol1-rules: figure left, rows right. L1 dots on (0,0), (0,4), then P. L2 brackets "across" (left side to P) and "up" (bottom to P).
  L3 a point slides on the green segment: 2 across 1 up, 4 across 2 up; row "across = 2 × up". L4 a point slides on the purple one: (0,4), (1,3), (2,2); row "across + up = 4".
  L5 bars: across = two "up" bars, plus one "up" bar = 4. L6 rows "3 ups = 4", "up = 4/3", "across = 8/3".
- sol1-area: L1 left side glows, label 4. L2 horizontal height from P to the left side, label 8/3. L3 row "1/2 × 4 × 8/3 = 16/3". L4 three equal bars of 16. L5 big 1/3, tick; chime at line end.
- sol2: L1 bottom left half tinted. L2 shaded triangle grey, lower triangle (0,0), (4,0), P pale orange. L3 left and bottom sides glow with equal ticks.
  L4 heights "across" and "up" drawn. L5 areas labelled "2 parts" and "1 part" (for proof, cut the shaded triangle by the segment from P to (0,2), the middle of its base: three equal areas). L6 row "2/3 × 1/2 = 1/3". L7 "When to use it" pill.
- traps: one red card per wrong choice with a mini figure. L1 (1/2) whole lower half. L2-3 (1/4) fake tip at (2,2); the green segment is at (2,1). L4-5 (3/8) dashed line at 3 across: green at height 1.5, purple at height 1 (dots only, no numbers).
  L6 (2/5) dashed line just past 3.
- variant / try2: new square 15 by 15, segment to the right side at height 10 (label 10), other segment corner to corner; left triangle shaded, labels 15, 10 only. No grid.
- variant-answer: L1 row "10 : 15 = 2 : 3". L2 "5 parts = 15, 1 part = 3". L3 dot at (9,6). L4 two triangles, heights 9 and 6. L5 row "3/5 × 1/2" with no result. L6 big 3/10.
- recap: both rules beside the figure, then SignOff with "Happy drawing!".

## Traps, one line each
1/2 = the whole half; 1/4 = tip at the centre; 3/8 = height 3 guessed; 2/5 = needs height 3.2, past the crossing.

## Thumb
Chip "AMC 8 Practice", hook "One Triangle, How Big?" (last two words red). Figure: the square, both segments, grey triangle, "?" in it. No grid numbers, no crossing dot, no fraction.
