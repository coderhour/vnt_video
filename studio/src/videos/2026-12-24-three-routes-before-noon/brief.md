# Build brief: 2026-12-24-three-routes-before-noon
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-376` (Level 4). Answer **15 = choice B** (index 1). Variant answer **11**.
TWIN of `2026-12-01-buses-leave-in-pairs`: same intervals 12 / 18 / 30, but AT LEAST two (not exactly two), and 6:00 a.m. to noon with BOTH ENDS OUT.
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene.

Prompt (verbatim): "Buses on routes 3, 7 and 9 stop at a corner every 12, 18 and 30 minutes. All three stop there at 6:00 a.m. After 6:00 a.m. and before noon, how many times do at least two of the buses stop there at the same time?"
Choices: A 13, B 15, C 16, D 17, E 18. No bank figure.

## What changes everywhere
Parent's Bus 1 / 2 / 3 become **Route 3** (12 min, teal), **Route 7** (18 min, purple), **Route 9** (30 min, amber). Route numbers sit in a round badge,
minutes always carry "min", so 3, 7, 9 never read as intervals. All-three markers stay gold. "exactly 2" chips become "at least 2".
Timeline: 6 AM → 9 AM → noon only (minutes 0–360), never to 6 PM. Ends drawn as OPEN circles (not counted).

## Not on screen before its line
- Before the pause: the schedule board and the prompt only. No timeline ticks, no 36 / 60 / 90, no 180.
- 180: sol1-lcm L4. 7 per block: sol1-block L5. 15: sol1-total L3 (its ? before that). 17: sol2 L4. Variant 11: variant-answer L6.
Nothing before the pause is a length, so there is no ruler to worry about.

## Scenes
- **intro**: parent's schedule board with route badges; pill "2 or more?". Chip "6:00 AM → noon".
- **question**: parent's layout; new prompt and choices, both up by L1. L3 rows light one by one, L4 "6:00 a.m.", L5 "After … before noon" + "at least two", L6 chips pulse.
- **asked**: L1 "two buses ✓", "three buses ✓", "one bus ✗". L2 a bar with open circles at 6:00 and noon.
- **try1**: pause card, Countdown 5.
- **sol1-lcm**: L1–L4 exactly as the parent. L5 a timeline 6 / 9 / noon with three gold markers and two shaded blocks.
- **sol1-block**: parent's zoomed block 0–180. L1 chip `LCM(12, 18) = 36`. L2 markers 36, 72, 108, 144, ×4. L3 60, 120, ×2. L4 90, ×1. L5 `4 + 2 + 1 = 7`.
- **sol1-total** (key visual): L1 the block slides over to 9 → noon and stamps the same seven markers. L2 `7 + 7 + 1 = ?`, the 9:00 gold marker pulses; 6:00 and noon stay open circles. L3 **15**, chip B green, chime at line end.
- **sol2**: parent's three pair lists, new counts. L1 "stop before 360". L2 list every 36: 9 (last 324; 360 struck as "noon, out"). L3 every 60: 5; every 90: 3. L4 `9 + 5 + 3 = 17`, 180 glows gold in all three lists. L5 "counted 3 times → keep 1, take away 2". L6 `17 − 2 = 15`. L7 "when to use" pill.
- **traps**: one red card per line. L1 D `9 + 5 + 3 = 17`. L2 C `17 − 1 = 16`. L3 E `17 + 3 = 20` (10 + 6 + 4), `20 − 2 = 18`, tag "noon counted". L4 A `17 − 2 − 2 = 13`, tag "noon was never in".
- **variant** / **try2**: new board: every 10 / 15 / 20 min, "7:00 AM → 10:00 AM, ends out", "at least 2 together?". No choices, no route numbers.
- **variant-answer**: L1 `3 h = 180 min`, gold markers at 8:00 and 9:00 (minutes 60, 120 of 180). L2 every 30: 5. L3 every 20: 8; every 60: 2. L4 `5 + 8 + 2 = 15`. L5 `2 + 2 = 4`, `15 − 4 = ?`. L6 **11**.
- **recap**: L1 "add the pair lists, then fix the repeats". L2 "at least 2: all-together counts once". L3 `<SignOff text="Safe travels!" />`.

## Traps in one line each
13 = also took two away for noon · 16 = took 9:00 away once · 17 = took nothing away · 18 = counted noon in the lists.

## Thumb
Chip "AMC 8 Practice". Hook **"Who Meets Whom?"**. Figure: the board with route badges 3, 7, 9 and 12 / 18 / 30 min, a bus icon beside each (none greyed: that was the parent's). No 15, no timeline.
