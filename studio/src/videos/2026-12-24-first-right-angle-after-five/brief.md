# Build brief: 2026-12-24-first-right-angle-after-five
AMC 8-style, `amc_practice_amc8_geometry_template:c1-162`. Answer **10 10/11 minutes** (choice B, index 1; = 120/11). Variant (first right angle after 7:00) answer **21 9/11 minutes** (= 240/11).
Parent (reuse its clock and scenes): `2026-12-01-hands-opposite-after-four`. There: 4:00, opposite, minute hand gets ahead. Here: 5:00, right angle, the hour hand is STILL ahead.
Prompt (verbatim): "How many minutes after 5:00 do the hands of a clock first form a right angle?"
Choices (KaTeX `\dfrac`): A 9 3/13, B 10 10/11, C 16 4/11, D 27 3/11, E 43 7/11. Lines are 1-based within the scene.

## Global rules
- Clock, sizes and layout as in the parent, but hand colours: minute `#0cc281` (green), hour `#7b61ff` (violet). Angles always driven by t: minute 6t°, hour 150 + t/2° (variant 210 + t/2°).
- Before the pause the clock shows ONLY 5:00 (0° and 150°): true time, no ghost hands, no arc, no 90° wedge on the dial.
- Not before sol1-solve L7: 10 10/11, 120/11, ✓ on B, "5:10", "5:11", hands near 65°/155°. sol1-solve L6 shows the "× 2/11" tag, no result.
- Not before variant-answer L6: 21 9/11, 240/11, hands near 131°/221°. The L4 row stops at `120 ÷ 11/2`.
- Never the parent's 120° start, 180°, 300, 600/11, "opposite", "Tariq" or 4:00. (120 here = degrees to gain in the variant and the 120 of 120/11.)
- Fractions `\dfrac`, no decimals, math ≥ 48 px. Colours: traps `#ef4343`, correct `#21c45d`.

## Scenes
- **intro**: big clock at 5:00 from frame 0; a bell ring/pulse on "strikes"; on "square corner" a dashed corner icon with "?" BESIDE the clock.
- **question**: parent layout, clock left. L2 chip "5:00". L3 highlight "first" and "right angle". L4 chips A–E as read.
- **asked**: L1 row "right angle = 90° apart" with a small separate square-corner icon. L2 row "the FIRST time after 5:00".
- **try1**: pause card, Countdown 5.
- **sol1-hands**: L1 clockwise arrow from the 12. L2 labels "0°" and "hour hand on the 5". L3 five 30° steps light 12→5, then `5 × 30° = 150°`.
  L4 two small dials: 60 min = full turn / one number. L5 rows `6° per min`, `\dfrac{1}{2}° per min`. L6 rows `minute: 6t`, `hour: 150 + \dfrac{t}{2}`.
- **sol1-solve**: L1 violet wedge "lead 150°", minute hand creeps a little (stop at t ≈ 4). L2 lead bar: 150 at the start, a mark at 90 "first right angle" (bar only, clock still).
  L3 row "hour hand = minute hand + 90°". L4 `6t + 90 = 150 + \dfrac{t}{2}`. L5 `\dfrac{11t}{2} = 60` (terms travel). L6 tag `× \dfrac{2}{11}`. L7 **10 10/11**, ✓ on B, chime at line end.
- **sol1-check**: L1 `\dfrac{120}{11}`, `11 × 10 = 110`, "10 left over". L2 tween t 0 → 120/11; numeral 2 glows, small arc "a bit past". L3 numeral 5 glows, the same small arc; right-angle marker at the hub, "3 numbers = 90°".
- **sol2**: clock back to 5:00. L1 wedge "gap". L2 `6 − \dfrac{1}{2} = \dfrac{11}{2}`. L3 gap bar 150 → 90, bracket `150 − 90 = 60`. L4 `60 ÷ \dfrac{11}{2} = \dfrac{120}{11}`, the clock runs to it, green ✓. L5 card "chasing hands → watch the gap".
- **traps** (2×2 cards, mini clocks true to time): L1–L2 A; L3–L4 C (mini clock at 16 4/11: gap 60°); L5–L6 D (overlap at ≈163.6°); L7–L8 E (minute ≈261.8°, hour ≈171.8°, green right-angle marker, tag "second").
- **variant / try2**: clock at 7:00 (0° and 210°), question only, no arc.
- **variant-answer**: L1 seven 30° steps clockwise 12→7, `7 × 30° = 210°` (clockwise lead, not the short way 150°). L2 lead bar 210 → 90. L3 `210 − 90 = 120`. L4 `120 ÷ \dfrac{11}{2}`.
  L5 empty box, clock runs. L6 **21 9/11**, chime. L7 `\dfrac{240}{11}`, `11 × 21 = 231`, "9 left over".
- **recap**: L1 card "degrees to gain = gap now − gap you want" (while chasing). L2 "÷ 11/2° each minute". L3 SignOff "Have a great evening!".

## Traps in one line each
A: 60 ÷ 13/2, speeds added. C: 90 ÷ 11/2, gains 90 instead of ending at 90. D: 150 ÷ 11/2, hands overlap. E: 240 ÷ 11/2, the second right angle.

## Thumb
Chip "AMC 8 Practice", hook **"How Soon to 90°?"** ("90°?" in red). Clock at 5:00, big. NOT the parent's red half-turn arc; no wedge, no answer position.
Title: "First Square Corner After 5:00: When? | AMC 8 Clock Angles".

## As built (differences from the plan above)
- asked: also shows the question card and the choices.
- sol1-hands L4: each small dial shows ONE hand (never a right angle by accident); L5 rows show `360° ÷ 60` and `30° ÷ 60`.
- sol1-solve L5: in-between row `6t − t/2 = 150 − 90 → 5½t = 11t/2 = 60` instead of travelling terms. sol2 L2 also shows `5½`.
- sol2: the gap bar shows 150, the 90 mark and "gain 60°" in L3, and shrinks in L4 together with the clock.
- variant-answer: the clock starts 1 s before "twenty-one" and lands after it, so the answer position isn't shown early; the bar leaves at L7.
- recap L3: the clock just before 5:11 with the corner, SignOff from "Have a great evening!".
