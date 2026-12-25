# Build brief: 2026-12-24-five-sunday-months
Question `amc_practice_amc8_mock_test_template:c2-230` (AMC 8, level 4). Answer **4, choice B (index 1)**. Variant answer **5 (January, April, July, October, December)**.
NEAR: no parent scenes to reuse, draw it new. Sibling: `2026-12-24-fifty-three-tuesdays` (53 weekdays, July 4).
Line numbers are 0-based (L0 = first line of the scene).

Prompt (verbatim): In the year 2027, January 1 is a Friday, and the year is not a leap year. How many months of 2027 have five Sundays?
Choices: A 3, B 4, C 5, D 6, E 7.

## Rules
- Badge "AMC 8-style". The bank has no figure and nothing here is a measured drawing: tiles, tracks and steps are equal-sized symbols.
- New numbers appear with the line that says them, at 48 px or more. Green #21c45d = answer, red #ef4343 = traps, primary #0cc281 = kept, violet #7b61ff = current step.
- Pause scenes: PauseCard + Countdown 5, question still visible (try1: choices too). Chime on the reveal lines.

## Figures
- **Twelve month cards** in a 4 x 3 grid, name only before the pause. Later each shows its length, start weekday and first Sunday.
- **Month strip**: days 1 ... 28 as four rows of seven, extras 29, 30, 31 in a fifth row.
- Start weekday / first Sunday: Jan Fri 3, Feb Mon 7, Mar Mon 7, Apr Thu 4, May Sat 2, Jun Tue 6, Jul Thu 4, Aug Sun 1, Sep Wed 5, Oct Fri 3, Nov Mon 7, Dec Wed 5.

## Scenes
- **intro**: one month card with five sun icons squeezed in; label "2027".
- **question**: prompt card. L2 "January 1: Friday", "not a leap year". L3 twelve name-only cards. L4 choice chips pulse in order.
- **asked**: L0 "how many?" over the cards. L1 only January 1 = Friday is filled in.
- **try1**: countdown.
- **sol1-rule**: month strip. L0 four full rows, four Sundays. L1 row five: 29, 30, 31. L2 arrows up four rows to 1, 2, 3. L3 "31 days: first Sunday by day 3". L4 "30 days: by day 2", "February: 28 days, out".
- **sol1-walk**: cards fill as read, green tick or grey. L0 January tick. L1 `31 = 28 + 3`, February start Monday. L2 March. L3 rule tag "31 days: +3, 30 days: +2". L4 April, May (tick). L5 June, July. L6 August (tick), September. L7 October (tick), November. L8 December, then the four ticked cards rise. L9 "4 months" green. L10 choice B green.
- **sol2**: a row of 52 Sunday dots. L1 `365 = 52 \times 7 + 1`, December 31. L2 "Friday 53", "Sunday 52". L3 `12 \times 4 = 48` dots drop into the cards, four each. L4 `52 - 48 = 4` dots left; "six Sundays need 36 days". L5 the four dots go to four different cards; tip pill.
- **traps**: L0 E: the seven 31-day cards. L1 March 7, July 4, December 5 in red. L2 C: `53 - 48 = 5` in red, "53: Friday only". L3 A: `48 + 3 = 51`. L4 D: `48 + 6 = 54`.
- **variant**: "2029: January 1 is a Monday", "not a leap year", twelve blank cards.
- **try2**: countdown.
- **variant-answer**: L0 `365 = 52 \times 7 + 1`, December 31 = Monday. L1 53 Mondays, 48 used. L2 `53 - 48 = ?`. L3 "5 months" green; the cards January, April, July, October, December light up.
- **recap**: L0 strip with its fifth row lit. L1 "Sundays in the year - 48". L2 SignOff "Enjoy those extra Sundays!".

## Traps (one line each)
- 7: all months with 31 days (bank note). 5: as if the year had 53 Sundays. 3: only 51 Sundays in total, one month missed. 6: 54 Sundays, more than any year has.

## Must not be on screen early
- Any start weekday besides January 1, any day grid of a 2027 month, any tick before sol1-walk. The number 52 or 48 before sol2. The variant's month names before variant-answer L3.

## Thumb
Hook "Squeeze One More?" (last word red). Figure: one blank month card with five sun icons, the last hanging over the edge. No month name, no count of months.
