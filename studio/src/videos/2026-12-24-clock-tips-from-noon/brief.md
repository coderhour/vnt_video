# Build brief: 2026-12-24-clock-tips-from-noon
AMC 8-style (Level 4), `amc_practice_amc8_geometry_template:c1-714`. Answer **5π/2 cm** (choice B, index 1). Variant answer **60π cm**.
Parent (NEAR, clock drawing only): `2026-12-01-hands-opposite-after-four`. Reuse its clock face; every scene's content is new.
Prompt (verbatim): "At noon both hands of a clock point straight up. The minute hand is 9 cm long and the hour hand is 6 cm long. When the tip of the minute hand has moved 45π cm, how far has the tip of the hour hand moved?"
Choices: A 5π/4, B 5π/2, C 15π/4, D 5π, E 30π. Lines are 1-based within the scene.

## Global rules
- Minute hand + its trail `#0cc281` green, hour hand + its trail `#7b61ff` violet. Hand lengths drawn 9 : 6 (variant 10 : 8).
- Hands always at true positions: t hours after noon → minute hand t turns, hour hand t/12 of a turn. Move them by tweening t only.
- Each tip leaves a trail along its OWN circle (radius 9 or 6). The trail is the "distance"; never draw a straight line for it.
- Before sol1-time L5 no clock shows 2:30, "2½" or a finished trail. Until then use noon to about 12:20 only.
- 5π/2 (other than in the choices row) and ✓ on B: not before sol1-hour L6. At L5 show `2½ × π` with "= ?".
- 60π: not before variant-answer L5; 3 hours / 3:00 not before variant-answer L2.
- Traps `#ef4343`, correct `#21c45d`. Fractions in KaTeX, no decimals.

## Scenes
- **intro**: big clock at noon; both tips glow, start turning, each drawing a short trail (to about 12:20).
- **question**: clock left at noon, prompt card right. L3 labels "9 cm" and "6 cm" on the hands. L4 "minute tip: 45π cm", "hour tip: ? cm". L5 chips A–E.
- **asked**: L1 curved trail highlighted along the circle, "length of the path". L2 green "45π ✓", violet "?". No "same time" link yet: that is the key step, sol1-time L1.
- **try1**: pause card, question visible, Countdown 5.
- **sol1-time**: L1 both hands linked to one stopwatch "same time". L2 minute hand spotlit. L3 radius 9 drawn, `2 × π × r`. L4 `2 × π × 9 = 18π` "1 turn = 1 hour", full green circle drawn once.
  L5 `45π ÷ 18π = 2½`: the green trail runs round 1, 2, then half a turn with a turn counter. L6 clock lands on 2:30, digital "2:30".
- **sol1-hour**: L1 violet circle radius 6. L2 `2 × π × 6 = 12π`. L3 the circle splits into 12 equal arcs, "12 hours", one arc glows. L4 `12π ÷ 12 = π` on one arc, "π cm per hour".
  L5 arcs fill: 1, 2, then half of the third; `2½ × π = ?`. L6 **5π/2 cm**, ✓ on B, chime at line end.
- **sol2**: L2 row "turns: 12 : 1 → 1/12". L3 the hands side by side, `6/9 = 2/3`. L4 `2/3 × 1/12 = 1/18`. L5 rule card "hour tip = 1/18 of minute tip". L6 `45π ÷ 18 = 5π/2` ✓. L7 tip card "two distances, no time needed".
- **traps**: one card per choice, own small clock each (list below). L3 and L4 belong to the same card D.
- **variant / try2**: bigger clock at noon, labels "10 cm", "8 cm", "hour tip: 4π cm", "minute tip: ?". Countdown 5.
- **variant-answer**: L1 `2 × π × 8 = 16π`. L2 `4π = 1/4 of 16π` → quarter arc from 12 to 3, "3 hours". L3 three green laps, `2 × π × 10 = 20π`. L4 `3 × 20π = ?`. L5 **60π cm**, chime.
- **recap**: L1 flow "one tip's distance → time → other tip's distance". L2 two circles, each with its own trail. L3 SignOff "Bye for now!".

## Traps in one line each
A 5π/4: 6π (π × r) used as the hour tip's circle, half of 12π. C 15π/4: the minute tip's circle 18π used for the hour tip.
D 5π: 9π used as the minute tip's circle → 5 turns, 5 hours. E 30π: 2½ full turns of the hour hand (30 hours).

## Thumb
Chip "AMC 8 Practice", hook **"One Clock, Two Trips?"** ("Trips?" in red). Clock at about 12:20 with a green and a violet trail behind the tips, "9 cm" and "6 cm" on the hands, tag "45π cm" in green and "? cm" in violet. Never 2:30, no 5π/2, no 12 arcs.
Title: "How Far Does the Hour Hand's Tip Go? | AMC 8 Circles".
