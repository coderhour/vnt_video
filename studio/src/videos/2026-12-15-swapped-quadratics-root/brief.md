# Builder brief: 2026-12-15-swapped-quadratics-root

Question `amc_practice_amc10_mock_test_template:c4-128` (AMC 10, level 5). Answer **D, 38**. Variant answer **14**.
`verify.py` asserts every number and every figure below. 60 lines. Hook pattern: real-world setup (two friends, swapped numbers).
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4.

Title: "Swap Two Numbers, Share a Root? | AMC 10 Quadratics" (51 chars). Thumb hook: **"Think It's 41?"** (41 in red).
Pairs considered:
1. "Swap Two Numbers, Share a Root? | AMC 10 Quadratics" + "Think It's 41?"  <- chosen
2. "x²+ax+b and x²+bx+a: Common Root? | AMC 10 Algebra" + "Swap a, b?" (formula title is unreadable in a feed)
3. "Think It's 41? Shared Roots | AMC 10 Quadratics" + "Swap a and b" (trap in the title wastes the thumb)
4. "Two Quadratics, One Root: Count the Pairs | AMC 10 Algebra" + "Not 21!"
5. "Why x = 1 Is the Secret Root | AMC 10 Quadratics" + "Swap a, b?" (gives the method away)
Why 1 beat 4: the swap is this problem's own hook, and "Share a Root" + "Quadratics" + "AMC 10" covers the queries
"AMC 10 common root quadratics" / "two quadratics share a root"; the thumb hook shares no word with the title.

## Global rules
- Never show 38 (or highlight choice D) before case2 line 7 ("So the total is eighteen plus twenty…"). The grid counter in
  `grid` may reach 38 (after the reveal) only on grid line 4, and must count in steps (18, then +20), not a smooth roll.
- Never show the variant's 14 before variant-answer line 6.
- Math plane: y up. Parabola plots are clipped to their plot box. Variables a, b in italic; a in green `#0cc281`, b in purple `#7b61ff`
  throughout (the swap is the story: keep the colours on the letters in every formula).
- KaTeX in JS strings: double backslashes. All math >= 48 px.

## Scenes
**intro** (L1-2): two simple "friend" cards (no faces needed: two notebook cards) side by side, from frame 0:
left `x^2 + ax + b`, right `x^2 + bx + a`; on L1 a curved arrow swaps the a and b chips (a green, b purple) between the cards.
L2: a question mark pops between the cards, "share a root?".
**question** (L1 name line; L2-L7): full question card by ~8 s: the prompt text with both quadratics, range -10 <= a, b <= 10,
"ordered pairs (a, b)", "at least one real root in common"; choice row A 18, B 20, C 21, D 38, E 41, each chip lights as read (L6-7).
**asked** (L1): Mark "ordered pairs" and show two chips "(2, 3)" and "(3, 2)" with "≠". (L2): Mark "real root in common"; show
`x^2+ax+b = 0` and `x^2+bx+a = 0` stacked with one shared box "x = ?".
**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1** (equation rows, one per line, right of centre):
L2: `r^2 + ar + b = 0` and `r^2 + br + a = 0`. L3: a minus-sign bracket, the two `r^2` terms strike through (`\cancel` on BOTH).
L4: `ar - br + b - a = 0`. L5: `(a - b)(r - 1) = 0` (show the in-between `r(a-b) - (a-b) = 0` as a faint row first).
L6: two branches split from the product: left box "a = b" (green), right box "r = 1" (purple). These two boxes stay as the case labels.
**case1**: left half a small plane x in [-4, 3], y in [-4, 4] with three parabolas y = x^2 + ax + a drawn on L3-L4 one by one:
a = 2 (vertex (-1, 1), floats above the axis, red tag "no root"), a = 4 (touches at (-2, 0), dot), a = -2 (vertex (1, -3),
crosses at 1 ± √3). Right: rows. L3: `a^2 - 4a \ge 0`. L4: `a(a - 4) \ge 0` and a number line -10..10 with -10..0 shaded green and
4..10 shaded green, 1, 2, 3 in red. L5: labels "11 values" under -10..0, "7 values" under 4..10. L6: "11 + 7 = 18" ; tag 1, 2, 3 "fail".
**case2**: L1: `1 + a + b` (x = 1 into first). L2: `1 + a + b = 0 \Rightarrow b = -1 - a`. L3: second: `1 + b + a` with an "=" bracket
to the first ("same sum"). L4-L5: a two-column list scrolling: a = -10, b = 9 / a = -9, b = 8 / … / a = 9, b = -10 (show first 3, "…",
last 2), with a = 10 → b = -11 shown crossed out red (out of range). Counter "20 pairs". L6: `a + a = -1` → `a = -1/2` red "not an
integer". L7: big `18 + 20 = 38`, choice D lights green, Answer chime at the END of the line.

