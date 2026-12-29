# Build brief: 2026-12-24-hour-hand-in-middle

AMC 8-style, `amc_practice_amc8_geometry_template:c1-163` (difficulty 4). Answer **2:24** (choice C, index 2).
Variant (same clue between 1:00 and 2:00) answer **1:12**.
Prompt (verbatim): "At a time between 2:00 and 3:00, the hour hand exactly splits in half the angle measured clockwise from the 12 to the minute hand. What time is it?"
Choices: A 2:20, B 2:22, C 2:24, D 2:30, E 2:40.
Parent (NEAR, clock helper and speed rows only): `2026-12-01-mirror-hands-after-two`. Do not reuse its fold / mirror line.
Line numbers are 1-based inside each scene.

## Rules
- Minute hand green #0cc281 (long), hour hand violet #7b61ff (short, thick). Angles exact: minute 6t, hour 30h + t/2, clockwise from 12.
- First part (12 to hour hand) = pale violet sector; second part (hour hand to minute hand) = pale green sector.
- Before the pause the clock with numbers stands at 2:00 only. The "equal parts" sketch is on a BLANK dial (no numbers, no ticks),
  hour hand at 45°, minute hand at 90°, tag "not to scale". Never 2:24, 72°, 144° or an equation before the pause.
- 24 (as a result) first appears at sol1-double L6. 1:12, 12 minutes, 36° only from variant-answer L4 on.
- Shown = said. Numbers at least 48 px, equation rows at least 56 px, `\dfrac` for t/2.

## Scenes
- **intro** L1: big clock at 2:00, a soft question mark between the hands.
- **question** L1 full prompt card + choice row, clock at 2:00 on the left. L2 highlight "2:00 and 3:00". L3 blank dial: arc from the top to the minute hand. L4 the hour hand line splits the arc. L5 chips pulse in order.
- **asked** L1 blank dial: violet sector, tick mark. L2 green sector, same tick mark ("equal").
- **try1** countdown 5, prompt + choices stay.
- **sol1-speeds** L1 row "minute hand: 6° per minute" (360 ÷ 60). L2 "hour hand: ½° per minute" (30 ÷ 60). L3 clock at 2:00, violet arc 60° "head start". L4 rows "hour hand: 60 + t/2", "minute hand: 6t".
- **sol1-double** L1 two equal bars stacked = one long bar; "minute angle = 2 × hour angle". L2 row 2(60 + t/2) = 120 + t. L3 6t = 120 + t. L4 5t = 120. L5 "t = ?". L6 reveal t = 24, clock cuts to 2:24, chip C green, chime at line end. L7 violet arc 72° (60 + 12). L8 green arc 144°, "144 ÷ 2 = 72" with tick.
- **sol2** L1 dashed violet ghost hand appears at double angle. L2 clock at 2:00: ghost on the 4, 120°. L3 tag "ghost: 1° per minute". L4 tag "minute hand: 6° per minute, gains 5°". L5 run the clock 2:00 to 2:24, minute hand catches the ghost; row 120 ÷ 5 = 24. L6 pill "picture a race".
- **traps** one red card at a time, each with its own small clock at that exact time. L1–L3 A: 2:20, frozen grey hour hand on the 2 (60°, 120°), then the true hour hand at 70° and "2 × 70 = 140". L4–L5 B: 2:22, second part tagged 60°, first part "more than 60°". L6 D: 2:30, dashed middle at 90°, hour hand at 75°. L7–L8 E: 2:40, first part one share, second part two shares, "1/3, not 1/2".
- **variant** clock at 1:00, card with the question, no choices, no hint. **try2** countdown 5.
- **variant-answer** L1 "30 + t/2". L2 "6t = 60 + t". L3 "5t = 60". L4 reveal 1:12, clock cuts to 1:12, chime. L5 arcs 36° and 72°.
- **recap** L1 "angle = head start + speed × time". L2 "clue → equation". L3 SignOff text "Look for the fair split!".

## Traps
A hour hand frozen at 60° · B second part fixed at 60° (21.8, about 22 minutes) · D middle is 90°, hand at 75° · E second part double the first (hour hand at one third).

## Thumb
Hook "Fair Split?". Blank dial with the 45° / 90° sketch and two equal tick marks, green + violet hands. No time, no numbers, no choice row.

## As built (differences from the plan)
- Clock code adapted from `2026-12-24-hands-nearest-after-three` (no review.md there yet), not from the parent.
- The blank dial keeps its "12" (the angle is measured from it); no other numbers. The sketch (45° / 90°) also stands in `sol1-double` until the reveal, tagged "not to scale".
- `sol1-speeds`: the speed rows are replaced by the 60 + t/2 and 6t rows on L4. `sol2` L3 shows 2 × ½° = 1°, shortened to "1° per minute" from L4.
- `variant-answer` has a "time: ?" box filled with 1:12, plus 72 ÷ 2 = 36. `recap`: rows stay up until "look", then the SignOff.
- Traps B and E are read as "twenty-two / forty minutes past two" (2:22 and 2:40 were heard as 222 and 240). Holds: sol1-speeds 1.2, variant-answer 1.3.
- Groups that replace each other cut straight over (`Win cut`), no blank frames.
- After review: trap cards switch on the spoken time ("twenty-two", "two thirty", "forty"), not at the line start, so the last result stays 2 s. Clocks have no hour dots; hands end short of the numbers.
