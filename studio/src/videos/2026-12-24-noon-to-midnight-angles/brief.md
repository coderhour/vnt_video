# Build brief: 2026-12-24-noon-to-midnight-angles
AMC 8-style (Level 5), `amc_practice_amc8_mock_test_template:c2-400`. Answer **36** (choice C, index 2: every :00, :20, :40). Variant (multiples of 8°) answer **45** (every 16 minutes).
Parent: `2026-10-30-clock-whole-angles` (older style, Level 4, one hour 1:00–1:59, whole-number angles). Reuse its `Clock` component and speed / test scenes; the rest is new.
Prompt (verbatim): "From 12:00 noon up to but not including 12:00 midnight, there are 720 times that are an exact number of minutes (12:00, 12:01, and so on). At how many of these times is the smaller angle between the hour hand and the minute hand a multiple of 10°? (Count 0° as a multiple of 10°.)"
Choices: A 12, B 24, C 36, D 72, E 144. Lines are 1-based within the scene.

## Global rules
- Hands: minute `#0cc281` green, hour `#7b61ff` violet, true angles (minute 6t°, hour t/2°, t = minutes after noon). Move them by tweening t only.
- Not before count L3: "every 20 minutes", :20/:40 marks. Not before count L5: 36, ✓ on C. count L4 shows `720 ÷ 20` with no result.
- Before the pause no clock shows an angle value; its times are 12:00 to about 12:07 only (never 12:20 or 12:40).
- Not before variant-answer L3: "every 16 minutes"; not before L5: 45 (don't show `360 ÷ 8 = 45` at L1, only "360 ÷ 8, remainder 0"). No choices on the variant card.
- Never the parent's "30 − 5½m", "1:00–1:59", 60 times, 30 pairs, "Level 4".
- Traps `#ef4343`, correct `#21c45d`. Show halves as `\dfrac{1}{2}`, no decimals. Math ≥ 48 px.

## Scenes
- **intro**: big clock from 12:00, minute steps; three pills "10°", "20°", "30°" pop as said, then "how often?".
- **question**: clock left, prompt card right. L2 strip "12:00 noon → 12:00 midnight" with an OPEN dot at midnight. L3 chip "720 times". L4 highlight "smaller angle", "multiple of 10°". L5 chips A–E as read.
- **asked**: L1 row `0°, 10°, 20°, …, 180°`, 0° ticked. L2 the same clock moves to 12:07 with two arcs, the short one highlighted, no values (as built: no separate dial).
- **try1**: pause card, Countdown 5.
- **speeds** (parent scene): L1–L2 `360° ÷ 60 = 6°` per min; L3 `30° ÷ 60 = \dfrac{1}{2}°`; L4 `6 − \dfrac{1}{2} = 5\dfrac{1}{2}`.
- **formula**: L1 clock at 12:00, both hands up; row `gain = 5\dfrac{1}{2}t`. L2 clock runs to 1:40 (minute 240°, hour 50°), `5\dfrac{1}{2} × 100 = 550`. L3 `550 − 360 = 190 > 180`. L4 `360 − 190 = 170°` on the short wedge.
- **turns**: L1 the two rows glow ("− 360" and "360 −"). L2 `360 = 36 tens` must NOT be shown (36 leaks): show "360 ends in 0 ✓". L3 question row "`5\dfrac{1}{2}t` a multiple of 10?".
- **count**: L1 `11t` "multiple of 20". L2 `20 = 2 × 2 × 5`, "no 11 inside", 11 greyed out, `t` = multiple of 20. L3 strip noon → midnight with dots every 20 min (no counter). L4 `720 ÷ 20`. L5 **36**, ✓ on C, chime at line end.
- **sol2**: L1 empty table "minutes / gain / last digit" (left; each step's rule on the right), "ends in 0 = multiple of 10". L2 `2 → 11`. L3 `3 → 16\dfrac{1}{2}` ✗. L4 odd rows drop out, "+2 min = +11°". L5 rows 11, 22, 33, 44, last digits 1, 2, 3, 4 highlighted.
  L6 jump to row 10: 110, last digit 0; "10 steps × 2 min = 20 min". L7 dial with :00, :20, :40 marked. L8 `12 × 3 = 36`. L9 card "repeating pattern → count its laps".
- **traps** (one card per choice, mini clock true to time): L1 A 12 with 12:20 → 110° ✓. L2 B 24 `720 ÷ 30`, 12:30 → 165° ✗. L3–L4 D 72 `720 ÷ 10`, 12:10 → 55° ✗, marks :10 :30 :50 red.
  L5 E 144 `720 ÷ 5`, 12:05 → `27\dfrac{1}{2}°` ✗.
- **variant / try2**: card "same 720 times · smaller angle a multiple of 8°? (0° counts)", clock at 12:00. Countdown 5.
- **variant-answer**: L1 a clock makes one full turn (stays until L5), "360 ÷ 8: nothing left over". L2 `5\dfrac{1}{2}t` "multiple of 8". L3 `11t` "multiple of 16" → `t` "multiple of 16". L4 `720 ÷ 16`. L5 **45**, chime, noon-to-midnight strip with dots every 16 min.
- **recap**: L1 "gain = rate × time". L2 "360° fits the pattern → forget full turns". L3 SignOff "See you soon!" (clock at 12:20, 110°).

## Traps in one line each
A: whole hours only. B: every 30th minute (12:30 is 165°). D: every 10th minute (12:10 is 55°). E: every 5th minute (12:05 is 27½°).

## Thumb
Chip "AMC 8 Practice", hook **"Which Minutes Fit?"** ("Fit?" in red). Clock at 12:07 with a small "10°, 20°, 30°…" tag beside it. Never 12:20/12:40, no dots every 20 minutes, no 36.
Title: "10°, 20°, 30°: How Often by Midnight? | AMC 8 Clock Angles".
