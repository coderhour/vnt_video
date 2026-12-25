# Build brief: 2026-12-24-faster-runner-one-lap
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-434` (Level 4). Answer **5 minutes = choice B** (index 1). Variant answer **9 minutes**.
NEAR: a new script; `2026-12-01-three-runners-track` is only the same topic (its track drawing may help). `narration.json` + `verify.py` are the contract.
Line numbers are 1-based within a scene.

Prompt (verbatim): "Two runners go around a circular track at steady speeds. When they start together and run in the same direction, the faster one passes the slower one every 15 minutes. When they run in opposite directions, they meet every 3 minutes. How many minutes does the faster runner take to run one lap?"
Choices: A 4, B 5, C 6, D 8, E 9. No bank figure.

## Shared visual
Round track (ring, r = 230), start line at the top. Faster runner violet #7b61ff, slower runner orange #f59e0b, "together" laps green #0cc281.
True speeds: faster 1/5 lap per minute, slower 2/15 (a lap in 7 min 30 s; never spoken, don't show it).
**Lap bars**: one rounded bar = one lap; this is the main tool of Solution 1.

## Not on screen before its line
- Before the pause: both runners stand at the start line with EQUAL-length direction arrows. No motion, no meeting point, no arc lengths (they would give the 3 : 2 speeds). Nothing measurable, note "not to scale".
- "5 laps": sol1-opposite L3, always with the word "laps". 3 laps / 2 laps: sol1-split L3. "5 minutes": sol1-split L5.
- 3 laps, 2 laps, 9 minutes of the variant: variant-answer only.

## Scenes
- **intro**: two small tracks side by side: "same way: 15 min" and "opposite ways: 3 min", runners at the start lines, "why?" pill.
- **question**: the two tracks left (stacked), prompt card right with the choice row, all up by L1. L3 highlight the same-way sentence, L4 the opposite-ways sentence, L5 "How many minutes … one lap?", L6 choices pulse.
- **asked**: L1 "unit = 1 lap" chip with one lap bar. L2 "same speeds, different directions" chip.
- **try1**: pause card, Countdown 5, question + choices visible.
- **sol1-opposite**: big track. L1 runners start, opposite ways. L2 they meet; the violet arc and the orange arc together close the ring = 1 lap (true ratio 3 : 2 is fine now, unlabelled). L3 `15 = 5 × 3`, five green lap bars fill one per meeting ("together: 5 laps").
- **sol1-same**: L1 same way; the violet runner pulls ahead and comes up behind the orange one. L2 chip "in 15 min: +1 lap" with one violet bar.
- **sol1-split** (key visual): L1 five green bars + chip "one runner: +1 lap". L2 one bar slides aside; four split 2 | 2. L3 it joins the violet side: 3 violet, 2 orange. L4 `15 ÷ 3 = ?`. L5 **5 minutes**, chip B green, chime at line end.
- **sol2**: L2 `f + s = 1/3`. L3 `f − s = 1/15`. L4 the rows add, +s and −s cancel: `2f = …`. L5 `5/15 + 1/15 = 6/15`. L6 `f = 3/15 = 1/5`, "1 lap in 5 min". L7 "when to use" pill. Use \dfrac.
- **traps**: a one-lap bar with a half mark. L1 "faster one: more than half in 3 min". L2 C 6: exactly half, "equal speeds: never passes". L3 E 9: `(15 + 3) ÷ 2 = 9`, bar at one third. L4 D 8: bar at three eighths. L5 A 4: bar at three fourths, one fourth left for orange. L6 "gain 1/2 lap per 3 min → 2 1/2 laps in 15 min", ✗ "should be 1".
- **variant** / **try2**: two small tracks: "same way: 18 min", "opposite: 6 min"; runners at the start. No choices.
- **variant-answer**: L1 `18 = 3 × 6`, three green bars. L2 split 2 violet, 1 orange. L3 `18 ÷ 2 = ?`. L4 **9 minutes**. L5 red card `18 ÷ 6 = 3` with "laps together, not minutes".
- **recap**: L1 "opposite: add · same way: subtract". L2 "sum + difference → each speed". L3 `<SignOff text="Keep those legs moving!" />`.

## Traps in one line each
4 = too fast, would gain 2 1/2 laps in 15 min · 6 = split the 3-minute lap evenly · 8 = less than half a lap in 3 min · 9 = averaged 15 and 3.

## Thumb
Chip "AMC 8 Practice". Hook **"Time One Lap!"**. Figure: the round track, both runners at the start line, labels "15 min" (same way) and "3 min" (opposite). No 5, no lap bars.
