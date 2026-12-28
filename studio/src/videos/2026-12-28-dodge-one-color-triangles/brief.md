# Build brief: 2026-12-28-dodge-one-color-triangles

Question `amc_practice_amc10_counting_template:c5-102` (AMC 10, level 5). Answer **A = 12** (index 0). Variant (AB red, AC blue) answer **4**.
Parent: `2026-11-30-no-mono-triangle` (same puzzle, other choices). Reuse its scene code; it has a `Composition.tsx`.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", `caption_digits` on, both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Five points are marked, no three on a line, and each of the \(10\) segments joining two of them is colored red or blue. In how many colorings is there no triangle with corners at three of the points whose three sides all have the same color?"
Choices: A \(12\), B \(24\), C \(60\), D \(120\), E \(1024\).

## What differs from the parent
- Choices and letters: the answer is **A** (parent: B). 24 is B, 60 is C, 120 is D, 1024 is E. The parent's 10 and 30 are NOT choices here: no card for them.
- `question` L1-L2 and L4, `asked` L0 and L2 are new. The parent's "1024 colorings in all" is gone from `asked`: 1024 is a wrong choice here, so it waits for `traps`.
- `sol1-loop` L4-L5 reworded (the loop is drawn as a pentagon; blue is a loop of five too).
- `traps` is new. The variant is new (parent: only AB red, answer 6). Its half-of-twelve check does not apply here.
- Sign-off "Keep that pencil moving!".

## Figure
- Regular pentagon, centre (960, 430), radius 260: A (960, 170), B (1207, 350), C (1113, 640), D (807, 640), E (713, 350). Labels 50 px outside each dot, >= 48 px.
  With a right panel, scale 0.75 about centre (560, 430): A (560, 235), B (745, 370), C (675, 588), D (445, 588), E (375, 370).
- Red `#ef4343`, blue `#3b82f6`, 8 px, round caps; uncolored grey `#c8cdd3` 5 px. One-color triangle = fill 25 % plus pulsing outline.
- Pentagon/star coloring: red A-B-C-D-E-A, blue A-C-E-B-D-A. It is one of the 12; never label it "the answer". Its star has small triangles at the crossings: never fill or highlight those, except the crossing mark in `asked` L0.
- In this fixed pentagon, other red loops cross themselves. Label each with its order. Keep the points in place.

## Not on screen too early (the choice row itself is fine)
- No tick on A, and no 12 as a result, before sol1-count L5. L4 shows `120 / (5 x 2)` with no value.
- 120 not before sol1-count L1. 24 and 60 as results only in traps. 1024 and `2^10` not before traps L3.
- "2 red + 2 blue" and "loop" not before sol1-point L6 and sol1-loop L1.
- Variant: 4 as a result, and the four loops together, not before variant-answer L6 and L7. No coloring beyond AB and AC in `variant` and `try2`.

