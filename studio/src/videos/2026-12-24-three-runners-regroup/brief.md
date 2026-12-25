# Build brief: 2026-12-24-three-runners-regroup

Question `amc_practice_amc8_arithmetic_template:c1-444`. Answer **600** = choice **E** (index 4). Variant answer **240**. NEAR: `2026-12-01-three-runners-track` (counts passes; its oval track + runner dots can be reused, but not its speeds, 360 m label or pass counter).
Prompt (verbatim): "Three runners start together at the same spot on a 600-meter track and run in the same direction at 4, 6 and 7 meters per second. After how many seconds are all three together again for the first time?"
Choices: A 100, B 150, C 200, D 300, E 600.

## Global
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within each scene. Level 4 of 5; chip "AMC 8-style". Shown == said.
KaTeX >= 48 px, one idea per row. Traps red #ef4343, correct #21c45d. Choice chips A-E on screen by question L2-3, highlighted as read; no tick before the reveal.
try1 / try2: pause card, 5 s countdown, question + figure still visible. Reveal lines get the one strong motion beat and a soft chime at the end of the line.
## Shared figure
Circular track, label "600 m", start tick at the top, all run clockwise. Dots: Green #0cc281 = 4 m/s, Purple #7b61ff = 6 m/s, Orange #f59e0b = 7 m/s.
Positions at time t (fraction of a lap from the start): Green 4t/600, Purple 6t/600, Orange 7t/600, mod 1. Compute them, never eyeball.
Before the pause the dots only leave the start (t from 0 to about 20 s) and there is no clock.

## Scenes
- intro L1: three dots at the start tick, then they spread a little.
- question L2-6: verbatim card; L3 "600 m" and a direction arrow; L4 speed tags; L5 underline "all three" and "first time"; L6 chips.
- asked L1: three dots stacked in one ring; L2 the ring slides to another place on the loop with "?".
- sol1-pair1: L1 colour names. L2 the gap arc between two dots grows to a full circle. L3 Purple - Green: +2 m each second. L4 600 / 2 = 300 s; dots at t = 300: Green 0, Purple 0, Orange 1/2 lap. L5 highlight Orange opposite, "half a lap".
- sol1-pair2: L1 Orange - Purple: +1 m each second. L2 "1 lap = 1 second per meter" (do not write 600 s yet). L3 gap arc not full, all three crossed out. L4 Purple - Green gap = 2 full laps. L5 "?" ring. L6 **600 seconds**, chip E ticks. L7 laps 4, 6, 7, all at the start.
- sol2: Green frozen at the top (bike icon beside it); L2 speeds relative to Green: +2, +3. L3 Purple 300 s. L4 Orange 600 / 3 = 200 s. L5 two rows: 300, 600 and 200, 400, 600. L6 ring both 600s, "least common multiple". L7 note.
- traps: small track snapshot per choice. A 100: Purple at the start, Orange 1/6 lap past it, Green 2/3 lap. B 150: Green at the start, Purple 1/2 lap, Orange 3/4. C 200: Orange and Green together at 1/3 lap, Purple at the start. D 300: Purple and Green at the start, Orange 1/2 lap. L5 "all three!".
- variant: track "480 m", speeds 3, 7, 9 (same colours, slow to fast). No choices.
- variant-answer: L1 relative +4, +6. L2 480/4 = 120, 480/6 = 80. L3 rows 120, ? and 80, 160, ?. L4 **240 seconds**. L5-6 all three dots at the BOTTOM of the track (1/2 lap); 3 x 240 = 720 = 1 1/2 laps.
- recap: L1 the two matching lists. L2 SignOff "On your marks!".

## Not on screen before
300 s and 200 s as times: sol1 / sol2 (chips excepted). "600 s": sol1-pair2 L6 ("600 m" is fine throughout). 240 and "halfway": variant-answer L4-5.
## Thumb
Hook "All Three Again?"; figure: track with three spread dots and speed tags 4, 6, 7 m/s. No times, no dots stacked at the start.
