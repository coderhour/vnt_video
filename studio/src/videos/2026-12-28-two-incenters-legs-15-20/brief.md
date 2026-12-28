# Build brief: 2026-12-28-two-incenters-legs-15-20

Question `amc_practice_amc10_geometry_template:c5-001` (level 4). Answer **C = 5√2** (index 2). Variant (legs 45 and 60) answer **15√2**.
Parent: `2026-11-30-altitude-twin-incircles` (c5-058, which GIVES the radii 6 and 8). `narration.json` (58 lines) and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths and labels >= 48 px, badge "AMC 10-style · Level 4", both
pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. `caption_digits` is on.

Prompt (verbatim): "In right triangle \(ABC\), \(\angle C=90^\circ\), \(AC=15\) and \(BC=20\). Point \(D\) is on \(\overline{AB}\) with
\(\overline{CD}\perp\overline{AB}\). Let \(I_1\) and \(I_2\) be the incenters of triangles \(ACD\) and \(BCD\). What is \(I_1I_2\)?"
Choices: A \(1\), B \(7\), C \(5\sqrt2\), D \(7\sqrt2\), E \(12\).

## What differs from the parent
- Legs are given, radii are NOT: solution 1 has two new scenes (`sol1-sides`, `sol1-radius`). Never show 6 and 8 as radii, 14, 200, 10√2 or any other parent number.
- Correct choice is **C** (parent D). Trap letters and stories are all different: rebuild the trap cards.
- The figure is flat (AB horizontal, C on top) from frame 0, as in the bank. The parent's figure 1 and its rotation are not used.
- Solution 2 starts from the whole triangle's circle (radius 5) and similar triangles; the parent's traps scene used that circle, here it isn't a trap.
- New: the "do they touch?" hook, answered in traps L4-L5.

## Figure (exactly to scale, 32 px per unit, printed by verify.py)
Same pixels as the parent's figure 2, so its drawing code can be reused with new tags.
A (100,700), B (900,700), C (388,316), D (388,700). AC 15, BC 20, AB 25, CD 12, AD 9, BD 16.
Small circle (ACD): I1 (292,604), radius 96 px (r = 3), primary green `#0cc281`. Big circle (BCD): I2 (516,572), radius 128 px (r = 4), purple `#7b61ff`.
Whole triangle's circle (sol2 only): centre (420,540), radius 160 px (r = 5), dashed dark.
Touching points: small on DA (292,700), on DC (388,604), on AC (215.2,546.4); big on DB (516,700), on DC (388,572), on BC (592.8,469.6).
Corner squares: small D, (292,700), I1, (388,604); big D, (516,700), I2, (388,572).
Labels: A (65,715), B (930,715), C (388,280), D (388,750); "15" left of AC near (205,480), "20" right of BC near (690,475). Right-angle marks 22 px at C and D.
**The circles miss each other by only 2.3 px on screen**, so they look as if they touch. That is the real geometry: don't exaggerate it in the figure. Use strokes of 3 px or less
and settle it with the zoom inset in traps L5.
Panel on the right, x 980-1880.

## Not on screen too early
- Before sol1: no 25, 12 as a length, 9, 16, radii, squares, gaps 7 / 1. Those numbers appear only as answer choices.
- 625 / 25 on sol1-sides L1, 12 on L3, 9 and 16 on L4. Radius 3 not before sol1-radius L7, 4 not before L8.
- 50 and √50 on sol1-dist L5; `5\sqrt2` and the tick on C not before L6.
- intro to try1: no word or zoom that says whether the circles touch. The answer to that comes in traps L4-L5.
- variant / try2: only 45, 60 and "?". No 75 before variant-answer L0, no `15\sqrt2` before L3; 21, 3 and 450 on L4.

## Scenes
- **intro**: figure with both circles from frame 0, tags 15 and 20, chip "touch? or just miss?".
- **question**: card (prompt + choices) up during L0. L1 triangle and the mark at C. L2 tags 15, 20 pulse. L3 CD and its mark at D. L4 centre dots I_1, I_2 and a dashed line between them with "?". L5-L6 choices pulse as read.
- **asked**: L0 small circle and its three touching points pulse, dot labelled "incenter". L1 both small triangles washed (green, purple), dashed line "distance = ?".
- **sol1-sides**: L1 `15^2 + 20^2 = 625 = 25^2`, tag AB = 25. L2 `\tfrac12\cdot 15\cdot 20 = 150` (use `\dfrac`), triangle shaded. L3 `\dfrac12\cdot 25\cdot CD = 150`, `CD = 12`. L4 `15^2 - 12^2 = 81 = 9^2`, tag AD = 9; `25 - 9 = 16`, tag BD = 16.
- **sol1-radius**: L0 marks on both sides of CD at D. L1-L6 dim triangle BCD. L1 touching points on DA and DC. L2 the two radii with right-angle marks. L3 square filled light green.
  L4 leftovers `9 - r` on DA (from A to (292,700)) and `12 - r` on DC (from (388,604) to C); label a radius "r". L5 equal tick marks: A to (292,700) = A to (215.2,546.4); then C to (388,604) = C to (215.2,546.4).
  L6 copy the two leftovers onto AC, row `15 = 9 + 12 - 2r`. L7 `2r = 6`, `r = 3`. L8 light up BCD: `16 + 12 - 20 = 8`, `r = 4`, the 4 by 4 square.