## Scenes
- **intro**: frame 0 = left, 6 points (hexagon, centre (500, 430), r 230) with 15 grey segments; right, 5 points (centre (1420, 430), r 230) with 10 grey segments. L0 the hexagon colors in (any coloring), code finds one one-color triangle and pulses it, chips "6 points", "always!". L1 the right one takes the pentagon/star coloring, chips "5 points", "How many?".
- **question**: pentagon left (scaled), all grey; prompt card right (x 980 to 1860), choice row under it. L0 card slides in. L1 marks "Five points", "no three on a line", dots pulse. L2 the 10 segments draw in with a counter to 10; marks "red or blue". L3 marks "no triangle ... same color". L4 choices pulse as read.
- **asked**: pentagon/star coloring. L0 triangle A-C-D outlined with its three corner dots ringed; then the crossing of AC and BE gets a small grey cross "not a corner". L1 A-C-D (AC blue, CD red, AD blue) ticked "both colors"; beside it a mini all-red triangle, crossed. L2 two mini copies of the figure where only AB differs (red, blue), tag "different colorings" (no "good" tag: the second one breaks the rule).
- **try1**: pause card, question card, figure in grey.
- **sol1-point** (as the parent): L0 A glows, others fade. L1 AB, AC, AD, AE thicken one by one, chip "4 segments". L2 AB, AC, AD turn red as named, AE stays grey. L3 B-C-D dashed; BC flashes red, A-B-C fills red, "red triangle!"; reset BC. L4 BC, BD, CD blue, B-C-D fills blue, "blue triangle!". L5 rows "no point has 3 red", "no point has 3 blue". L6 reset: AB, AE red, AC, AD blue; row `4 = 2 red + 2 blue`, "at every point".
- **sol1-loop**: L0 badge "2 red" at each point. L1 a dot walks A-B-C-D-E-A, drawing red. L2 side mini: red loop on 3 points, crossed. L3 side mini: red loop A-B-C-D with E outside; E's two dashed red tries reach points tagged "already has 2", crossed. L4 main figure: red pentagon, "one loop, 5 points". L5 blue star draws in the order A-C-E-B-D-A, so it reads as one loop; tag "blue: one loop of 5". L6 "red loop <-> good coloring".
- **sol1-count**: L0 five slots fill A B C D E. L1 `5 x 4 x 3 x 2 x 1 = 120`. L2 ABCDE, BCDEA, CDEAB, DEABC, EABCD, "same loop", `/ 5`. L3 reverse arrow, "ABCDE = AEDCB", `/ 2`. L4 `\dfrac{120}{5 \times 2}`. L5 `= 12`, A ticked, chime.
- **sol2**: L0 A glows. L1 dashed lines from A to B, C, D, E, "pick 2 of 4". L2 `\binom{4}{2} = 6`, "A's partners"; AB, AC red. L3 D and E glow; a loop sketch A-B-?-?-C-A as five beads on a ring. L4 two beads-on-a-ring sketches A-B-D-E-C and A-B-E-D-C, chip "2 ways". L5 `6 x 2 = 12`, tick. L6 card "no repeats to divide out".
- **traps**: red-bordered cards. L0 B: `120 / 5 = 24`, one loop with a clockwise and a counterclockwise arrow. L1 C: `120 / 2 = 60`, the five starting points on one loop. L2 D: `5 x 4 x 3 x 2 x 1 = 120`, "same loop, 10 times". L3 E: `2^{10} = 1024`, ten segments each with a red/blue switch, "rule ignored". L4 red pentagon + blue star <-> red star + blue pentagon, "2 different colorings"; `12 / 2` crossed out.
- **variant**: L0 grey pentagon, chip "no one-color triangle". L1 AB turns red, AC turns blue, a lock on each, "How many now?". **try2**: same figure.
- **variant-answer**: L0 "good coloring = red loop", two partner slots at A. L1 B fills slot 1; C crossed for slot 2. L2 D and E glow, "2 choices". L3 ring sketches A-B-C-E-D and A-B-E-C-D, "2 ways". L4 ring sketches A-B-C-D-E and A-B-D-C-E, "2 ways" (replace the L3 pair). L5 `2 x 2 = ?`. L6 `= 4`, chime. L7 the four loops on the fixed pentagon, each labelled with its order, AB red and AC blue thick in each.
- **recap**: L0 A with its four segments, "Avoid a pattern? Zoom in on one point first." L1 "2 red + 2 blue at every point -> count the loops". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
B 24: divides by the 5 starts, not by the 2 directions · C 60: divides by the 2 directions, not by the 5 starts · D 120: every order of the points · E 1024: every coloring, no rule.

## Thumb
Chip "AMC 10 Practice", hook **"Red or Blue?"** ("Blue?" red). Figure: the big pentagon, unlabelled dots, AB and CD red, AC and BE blue, the other six segments grey with a "?" on two of them. No finished coloring, no numbers.
Title pairs considered: 1 "Can You Dodge Every One-Color Triangle?" / "Red or Blue?" (chosen) · 2 "10 Segments, 2 Colors: How Many Ways?" / "Dodge the Triangle" · 3 "5 Points, 10 Segments. How Many Colorings?" / "Mix Every Triangle" · 4 "Red or Blue? Color All 10 Segments" / "No Solid Triangle" · 5 "It Looks Easy: Color 10 Segments" / "Watch the Triangles". 1 beat 2 because it names the rule that makes the puzzle.
Query test: "AMC 10 coloring problem", "red blue triangle counting", "monochromatic triangle 5 points": title plus description lines 1 and 3.

## As built
- Question card is condensed (Five points, no three on a line; each of the 10 segments red or blue; no triangle with all sides the same color), choice row visible from frame 24 of `question`.
- `variant-answer`: A's two partner slots (B, then C crossed, then D/E), ring sketches for D then E (2 ways each), `2 x 2 = 4` bottom left, the four loops in a 2x2 grid (AB red, AC blue thick, each labelled with its order).
- `traps`: five cards (B, C, D, E, and the red/blue swap with `12 / 2` crossed). Thumb: "Red or Blue?", AB/CD red, AC/BE blue, "?" on DE and AD.
- Reveals keyed to `words.json` via `wf`/`sq` (throw on a missing phrase); the rest of the decoration still uses `at()` fractions.
- After review: `sol2` L3 is a loop sketch A-B-?-?-C; `sol1-loop` L3 rings all four full points; `variant-answer` shows A's partner pair on the figure (L3-L4) and the two factors (L5-L6).
