# Build brief: 2026-12-24-square-corner-half-day
AMC 8-style (Level 4), `amc_practice_amc8_arithmetic_template:c2-149`. Answer **22** (choice C, index 2). Variant answer **118**.
Nearest (NEAR): `2026-11-15-second-minute-hands`; best to borrow drawing from: `2026-11-29-clock-right-angles` (clock face, right-angle mark). Scripts differ.
Prompt (verbatim): "Between noon and midnight (not counting noon or midnight themselves), how many times do the hour hand and the minute hand of a clock make a right angle of 90 degrees?"
Choices: A 11, B 21, C 22, D 24, E 44. Lines are 1-based within the scene.

## Global rules
- Minute hand `#0cc281` green, hour hand `#7b61ff` violet, second hand (variant) amber. True positions always; move hands by tweening t only.
- Right-angle mark (small square) appears only when the hands are exactly 90° apart.
- Before sol1-count: no running total above 2, no list of times. "11 turns" not before sol1-count L2. 22 (outside the choices row) and ✓ on C not before sol1-count L5.
- 118 not before variant-answer L5; 59 not before variant-answer L2.
- Never write "the hands meet 11 times": strictly between noon and midnight they meet 10 times. 11 is the number of full turns GAINED.
- Traps `#ef4343`, correct `#21c45d`.

## Scenes
- **intro**: clock running from noon; at about 12:16 the square mark flashes, "how often?".
- **question**: clock left, prompt card right. L3 highlight "right angle of 90°". L4 strip "noon → midnight" with OPEN dots at both ends. L5 chips A–E.
- **asked**: L1 minute hand sweeps, hour hand creeps. L2 two small dials: green hand 90° clockwise ahead of violet, and 90° behind; both ticked. No times.
- **try1**: pause card, question visible, Countdown 5.
- **sol1-turn** (key visual: the view from the hour hand). A second dial where the violet hand is FIXED pointing up and only the green hand turns by the gain.
  L1 real clock left, "ride-along" dial right. L2 both hands together, gain 0. L3 gain 1/4 turn, square mark, counter 1. L4 gain 3/4 turn, square mark on the other side, counter 2.
  L5 gain 1 full turn, hands together, loop arrow. L6 card "1 turn gained → 2 right angles".
- **sol1-count**: L1 "minute hand: 12 turns". L2 "hour hand: 1 turn", `12 − 1 = 11 turns gained`. L3 strip ends: two mini clocks at 12:00 with hands together, "no right angle". L4 `11 × 2 = ?`. L5 **22**, ✓ on C, chime at line end.
- **sol2**: L2 `360°` and `30°`. L3 `360 − 30 = 330° per hour`. L4 `12 × 330 = 3960°`. L5 a long bar of gain, first tick at 90°, next at 270°, "+180°".
  L6 the bar cut into 180° pieces, `3960 ÷ 180 = 22`. L7 a dot in the middle of each piece. L8 tip card "hands don't start together → use degrees".
- **traps**: L1 card D `12 × 2 = 24`. L2 table of the 12 clock hours with their counts 2 2 1 2 2 2 2 2 1 2 2 2 (starting at the 12 o'clock hour), the 2 o'clock hour glows.
  L3 two mini clocks: about 2:27 and exactly 3:00; the 3:00 one slides into the 3 o'clock hour. L4 the 8 o'clock hour glows (about 8:27; the next is exactly 9:00), `24 − 2 = 22`. L5 card A. L6 card B with a midnight clock. L7 card E "noon to noon".
- **variant / try2**: clock with second hand (amber) and minute hand (green) ONLY, both straight up; strip "12:00 → 1:00" with open ends. Countdown 5.
- **variant-answer**: L1 "60 turns", "1 turn". L2 `60 − 1 = 59`. L3 both ends straight up. L4 `59 × 2 = ?`. L5 **118**, chime.
- **recap**: L1 "turns gained, not turns made". L2 "× times per turn gained". L3 SignOff "See you around!".

## Traps in one line each
A 11: turns gained, not doubled. B 21: one taken off for midnight, which has no right angle. D 24: two in every clock hour, but the 2 and 8 o'clock hours have one. E 44: a whole day.

## Thumb
Chip "AMC 8 Practice", hook **"When Do They Square Up?"** ("Square Up?" in red). Real clock at about 12:16 with a square mark between the hands, tag "noon → midnight". No list of times, no 11, no 22.
Title: "Clock Hands at 90°: Count Them All | AMC 8 Clock Angles".
