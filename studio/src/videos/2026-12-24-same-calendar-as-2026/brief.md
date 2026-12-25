# Build brief: 2026-12-24-same-calendar-as-2026
Question `amc_practice_amc8_arithmetic_template:c1-593` (AMC 8, level 4). Answer **2037, choice C (index 2)**. Variant answer **2038**.
NEAR: no parent scenes to reuse, draw it new. Siblings: `2026-12-24-june-first-weekends` (year table, June 1) and `2026-12-24-new-year-1896-to-1904`. Here the double move comes in the year AFTER a leap year.
Line numbers are 0-based (L0 = first line of the scene).

Prompt (verbatim): January 1, 2026 is a Thursday, and 2026 is not a leap year. What is the next year whose calendar is exactly the same as 2026, with every date on the same day of the week?
Choices: A 2032, B 2033, C 2037, D 2043, E 2054.

## Rules
- Badge "AMC 8-style". The bank has no figure and nothing here is a measured drawing: tiles, tracks and steps are equal-sized symbols.
- New numbers appear with the line that says them, at 48 px or more. Green #21c45d = answer, red #ef4343 = traps, primary #0cc281 = kept, violet #7b61ff = current step.
- Pause scenes: PauseCard + Countdown 5, question still visible (try1: choices too). Chime on the reveal lines.

## Figures
- **Wall calendar**: a page with "2026" and "January 1: Thursday", on a nail.
- **Week track**: seven equal tiles Mon ... Sun in a ring with a hopping token; +1 = short hop, +2 = one hop over a tile, orange.
- **Year row**: tiles 2026 ... 2037 with an empty weekday slot; leap years get an orange "Feb 29" flag.
- True January 1 weekdays: 2026 Thu, 2027 Fri, 2028 Sat (leap), 2029 Mon, 2030 Tue, 2031 Wed, 2032 Thu (leap), 2033 Sat, 2034 Sun, 2035 Mon, 2036 Tue (leap), 2037 Thu.

## Scenes
- **intro**: the wall calendar slides toward a bin, stops, and goes back on its nail.
- **question**: prompt card. L1 "January 1, 2026: Thursday". L2 "not a leap year". L3 highlight "exactly the same". L4 choice chips pulse in order.
- **asked**: L0 two calendar pages side by side, "every date the same". L1 arrow forward from 2026 to "first match?".
- **try1**: countdown.
- **sol1-rule**: L0 check 1 "January 1 = Thursday". L1 check 2 "not a leap year", a Feb 29 tile pushes the dates after it one place. L2 `365 = 52 \times 7 + 1`. L3 +1 and +2 hops on the track.
- **sol1-walk**: year row fills and the token hops as read. L0 2027 Fri. L1 2028 Sat, flag. L2 hop over Sun, 2029 Mon. L3 2030, 2031, 2032 Thu, then a red "leap year" stamp. L4 hop over Fri, 2033 Sat. L5 2034, 2035, 2036 Tue, flag. L6 hop over Wed to Thu under a "?" year. L7 "2037" green. L8 choice C green.
- **sol2**: table: choice / years later / leap years passed / moves. L1 "7 moves = 1 week". L2 row 2032: 6 + 1 = 7, "leap year" in red. L3 row 2033: 7 + 2 = 9, red. L4 row 2037: 11 + 3 = 14, green. L5 "not a leap year" tick on row 2037, 2043 and 2054 greyed "later". L6 tip pill.
- **traps**: L0 A: 2032 page against 2026, Jan and Feb match, a Feb 29 tile, then the rest shifted by one. L1 B: seven +1 hops only. L2 D: 2043 page matches, but 2037 stands in front. L3 E: 2054, "28 years later". L4 two-item checklist.
- **variant**: page "January 1, 2027: Friday", "not a leap year".
- **try2**: countdown.
- **variant-answer**: move counter on a 0 to 14 line, marks at 7 and 14. L0 2028: 1, 2029: 3. L1 4, 5, 6 (2032), hop over 7 to 8 (2033). L2 9, 10, 11 (2036), hop to 13 (2037). L3 14 under a "?" year. L4 "2038" green.
- **recap**: L0 +1 / +2 hops. L1 "full weeks" and "same number of days". L2 SignOff "See you soon!".

## Traps (one line each)
- 2032: January 1 is a Thursday, but it is a leap year (bank note). 2033: one day per year, leap days forgotten. 2043 and 2054: real matches, but later.

## Must not be on screen early
- +1 / +2, leap flags, and any weekday after 2026 before sol1. 2037 marked green before sol1-walk L7. 2038 before variant-answer L4.

## Thumb
Hook "When Does It Fit?" (last word red). Figure: the 2026 wall calendar page on its nail with an arrow to a page "20??". No other year, no weekday hops.
