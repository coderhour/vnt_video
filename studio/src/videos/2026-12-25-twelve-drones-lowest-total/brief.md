# Builder brief: 2026-12-25-twelve-drones-lowest-total

Question `amc_practice_amc10_algebra_template:c6-052` (AMC 10-style, level 4):
What is the smallest possible value of \(|x-3|+|2x-3|+|3x-3|+\cdots+|12x-3|\) over all real numbers \(x\)?
Choices A 12 | B 14 | C 18 | D 21 | E 42. Answer **B, 14** (at x = 1/3 only).
Core trick: each |kx − 3| falls, then rises, at speed k; the total is lowest when the rising speeds first reach half of all the speeds (12 + 11 + 10 + 9 = 42 ≥ 39).
Variant: the same sum stopping at |8x − 3| → **9**, at x = 1/2. `verify.py` asserts every number below. L0 = first line of a scene.
Related, not a duplicate: `2026-12-25-210-friends-meet` (Σ k|x − k|, also a weighted median). There the weights and house spots are given; here the coefficient is inside the bars, the zeros 3/k bunch up, and both solutions differ (motion in time; an inequality where x cancels). Don't reuse its street picture.
Hook pattern: **trap-first** (18, paid off in `traps` L0–L2).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.

Title: "12 Drones, One Lowest Moment | AMC 10 Absolute Value". **Thumb hook: "Think it's 18?"** It beat the runner-up because the title keeps "Absolute Value", the words a parent types, and the thumb names the trap.
Other pairs: "Think It's 18? Watch Them Land | AMC 10 Algebra" + "When Is It Lowest?" (runner-up); "Twelve Absolute Values: How Low? | AMC 10 Algebra" + "Middle x?"; "The Middle x Is a Trap | AMC 10 Absolute Value" + "Not 18!"; "Add 12 Absolute Values. Smallest? | AMC 10 Algebra" + "Which One Lands?".

## Global rules
- Never show 14 as a total, or highlight B, before `sol1-total` L4. Never mark x = 1/3 or drone 9 as special before `sol1-balance` L3. The plain choices row on the question card is fine, and so are column numbers 1–12.
- No running "total height" number while the drones move. The only totals shown are those named below.
- Drones move at STEADY speed (straight-line motion, no gravity curve, no easing): height = |kx − 3| exactly, driven by one clock x. Time runs in slow motion; show a clock chip `x = …` only where stated. A drone's bottom edge marks its height, so it touches the floor line exactly at x = 3/k.
- Colours: going down = purple `#7b61ff`; going up = green `#0cc281`; traps red `#ef4343`. A drone changes colour the moment it touches the floor. Drone at height 0 when frozen = ink.
- Maths and column numbers ≥ 48 px; use `\dfrac`. Stage above y = 860. Captions run up to 102 characters: check for 3 lines.
- The variant shows no 1/2, no 9, no mark on drone 6 before `variant-answer`.

## The drone figure (reused everywhere)
Left stage, 12 columns: drone k at X(k) = 170 + 84(k − 1), so 170 … 1094. Floor line y = 740, scale 150 px per meter: height h is at y = 740 − 150h, start height 3 at y = 290. Column numbers (= speed) centred at y = 795. A dashed line at y = 290 labelled "3 m" at the left, x ≈ 70. A drone is a small body with two rotors, about 64 wide × 34 tall, sitting above its height point, with a thin vertical height bar from the floor to its bottom edge.
At x = 1/3 the heights are 8/3, 7/3, 2, 5/3, 4/3, 1, 2/3, 1/3, 0, 1/3, 2/3, 1 → y = 340, 390, 440, 490, 540, 590, 640, 690, 740, 690, 640, 590.
Right panel x 1210–1860, y 90–800: equations, or the up / down speed bars.

## Scenes
**intro**: the 12 drones at the start height from frame 0, rotors spinning; the sum `|x-3|+|2x-3|+\cdots+|12x-3|` on top. L0 a red "18?" pill lands in the right panel, crossed out on "wrong". L1 the drones begin to sink a little (clock 0 → 0.15 at most, so none lands).
**question**: full card up by ~8 s: "What is the smallest possible value of `|x-3|+|2x-3|+|3x-3|+\cdots+|12x-3|` over all real numbers x?" plus the choices row; drones dimmed and small, or hidden. L0 Mark "smallest possible value", then "all real numbers x". L1 the first two terms pulse as read. L2 the last term pulses. L3 name line, no wordmark.
**asked**: the sum large. L0 the coefficients light up one by one (write the first as `|1x-3|` in a small tag), tag "12 terms". L1 chips "x: any real number" and "goal: smallest total".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-drone** (chapter "Solution 1: Watch the drones"): ONE drone in a tall lane, center x = 480, same vertical scale, speed label "2 m per second"; equations at the right.
 L0 the drone at 3 m, then starts down. L1 `height = 3 − 2x` with the clock running from 0 toward 1.5. L2 it touches the floor at x = 1.5 (chip `x = 1.5`), turns green, climbs; `height = 2x − 3`. L3 the two rows merge into `height = |2x − 3|`; that term in the sum on top lights up. L4 the lane splits into the 12-column figure, each column number tagged as speed; "total height = the whole sum".
