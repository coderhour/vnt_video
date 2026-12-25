# Build brief: 2026-12-24-toy-clock-eight-numbers

AMC 8-style, `amc_practice_amc8_geometry_template:c1-172` (difficulty 4). Answer **120** (choice D, index 3).
Variant (numbers 1 to 10, 10 on top, 7:30) answer **90**.
Prompt (verbatim): "A toy clock has the numbers 1 to 8 evenly spaced around its face, with 8 at the top. Its hour hand goes around once every 8 hours, and its minute hand goes around once every 60 minutes. What is the measure, in degrees, of the smaller angle between its hands at 5:20?"
Choices: A 40, B 75, C 105, D 120, E 240.
Parent: none (NEAR; the row's `2026-11-17-clock-hands-angle` is a normal clock). New clock helper `<Toy n h m top />`.
Line numbers are 1-based inside each scene.

## Rules
- Minute hand green #0cc281 (long), hour hand violet #7b61ff (short, thick). Exact angles from the top, clockwise: number k at k·360/n, hour hand (h + m/60)·360/n, minute hand 6m.
- Before the pause: the 8-number face WITHOUT hands, plus a digital tag "5:20". Drawn hands would let a viewer measure the angle.
- 120 as a result only from sol1-gap L4. The minute hand's own angle is also 120°: never print a degree value for it before then (sol1 works in steps).
- Variant answer 90 and the 10-face hands only from variant-answer. (90 also shows in sol1-gap L3 as two steps: clear it well before.)
- Shown = said. Numbers at least 48 px, equation rows at least 56 px, `\dfrac`.

## Scenes
- **intro** L1: toy clock face pops in, numbers 1 to 8 one by one, 8 at the top, no hands.
- **question** L1 full prompt card + choice row, face at left. L2 the 8 at the top glows. L3 tags "hour hand: 1 turn in 8 hours", "minute hand: 1 turn in 1 hour". L4 digital tag 5:20. L5 chips pulse.
- **asked** L1 small generic sketch: two rays at 70° with both arcs, short one bright, "not to scale". L2 the spacing arc between the 8 and the 1 with "?".
- **try1** countdown 5, prompt + choices stay.
- **sol1-hands** L1 arc from 8 to 1 = "1 step", then 8 arcs light up. L2 violet hand on the 5, five steps counted. L3 it creeps to 5⅓. L4 green hand row "8 × 1/3 = 8/3 steps". L5 green hand at 2⅔, between 2 and 3.
- **sol1-gap** L1 row 5⅓ − 2⅔ = 2⅔, gap sector shaded. L2 360 ÷ 8 = 45. L3 sector cut into 45 + 45 + 30, rows "2 steps = 90°", "2/3 step = 30°". L4 reveal 120°, chip D green, chime at line end. L5 outer arc 240°.
- **sol2** new look: two pies (green, violet), no step marks. L1 a whole turn. L2 green pie 1/3. L3 row 5⅓ = 16/3, tag "hours past the top". L4 violet pie 16/3 ÷ 8 = 2/3. L5 2/3 − 1/3 = 1/3, 360 ÷ 3 = 120. L6 pill "nice part of an hour".
- **traps** red cards. L1–L3 C 105: hour hand frozen on the 5; 5 × 45 = 225, 225 − 120 = 105; then +15° creep. L4–L6 A 40: a grey 12-face beside the toy face; 5 × 30 + 10 = 160, 160 − 120 = 40; steps 30° vs 45°. L7–L8 B 75: toy face with 1 at the top, the 5 four steps around, "45° short". L9 E 240: long arc.
- **variant** 10-number face without hands, tag 7:30. **try2** countdown 5.
- **variant-answer** L1 360 ÷ 10 = 36. L2 hands at 7½ and 5 steps. L3 2½ steps, 72 + 18. L4 reveal 90°, chime.
- **recap** L1 "size of a step → place both hands → gap". L2 hour hand creeping. L3 SignOff text "Build your own clock!".

## Traps
A 30° steps of a 12-hour face · B the 1 placed at the top · C hour hand frozen on the 5 · E the larger angle.

## Thumb
Hook "Only 8 Numbers?". The 8-number face, big, no hands, small tag "5:20". No degrees, no choice row.
