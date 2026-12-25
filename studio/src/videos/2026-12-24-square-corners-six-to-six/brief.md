# Build brief: 2026-12-24-square-corners-six-to-six

AMC 8-style explainer, badge "AMC 8-style · Level 4". Question `amc_practice_amc8_arithmetic_template:c1-585` (difficulty 4). TWIN: `2026-11-29-clock-right-angles`.
Answer **22 (choice C, index 2)**. Variant answer **88 (60° angles in two days from 6 a.m.)**. 40 lines; `caption_digits` on. Line numbers are 1-based in each scene.

Prompt (verbatim): "How many times between 6:00 a.m. and 6:00 p.m. on the same day do the hour hand and the minute hand of a clock form a right angle?"
Choices, in this order: A 11, B 12, C 22, D 24, E 44

## Shared visual: the clock (as in `2026-12-01-hands-opposite-after-four`)
SVG, center (560, 470), radius 300, 60 ticks, 12 numerals at radius 250. A hand at angle a (clockwise from the 12) points to
(cx + r sin a, cy - r cos a). **Minute hand length 255, green #0cc281; hour hand length 170, violet #7b61ff.** Always drive both hands from
one time t (minutes after the start): minute 6t, hour start + t/2. Never tween the hands separately. Solution scenes: scale 0.7 at (380, 470),
equations on the right (x 820-1880), >= 56 px, `\dfrac`, one equation per row. No decimals on screen. Degrees with the ° sign.
Trap cards red #ef4343, correct choice green #21c45d with a check mark. Chime at the END of each reveal line.

## Not on screen too early
(The row's nearest video is `2026-12-01-hands-race-to-twelve`; the real parent is the second one, named above.)
- Before sol1-pair L7: no 22 (except in choice C), no "11 × 2 =", no check on C. "11 laps" only from sol1-laps L3.
- Intro, question, asked, try1: no lap counter, no tally of right angles. The asked icon is a separate small 90° corner.
- Variant card: question only. 44 laps from variant-answer L2, 88 from L5.

## Scenes
- **intro** (1): big clock at 6:00 (minute 0°, hour 180°); a square-corner symbol with "?".
- **question** (4): prompt card and five chips up on L1; a day bar 6 a.m. to 6 p.m. (L2); highlight "right angle" (L3); pulse chips (L4).
- **asked** (2): parent's corner icon with 90°; clock at 6:00 with a dashed straight line, both ends of the day bar crossed out.
- **try1**: pause card, `<Countdown seconds={5}>`.
- **sol1-laps** (3): "12 hours"; counters 12 turns / 1 turn while the clock fast-forwards; 12 - 1 = 11 laps.
- **sol1-pair** (7): parent's sol1-pair, one lap only. L2 start 6:00, the hands opposite, then the catch (t = 360/11 min, both hands at 196.4°). L3 right angle before (t = 180/11 min: minute 98.2°, hour 188.2°). L4 right angle after (t = 540/11 min: minute 294.5°, hour 204.5°). L5 tag "2 per lap". L6 11 × 2 = box; L7 reveal 22, chip C green.
- **sol2** (7): a strip of 12 hour boxes 6 to 5. L1 most fill with 2 dots. L2 the 6 box: 6:16, 6:49. L3 the 8 box: 8:27. L4 the 9:00 dot sits on the border and moves into the 9 box. L5 same at 3:00: the 2 box has 1 dot. L6 10 × 2 = 20, 2 × 1 = 2, 20 + 2 = 22. L7 tag "short span: list the hours".
- **traps** (5): the same strip; L2 the border dots at 9:00 and 3:00 flash red (counted twice), 24 - 2 = 22; L4 one lap with its two corners; L5 a 24-hour bar with the second half grey.
- **variant / try2 / variant-answer** (2, 1, 5): "6 a.m., two whole days, 60°"; L1 48 hours = 4 × 12, 11 laps each; L2 44 laps; L3 one lap with two 60° wedges (minute hand 60° behind, 60° ahead); L4 44 × 2 = box; L5 reveal 88.
- **recap** (2): card "laps × times per lap"; `SignOff` text "See you next time!".

## Traps (one line each)
- A 11: only one right angle per lap (bank note).   - B 12: one per hour, but ten of the twelve hours have two.
- D 24: two in every hour, which counts 9:00 and 3:00 twice (bank note).   - E 44: a whole day of 24 hours.

## Thumb (`ThumbFrame`, 1280x720)
Hook "Count the Corners" (last word red). Figure: clock at 3:00 (minute 0°, hour 90°) with a red square-corner mark at the hub. No number, no answer.