**sol1-race**:
 L0 all at 3 m: `12 × 3 = 36`. L1 a side tag `x < 0:  |kx − 3| > 3`, example `x = −1: 4, 5, 6, …, 15`, then `total > 36`. L2 all sink; `1 + 2 + ⋯ + 12 = 78`. L3 "total: −78 m per second" with a down arrow. L4 rule card "down speeds > up speeds → total still drops"; two bars in the right panel, purple down 78 and green up 0.
**sol1-balance**: clock slowed so each landing hits its words; the bars trade a block of size k at each landing. No clock number until L5.
 L0 drone 12 lands (x = 1/4): up 12, down 66. L1 drone 11: up 23, down 55. L2 drone 10: up 33, down 45. L3 drone 9: up 42, down 36, the green bar passes the purple one, arrow flips up "+6". L4 the motion runs on a little (drone 8 lands), then rewinds to drone 9's landing and freezes; a small valley sketch may appear (corners x = 1/4, 3/11, 3/10, 1/3, 3/8, 3/7, 1/2 at heights 16.5, 15.27, 14.4, 14, 14.25, 15.43, 18), with NO values on its axis. L5 `x = \dfrac{3}{9} = \dfrac{1}{3}`. L6 row `12 + 11 + 10 = 33`, then `+ 9 = 42`, against `half of 78 = 39`; tick at 42.
**sol1-total**: frozen figure at x = 1/3; labels are written as numerators over their drones with one shared tag "in thirds of a meter".
 L0 clock chip `x = \dfrac{1}{3}`. L1 `3 = \dfrac{9}{3}`, then drone 1: `9 − 1 = 8`. L2 purple labels 8, 7, 6, 5, 4, 3, 2, 1; `= 36 thirds`. L3 drone 9: 0; green 1, 2, 3; `+ 6 thirds`. L4 `\dfrac{42}{3} = 14`, badge "B  14", chime at the END of the line.

**sol2-lines** (chapter "Solution 2: Make x cancel"): full-width equation panel, no drones.
 L0 goal chip "total ≥ 14, always?". L1 `|a| ≥ a` and `|a| ≥ −a`, with the example a = −5: `5 ≥ −5`, `5 ≥ 5`. L2 purple rows `|x − 3| ≥ 3 − x`, `|2x − 3| ≥ 3 − 2x`, ⋮, `|8x − 3| ≥ 3 − 8x`. L3 `8 × 3 = 24`, `1 + 2 + ⋯ + 8 = 36`, sum `24 − 36x`. L4 green rows `|10x − 3| ≥ 10x − 3`, `|11x − 3| ≥ 11x − 3`, `|12x − 3| ≥ 12x − 3`, sum `33x − 9`. Term nine stays apart in grey, tag "not used yet".
**sol2-cancel**:
 L0 `24 − 36x + 33x − 9 = 15 − 3x`, then "need +3x". L1 `|9x − 3| = 3|3x − 1| ≥ |3x − 1| ≥ 3x − 1` (show each link; tag on the first ≥: "three copies ≥ one copy"). L2 `(15 − 3x) + (3x − 1) = 14`, −3x and +3x struck out together, card `total ≥ 14 for every x`. L3 `x = \dfrac{1}{3}: total = 14`, tick. L4 two small cards "drones → find x" and "cancel x → proof".
**traps** (chapter "Common traps"), figure on screen:
 L0 C: clock at `x = \dfrac{1}{2}`, numerators in halves 5, 4, 3, 2, 1, 0, 1, 2, 3, 4, 5, 6, `\dfrac{15 + 21}{2} = 18` in red. L1 tag "landed: 7 of 12" (drones 6–12). L2 "count drones" struck out, "add speeds" ticked; the numbers 9–12 swell. L3 A: back to x = 1/3, drones 10–12 fade, `\dfrac{36}{3} = 12`, the missing `+ \dfrac{6}{3}` appears in green. L4 E: `42` against `\dfrac{42}{3}`. L5 D: `\dfrac{42}{2} = 21` struck out, `\dfrac{42}{3} = 14`.
**variant** (chapter "Your turn"): card `|x-3|+|2x-3|+\cdots+|8x-3|`, "smallest value?", 8 drones at 3 m: X(k) = 170 + 120(k − 1), same heights. No choices.
**try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 `1 + 2 + ⋯ + 8 = 36`, `half = 18`. L1 `8 + 7 = 15`, then `15 + 6 = 21 ≥ 18`, as those drones land. L2 `x = \dfrac{3}{6} = \dfrac{1}{2}`, freeze. L3 numerators in halves 5, 4, 3, 2, 1 → `\dfrac{15}{2}`. L4 drone 6: 0; green 1, 2 → `+ \dfrac{3}{2}`. L5 `\dfrac{18}{2} = 9`, chime at line end. Optional silent side tag: "x = 1/3 would give 12".
**recap** (chapter "Recap"): L0 `|kx − 3|` with k glowing, tag "speed". L1 the 12 columns, blocks 12, 11, 10, 9 stacking past the half mark. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Think" / "it's 18?" at 96 px ("18?" in red `#ef4343`). Figure (right side, ~640 × 560): 6 big drones over a floor line in a staircase falling left to right, all with purple down arrows and none landed (heights 5, 4.2, 3.4, 2.6, 1.8, 1 units: equal steps, like steady speeds 1–6), and a dashed start line above. No numbers on the figure, no answer, no choices.
