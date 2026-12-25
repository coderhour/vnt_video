# Build brief: 2026-12-24-square-corners-by-midnight
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-090`. Answer **22** (choice C, index 2). Variant (noon up to, not including, 8:00 p.m.) answer **15**.
Parent (TWIN): `2026-11-29-clock-right-angles` (same count, 3:00 to 9:00). Reuse its clock and right-angle marker. The first solution is new (laps, not catch-up pairs).
Prompt (verbatim): "From 12:00 noon up to, but not including, 12:00 midnight, how many times do the hour hand and the minute hand of a clock form a right angle?"
Choices: A 11, B 12, C 22, D 24, E 44.
Lines are 1-based within each scene.

## Global rules
- Clock: minute hand green `#0cc281` (long, thinner), hour hand violet `#7b61ff` (short, thicker). Angles from the time t (minutes after 12:00): minute 6t°, hour t/2°, clockwise from 12. Always true to the time shown.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, fractions `\dfrac` (halves as 5½), no decimals. Traps `#ef4343`, correct `#21c45d`. Numbers appear when they are said.
- Before the pause: no arc, no angle label, no speeds. Reveal: ✓ and chime at the END of the answer line. try1 / try2: `<PauseCard>`, `Countdown` 5, question still visible.
- Pre-pause clock: **12:00** (hands together). No right-angle clock (not even 3:00 or 9:00), no lap ring, no hour strip. The right angle in intro / asked is a separate corner icon beside the clock.
- Not before sol1-count L3: 22, ✓ on C, a total. L2 stops at `11 × 2` with an empty box. The lap count 11 is fine from sol1-laps L3 (chip A stays unmarked).
- Not before variant-answer L7: 15. L6 shows `14 + 1` with an empty box.
- Right-angle clocks always at exact times, e.g. 12:16 4/11 and 12:49 1/11, labelled "about :16" and "about :49".

## Scenes
- **intro**: clock at 12:00, corner icon, "?" badge.
- **question**: prompt card from L1, choices by L2; L2 highlight "not including"; L4 chips pulse.
- **asked**: L1 "right angle = 90° apart" with the corner icon. L2 "between two minutes? still counts".
- **sol1-laps**: L1 the two hands as runners on a ring, together at 12. L2 counters "minute hand: 12 times around", "hour hand: once". L3 `12 − 1 = 11` laps gained.
- **sol1-one-lap** (one lap seen from the hour hand, hour hand fixed at the top of a ring): L1 minute hand leaves. L2 marker at ¼ turn ahead. L3 marker at ¾ turn, "¼ left to close". L4 back at the top; "2 per lap".
- **sol1-count**: L1 strip of 11 laps, both ends tagged "noon" / "midnight", hands together. L2 two dots per lap, `11 × 2`. L3 **22**, ✓ on C.
- **sol2**: hour strip with 12 boxes (12, 1, …, 11). L1 clocks at about :16 and :49, two dots in box 12. L2 two dots in every box, no total. L3 `12 × 2 = 24`. L4 zoom on box 2, dot at about 2:27. L5 the second dot slides onto the 2|3 border: clock 3:00. L6 "one moment, count once"; the 8|9 border does the same, clock 9:00. L7 minute hand on the 12, hour-hand ghosts at the 3 and the 9 light up. L8 `24 − 2 = 22`. L9 pill "Pick it: to see where each one falls".
- **traps**: L1 A; L2 B; L3 D (the 3:00 and 9:00 dots doubled in red); L4 E.
- **variant / try2**: clock at 12:00, text "noon up to, not including, 8:00 p.m.".
- **variant-answer**: L1 `360°`, `30°` per hour. L2 `360 − 30 = 330°`. L3 `8 × 330 = 2640°`. L4 `7 × 360 = 2520°`, `7 × 2 = 14`. L5 `2640 − 2520 = 120°` on the lap ring: past the ¼ marker, before the ¾ marker. L6 `14 + 1`. L7 **15**.
- **recap**: L1 "laps gained × 2 per lap". L2 SignOff "Happy corner hunting!".

## Traps in one line each
A 11: one right angle per lap. B 12: one per hour. D 24: two per hour, counts 3:00 and 9:00 twice. E 44: the whole day.

## Thumb
Chip "AMC 8 Practice", hook **"Square Corners?"** (last word red). Clock at 12:00 with a loose corner icon and "?". No 3:00 / 9:00 hands, no number.