- **sol1-dist**: L0 dot D "home base". L1 arrows just below AB: "3 left" to x 292, "4 right" to x 516. L2 `3 + 4 = 7`. L3 heights 3 and 4, `4 - 3 = 1`. L4 right triangle I1 (292,604), (516,604), I2 (516,572), legs tagged 7 and 1.
  L5 `7^2 + 1^2 = 49 + 1 = 50`, `\sqrt{50}`. L6 `50 = 25 \times 2`, `\sqrt{25}\cdot\sqrt2 = 5\sqrt2` boxed, C ticks, chime.
- **sol2**: L0 clear the 7-by-1 triangle, draw the whole triangle's circle (hide the small ones). L1 `15 + 20 - 25 = 10`, `r = 5`. L2 small triangles back; matching angle arcs: at A for ACD and ABC, at B for BCD and ABC.
  L3 table: hypotenuse 15 / 20 / 25 over radius 3 / 4 / 5, tag "÷ 5", coloured per triangle; then fade the whole circle. L4 squares and diagonals D-I1, D-I2, tags 45° next to CD. L5 `45^\circ + 45^\circ = 90^\circ`, right-angle mark between the diagonals.
  L6 tags `3\sqrt2`, `4\sqrt2`. L7 card "(3, 4, 5) × √2", I1-I2 = `5\sqrt2` boxed, C ticks, chime. L8 tip card.
- **traps** (one card each, red; figure on the left): L0 cards A `4 - 3 = 1` (short leg red) and B `3 + 4 = 7` (long leg red). L1 card D `3\sqrt2 + 4\sqrt2 = 7\sqrt2`, diagonals red. L2 the ghost straight line through D, then the 90° mark at D pulses.
  L3 card E `CD = 12`, CD red. L4 chip "touching: `3 + 4 = 7`". L5 `\sqrt{50} > \sqrt{49} = 7`, and a round zoom inset (about x20) centred on (388,590): green arc edge at x 387.0, purple arc edge at x 389.3, CD between them; a clear gap.
- **variant / try2**: the same shape three times as big, so the same pixels at 32/3 px per unit: tags 45 and 60, dashed line "?", no radii.
- **variant-answer**: L0 `45^2 + 60^2 = 75^2`, AB = 75. L1 whole circle, `45 + 60 - 75 = 30`, `r = 15`. L2 table 45 / 60 / 75 over 9 / 12 / 15, tag "÷ 5" (75 -> 15 first, then 9, then 12). L3 squares, diagonals `9\sqrt2`, `12\sqrt2`, right angle at D, boxed `15\sqrt2`, chime. L4 `21^2 + 3^2 = 441 + 9 = 450 = 225 \times 2`.
- **recap**: L0 one right triangle with its circle and corner square, two radii "r". L1 `r = \dfrac{\text{leg} + \text{leg} - \text{hypotenuse}}{2}`. L2 both squares and the line between centres, then `<SignOff start={at(recap, 2, 0.6)} text="You have got this!" />` (on the last sentence, so the squares are seen first).

## Traps in one line each
A 1: height gap only · B 7: across gap only (also 3 + 4, the centre distance if the circles touched) · D 7√2: diagonals added as if D were on the line between the centres · E 12: the altitude CD.

## Thumb
Chip "AMC 10 Practice", hook **"How Far Apart?"** ("Apart?" red). Flat figure, big: tags 15 and 20, both circles, centre dots, dashed line with "?". No radii, squares, choices or 5√2.
Title: "Legs 15 and 20: Do the Two Circles Touch? | AMC 10 Geometry" (no shared words with the hook).

## As built
Composition.tsx: flat figure from frame 0 (no rotation), cues from words.json. Differences from the plan above: "touch? / or just miss?" are two panel cards in the intro (not a chip on the figure);
the asked scene labels the incenter below AB with a leader line; sol1-radius ends the leftover marks at L8; traps L5 zoom is a x20 inset (circle at (1440,670)) with the true thin curves, "zoom x20" beside it;
sol2 L7 uses a 3-4-5 SideCard turning into 3√2 / 4√2 / 5√2; variant-answer L4 shows 21^2+3^2, 441+9=450, 450=225×2 as three rows. Circles are drawn 3 px wide (the real gap is 2.3 px).
Review: the radius tables stay into sol2 L5 / variant-answer L3; the 3-4-5 card shows "?" for the hypotenuse until "five root two"; variant-answer L4 also shows 9+12=21 and 12-9=3.
