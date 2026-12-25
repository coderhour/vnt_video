# Builder brief: 2026-12-24-red-and-green-flash
Question `amc_practice_amc8_mock_test_template:c2-172` (AMC 8, level 4). Answer **8, index 2, choice C** (28, 64, 100, 136, 172, 208, 244, 280). Variant answer **5** (14, 44, 74, 104, 134).
Nearest video: `2026-12-01-both-lights-green` (NEAR: borrow only the two-strip layout; its lights stay green for a while, ours flash for a moment). Line numbers are 0-based.

Prompt (verbatim): A red light flashes every \(12\) seconds, first at \(4\) seconds. A green light flashes every \(18\) seconds, first at \(10\) seconds. How many times do both lights flash at the same moment from \(0\) to \(300\) seconds?
Choices: A 6, B 7, C 8, D 9, E 10.

## Figure
Two lamps on the left (red #ef4343 with label "red", green #0cc281 with label "green"; labels always, for colour-blind kids) and two time strips running right, a dot per flash.
BEFORE the pause: one dot per strip, at 4 and at 10, then a break mark and "300 s" at the far end. No other dots and no tick scale: nobody can count matches or read the 28.
In sol1 a true scale: 0-120 s at 12 px per second; for the full 0-300 list, 5 px per second.
A match = both dots joined by an orange vertical line with the time below.

## Scenes
- **intro**: two dark lamps; red flashes, then green, never together.
- **question**: prompt card, lamps, strips, choice row. L1 "every 12 s, first at 4 s". L2 "every 18 s, first at 10 s". L3 "0 to 300 s", goal highlight. L4 choices as read.
- **asked**: L0 dots at 4 and 10 pulse, then an empty orange "match" marker with "?".
- **try1**: `<Countdown seconds={5}>`, question visible.
- **sol1-first**: L1 red dots 4, 16, 28, then green dots 10, 28. L2 orange line at 28.
- **sol1-step**: from the match: L0 red hops 12, 24, 36. L1 green hops 18, 36. L2 `\text{lcm}(12, 18) = 36`. L3 a "+36" arrow from match to match.
- **sol1-count**: L0 matches 28, 64, 100, 136. L1 172, 208, 244, 280. L2 316 in grey past the 300 line. L3 "matches: ?" L4 "8 times", choice C green, chime.
- **sol2**: L0 green strip alone. L1 +18: `18 = 1\tfrac{1}{2} \times 12`, no red dot. L2 +36: `36 = 3 \times 12`, red dot. L3 green flashes numbered 1, 2, 3, ...; numbers 2, 4, 6 get orange lines. L4 `10 + 16 \times 18 = 298`. L5 17 numbered dots, evens 2 to 16 highlighted. L6 `16 \div 2 = 8`. L7 tip card.
- **traps**: L0 B: 28 greyed out. L1 seven arrows, eight dots. L2 D: a red strip 0, 36, ..., 288 with nine dots. L3 E: `12 + 18 = 30`, steps from 28. L4 lamps dark at 58 seconds. L5 A: 28 and 280 greyed, then lit again.
- **variant**: new lamps, "every 6 s, first at 2 s", "every 10 s, first at 4 s", "0 to 140 s"; strips as before the first pause. **try2**: countdown 5.
- **variant-answer**: L0 red 2, 8, 14; green 4, 14; line at 14. L1 `\text{lcm}(6, 10) = 30`. L2 matches 14, 44, 74, 104, 134; 164 grey past 140. L3 "?" L4 "5 times" green.
- **recap**: L0 first match, then + LCM arrows. L1 dots counted, arrows faded. L2 `<SignOff text="Bye for now!" />`.

## Traps
- 7: leaves out the match at 28 (bank note). 9: both lights start at 0 (0, 36, ..., 288). 10: steps of 12 + 18 = 30 from 28. 6: leaves out 28 and 280.

## Must not be on screen early
- 28 before sol1-first L1; 36 before sol1-step L0; the full match list before sol1-count; 8 as the answer before sol1-count L4; 5 before variant-answer L4.

## Thumb
Hook "Flash Together?" (last word red); figure: the two big lamps, red lit and green dark, with "every 12 s" and "every 18 s". No strip, no 28, no 36, no answer.
