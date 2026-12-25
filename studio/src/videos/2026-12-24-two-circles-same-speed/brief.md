# Build brief: 2026-12-24-two-circles-same-speed

App-only AMC 8-style explainer, Level 4. Question `amc_practice_amc8_geometry_template:c1-723`. Answer **26** (index 2, C).
Variant (radii 40 and 45): **9**. Written new (NEAR); no parent scenes needed. No bank figure. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): "Ana runs around a circle of radius 50 m and Ben runs around a circle of radius 52 m with the same center. They start side by
side on a line through the center and run the same way at the same speed. How many laps has Ana run when they are next side by side on a line through the center?"
Choices in order: A 24, B 25, C 26, D 50, E 52.

## Rules for every scene
- Question card + A–E chips on screen by the end of `question`; chips stay for asked and try1.
- Shown == said: a number appears with the line that says it. Numbers >= 48 px, KaTeX >= 56 px, `\dfrac` only.
- Error red `#ef4343` for traps, success `#21c45d` for answers, primary `#0cc281`, secondary `#7b61ff`.
- Line numbers (L1, L2...) are 1-based within a scene. Pause scenes: `<Countdown seconds={5}>`, question still visible.
- Reveal lines get the one strong motion beat; chime at the END of the line.

## Figure
Two concentric circles, centre dot O, start line = short horizontal ray from O to the right. Ana green dot (inner), Ben purple dot (outer).
- Drawn radii 190 px and 260 px in every scene: the 2 m gap is exaggerated, tag "not to scale" (true would be 250 and 260). Both run counterclockwise.
- Motion rule (true maths, even though the picture is not to scale): Ana's angle = 360 x n, Ben's = 360 x n x 50/52 (n = Ana's laps; variant 40/45).
  Equal dot speed on screen is NOT needed; Ben falls 13.8 degrees further behind per lap, so the lag is small at first; the dots line up again only at n = 26.
- Before the pause the runners go at most 1/4 lap from the start; no lap counter, no lap lengths, no 4 pi, no "one lap ahead".

## Scenes
- intro (1): circles from frame 0, dots on the start line, then both start running (up to a quarter lap). No numbers.
- question (6): card + figure. L2 radius 50 m to Ana's circle. L3 radius 52 m to Ben's. L4 both dots pulse on the start line, two equal speed arrows. L5 underline the ask. L6 chips.
- asked (2): L1 two mini pictures: dots on the same ray (tick) and dots on opposite sides of O (cross). L2 tags "same distance", "Ana's lap: shorter".
- try1: countdown.
- sol1-lap (4): L1 row `lap = 2 x pi x r`. L2 `Ana: 100 pi`, `Ben: 104 pi`. L3 Ana makes one lap back to the start line; Ben stops just before it. L4 the missing arc on Ben's circle turns red, "4 pi".
- sol1-grow (5): L1 second lap, red arc doubles, "8 pi". L2 lap counter with a "+4 pi" bar. L3 fast laps, red arc grows part-way round (stop near half). L4 red arc closes the
  whole outer circle, "104 pi = one lap" (counter shows "?", never 26). L5 tag "Ana: 1 lap ahead".
- sol1-count (5): L1 bar of 104 pi cut in 4 pi pieces. L2 `104 / 4 = ?`. L3 big "26 laps", chip C ticks. L4 `26 x 100 pi = 2600 pi`. L5 `2600 / 104 = 25`, "1 less".
- sol2 (5): L1 "same distance = laps x lap length". L2 `Ana : Ben = 52 : 50`. L3 `26 : 25`. L4 `26 - 25 = 1` glows. L5 note.
- traps (5): chips row, each turns red in turn. B 25 = Ben's laps. A 24: bar filled to 96 pi of 104 pi. L3 chips 50 and 52 next to the two radius labels.
  D 50: 200 pi of 208 pi (two bars of 104 pi, second not quite full). E 52: both bars full, "2nd time".
- variant (3) / try2: same picture, labels 40 m and 45 m, "not to scale". No choices.
- variant-answer (5): L1 `80 pi`, `90 pi`. L2 `90 pi - 80 pi = 10 pi`. L3 `90 / 10 = ?`. L4 big "9 laps". L5 `Ana 9, Ben 8`.
- recap (3): L1 one-lap-ahead picture. L2 growing bar fills. L3 `<SignOff start={at('recap', 2, 0.1)} text="See you on the next lap!" />`.

## Must not be on screen early
26 as a result: before sol1-count L3 (it is choice C only). 100 pi, 104 pi, "one lap ahead": not before the pause. 9, 8, 80 pi, 90 pi: before variant-answer.

## Thumb
Chip "AMC 8 Practice", hook **"Side by Side Again?"**. Figure: the two circles with radius labels 50 and 52, dots a quarter lap from the start line. No lap counts, no red arc, no choices.
