# Build brief: 2026-12-24-clocks-drift-until-match
AMC 8-style, `amc_practice_amc8_arithmetic_template:c2-139` (Level 4). Answer **144 hours = choice A** (index 0). Variant answer **80 hours**.
TWIN of `2026-11-18-two-clocks-drift` (gains 2, loses 1 per hour, answer in days). Here: gains 2, **loses 3** per hour, answer in **hours**.
`2026-11-15-gaining-losing-clocks` has the same rates per DAY; three of its lines are borrowed. `narration.json` + `verify.py` are the contract.
Line numbers are 1-based within a scene.

Prompt (verbatim): "Clock A gains 2 minutes every hour. Clock B loses 3 minutes every hour. Both are twelve-hour clocks and both are set to the correct time at the same moment. They show the same time whenever their readings differ by a multiple of 12 hours. After how many hours do they first show the same time again?"
Choices: A 144, B 240, C 288, D 360, E 720. No bank figure.

## What changes everywhere
- Hands on every face: minute hand green #0cc281, hour hand violet #7b61ff. The clocks themselves are told apart by rim + name chip: **clock A** blue #2f80ed ("+2 min/h"), **clock B** orange #f59e0b ("−3 min/h").
- The label "noon" appears only in `check` (the prompt gives no start time). Before that both faces start at 12:00 with a chip "set right".
- No days anywhere except check L1 ("6 days"). No hours-to-days chip, no "hours, not days" tag.
- GapDial (parent): blue marker steps +2, orange marker steps −3, green arc = the gap.

## Not on screen before its line
- Before the pause: the two faces, at most 3 hourly jumps (asked L1). No gap number, no 5, no 720 except as choice E, no gap dial.
- 5 min: sol1 L3. 720 as the lap: sol1-match L3. 144 as a result: sol1-match L5 (its ? before that). 80: variant-answer L3.
Faces before the pause show drifts of at most 15 of 720 minutes, so nothing can be measured.

## Scenes
- **intro**: two faces at 12:00, chips "fast" / "slow". No numbers.
- **question**: parent's layout; new prompt + choice row, both up by L1. L3 highlight +2 and −3. L4 highlight the "multiple of 12 hours" sentence. L5 "how many hours". L6–L7 choices light as read.
- **asked**: L1 faces jump: A 12:00, 1:02, 2:04, 3:06; B 12:00, 12:57, 1:54, 2:51. L2 goal card "first time both faces show the same time".
- **try1**: pause card, Countdown 5.
- **sol1**: parent's table hours | A | B | gap. L2 row `1 | +2 | −3`. L3 gap `2 + 3 = 5 min`. L4 rows `2 | +4 | −6 | 10`, `3 | +6 | −9 | 15`.
- **sol1-match**: L1–L3 as the parent. L4 `720 ÷ 5 = ?`. L5 **144 hours**, chip A green, chime at line end.
- **sol2** (new): L1 a row of 12 empty blocks, "1 h of gap" on the first. L2 `60 ÷ 5 = 12`, the first block fills, tag "takes 12 h". L3 blocks fill one by one, `12 × 12 = 144`. L4 "when to use" pill. Keep two colours: green = hours of gap, grey = hours that pass.
- **check** (key visual): two big faces. L1 `144 ÷ 24 = 6 days`, chip "true time: noon". L2 `2 × 144 = 288 min`. L3 face A jumps to 4:48. L4 `3 × 144 = 432 min`. L5 `12:00 − 7 h 12 min = 4:48`, face B jumps to 4:48, "=" between.
- **traps**: one red card per line. L1 B `720 ÷ 3 = 240`, "only clock B". L2 D `720 ÷ 2 = 360`, "only clock A". L3 `2 + 3 = 5` green. L4 C `720 ÷ 2 1/2 = 288`, "average". L5 mini timeline: matches at 144 ("first") and 288 ("second"). L6 E `720` with a "min" chip.
- **variant** / **try2**: two new faces, chips "+5 min/h" and "−4 min/h". No choices.
- **variant-answer**: L1 `5 + 4 = 9`. L2 `720 ÷ 9 = ?`. L3 **80 hours**. L4 `5 × 80 = 400`, `4 × 80 = 320`, `400 + 320 = 720`. Don't show a clock reading here (80 h is not a whole number of days).
- **recap**: L1 "opposite drifts → add". L2 "12-hour face → match when the gap = 12 h". L3 `<SignOff text="See you next time!" />`.

## Traps in one line each
240 = only clock B drifts · 288 = average of the drifts (really the second match) · 360 = only clock A drifts · 720 = the gap in minutes.

## Thumb
Chip "AMC 8 Practice". Hook **"Fast Meets Slow"**. Figure: two faces at 12:00 with "+2 min/h" and "−3 min/h". Never 4:48, never 144, never a gap of 12 h.