**sol2** plane x in [-4.5, 4], y in [-5, 8], gridlines every 1. L1: example a = 3, b = 1: y = x^2 + 3x + 1 (green) and y = x^2 + x + 3
(purple). L2: vertical dashed line at x = 1; meeting dot at (1, 5), label "1 + a + b = 5". Then step (no smooth tween) to a = 2, b = -3:
y = (x + 3)(x - 1) (vertex (-1, -4)) and y = (x - 1)(x - 2) (vertex (1.5, -0.25)); meeting dot at (1, 0) labelled "1 + a + b = 0".
L3: row `(x^2+ax+b) - (x^2+bx+a) = (a-b)(x-1)`. L4: pulse the (1, 0) dot ON the axis, purple tag "case two". L5: swap to one parabola
y = x^2 - 2x - 2 drawn twice (the two overlap exactly; show as one thick green+purple dashed curve), tag "same parabola: case one".
**grid**: 21 x 21 dot grid, a to the right, b up, spacing 32 px, centred about (560, 440) (box ~ 640 px, above y 860). Axis labels
a, b, ticks -10, 0, 10. L1: dots fade in by row (fast). L2: diagonal a = b lights green, one dot at a time (quick sweep); (1,1),
(2,2), (3,3) turn into red hollow rings with a small ×; counter "18". L3: line a + b = -1 from (-10, 9) to (9, -10) lights purple dot
by dot; counter "20". L4: zoom ring at (-1/2, -1/2): the lines cross BETWEEN dots; counter row "18 + 20 = 38". L5: two small cards
"Subtract: fastest" / "Picture: why x = 1".

**traps** (trap cards, red `#ef4343` header with the choice, working below):
A 18: "only a = b" — grid diagonal green, line a+b=-1 greyed "missed: 20". B 20: "only root 1" — diagonal greyed, "missed: 18";
on L4 show `x^2+ax+a` twice with "=" (identical). C 21: "all 21 diagonal pairs" with 1, 2, 3 in red "no real root" (L6 show
`x^2 + x + 1`: disc `1 - 4 = -3 < 0`) and "+ case two missing". E 41: `21 + 20 = 41` with the 21 crossed to 18.
**variant**: card `x^2 + ax + 2b` and `x^2 + bx + 2a`, -5 <= a, b <= 5, "How many ordered pairs share a real root?".
**try2**: pause card, `<Countdown seconds={5}>`, variant still visible.
**variant-answer**: rows L1 `(a - b)(x - 2) = 0`. L2 `a^2 - 8a \ge 0`. L3 number line -5..5: -5..0 green "6", 1..5 red; note "a >= 8 out of
range". L4 `4 + 2a + 2b = 0 \Rightarrow a + b = -2`. L5 list (-5, 3) … (3, -5) "9 pairs", ring (-1, -1) in both colours "in both!"
(optional: `x^2 - x - 2 = (x-2)(x+1)`). L6 `6 + 9 - 1 = 14`, chime at line end.
**recap**: key idea card: "Shared root? Subtract the equations." / "Then check the case where they're the same." L3:
`<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Think It's **41**?" with 41 in red. Figure: the two parabolas y = (x+3)(x-1) (green) and
y = (x-1)(x-2) (purple) on a small plane, crossing at a big dot at (1, 0) on the x-axis; above them `x^2 + ax + b` and `x^2 + bx + a`
with a curved swap arrow between the a and b chips. No 38, no choice row, no captions.
