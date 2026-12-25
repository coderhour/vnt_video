# Build brief: 2026-12-24-straight-hands-ten-later
AMC 8-style, `amc_practice_amc8_geometry_template:c1-157`. Answer **125** (choice D, index 3). Variant (opposite between 9:00 and 10:00, 20 minutes later) answer **70°**.
Nearest videos (NEAR, borrow a clock only): `2026-11-17-clock-hands-angle`, `2026-12-01-hands-opposite-after-four` (asks WHEN; here the time is not needed).
Prompt (verbatim): "At a time between 3:00 and 4:00, the hands of a clock point in exactly opposite directions. What is the measure, in degrees, of the smaller angle between the hands 10 minutes later?"
Choices: A 55, B 115, C 120, D 125, E 235.
Lines are 1-based within each scene.

## Global rules
- Clock: minute hand green `#0cc281` (long, thinner), hour hand violet `#7b61ff` (short, thicker). Angles from the time t (minutes after 12:00): minute 6t°, hour t/2°, clockwise from 12. Always true to the time shown.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, fractions `\dfrac` (halves as 5½), no decimals. Traps `#ef4343`, correct `#21c45d`. Numbers appear when they are said.
- Before the pause: no arc, no angle label, no speeds. Reveal: ✓ and chime at the END of the answer line. try1 / try2: `<PauseCard>`, `Countdown` 5, question still visible.
- Start clock: t = 180 + 540/11, i.e. 3:49 1/11: minute hand 294 6/11°, hour hand 114 6/11°, exactly opposite. No time label before sol2-flip L4.
- Before the pause only the straight-line clock is drawn (180°, unlabelled, not a choice). Never the hands 10 minutes later, no turning arrows.
- Not before sol1-hour L4: 125, ✓ on D. L3 stops at `120 + 5` with an empty box.
- Not before variant-answer L4: 70. L3 shows `60 + 10` with an empty box.

## Scenes
- **intro**: straight-line clock, a "10 min later: ?" card.
- **question**: prompt card from L1, choices by L2; L3 highlight "exactly opposite"; L4 "10 minutes later" and "smaller angle"; L5 chips pulse.
- **asked**: L1 a line drawn through both hands. L2 "time: ?" tag.
- **sol1-start**: L1 `180°`. L2 `10 × 6° = 60°`, ONLY the minute hand turns 60° clockwise (over the top, toward the hour hand). L3 `180 − 60 = 120`, wedge between the hands. The hour hand stays at its start: tag "hour hand waiting".
- **sol1-hour**: L1 `30° per hour → 5° in 10 min`. L2 hour hand turns 5° clockwise, wedge opens. L3 `120 + 5`. L4 **125°**, ✓ on D. L5 "less than a half turn ✓".
- **sol2-gain**: clock back to the start. L1 tag "gap". L2 `6 − ½ = 5½`. L3 `10 × 5½ = 55°`.
- **sol2-flip**: L1 arc measured clockwise from the hour hand to the minute hand: `180 + 55 = 235°`. L2 the arc flips to the other side. L3 `360 − 235 = 125`. L4 "about 3:49, not needed". L5 pill "Pick it: one gain, not two hands".
- **traps**: L1 A; L2–L3 B; L4 C; L5 E.
- **variant / try2**: straight-line clock at 9:16 4/11 (minute hand 98 2/11°, hour hand 278 2/11°), no time label.
- **variant-answer**: L1 `180°`. L2 minute hand turns `120°`, `180 − 120 = 60`. L3 hour hand turns `10°`, `60 + 10`. L4 **70°**. L5 `5½ × 20 = 110`, `180 − 110 = 70`.
- **recap**: L1 "known moment + gain". L2 "past a half turn → other side". L3 SignOff "Happy guessing!".

## Traps in one line each
A 55: the gain alone, forgets the 180. B 115: speeds added, 180 − 65. C 120: hour hand left still. E 235: the long way around.

## Thumb
Chip "AMC 8 Practice", hook **"Then It Bends!"** ("Bends!" red). The straight-line clock, big, no labels, no later position.
