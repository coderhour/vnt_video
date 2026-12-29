# Build brief: 2026-12-24-new-year-1896-to-1904
Question `amc_practice_amc8_arithmetic_template:c1-596` (AMC 8, level 4). Answer **Friday, choice C (index 2)**. Variant answer **Thursday**.
NEAR: no parent scenes to reuse, draw it new. Sibling: `2026-12-24-same-calendar-as-2026`; use an old-paper look here (sepia calendar pages) and a straight timeline, not its wall calendar.
Line numbers are 0-based (L0 = first line of the scene).

Prompt (verbatim): January 1, 1896 was a Wednesday. On what day of the week was January 1, 1904? (A year divisible by 100 is a leap year only if it is also divisible by 400.)
Choices: A Wednesday, B Thursday, C Friday, D Saturday, E Sunday.

## Rules
- Badge "AMC 8-style". The bank has no figure and nothing here is a measured drawing: tiles, tracks and steps are equal-sized symbols.
- New numbers appear with the line that says them, at 48 px or more. Green #21c45d = answer, red #ef4343 = traps, primary #0cc281 = kept, violet #7b61ff = current step.
- Pause scenes: PauseCard + Countdown 5, question still visible (try1: choices too). Chime on the reveal lines.

## Figures
- **Timeline**: nine equal ticks 1896 ... 1904, each tick = January 1 of that year; a leap day is a small orange pin between two ticks.
- **Week strip**: Mon ... Sun, a token that steps forward and wraps.
- True January 1 weekdays: 1896 Wed, 1897 Fri, 1898 Sat, 1899 Sun, 1900 Mon, 1901 Tue, 1902 Wed, 1903 Thu, 1904 Fri.

## Scenes
- **intro**: two sepia pages "January 1", an arrow "8 years".
- **question**: prompt card. L1 page "1896: Wednesday". L2 page "1904: ?". L3-L4 the rule line of the prompt lights up. L5 choice chips pulse in order.
- **asked**: L0 timeline with a bracket "8 years". L1 "?" under 1904. No pins yet.
- **try1**: countdown.
- **sol1-rule**: L0 `365 = 52 \times 7 + 1`. L1 +1 and +2 hops. L2 1896 "divisible by 4", leap. L3 1900 "divisible by 4" and "divisible by 100". L4 number line of 400s: 1600, 2000, with 1900 between them. L5 stamp "1900: normal year".
- **sol1-walk**: timeline fills. L0 the +2 hop over Thursday. L1 1897 Fri. L2 1898 Sat, 1899 Sun, 1900 Mon. L3 1901 Tue. L4 1902 Wed, 1903 Thu. L5 token leaves Thursday, 1904 pulses. L6 "Friday" green. L7 choice C green.
- **sol2**: L1 eight +1 arcs, a slot for leap days. L2 pin at February 29, 1896; an empty dotted pin at 1900. L3 the 1904 pin sits just right of the last tick, outside the bracket. L4 `8 + 1 = 9`, `9 = 7 + 2`. L5 two steps from Wednesday to Friday; tip pill.
- **traps**: L0 B: 8 moves. L1 D: a red pin at 1900, 10 moves. L2 E: red pins at 1900 and 1904, 11 moves. L3 A: 7 and 14 marked, 9 between them. L4 two-item checklist.
- **variant**: pages "January 1, 1996: Monday" and "January 1, 2004: ?".
- **try2**: countdown.
- **variant-answer**: new timeline 1996 ... 2004. L0 eight arcs and a pin at 1996. L1 a pin at 2000, "2000 = 5 x 400". L2 `10 = 7 + 3`. L3 three steps from Monday. L4 "Thursday" green.
- **recap**: L0 +1 per year, +1 per pin. L1 1900 against 2000. L2 SignOff "Happy New Year!".

## Traps (one line each)
- Thursday: leap day in 1896 forgotten (bank note). Saturday: 1900 counted as a leap year (bank note). Sunday: 1900 and 1904 both counted, 11 moves. Wednesday: needs 7 or 14 moves; no natural slip.

## Must not be on screen early
- Leap-day pins, +1 / +2 and "1900: normal year" before sol1. Friday highlighted before sol1-walk L6. Any pin at 2000 before variant-answer L1; Thursday before L4.

## Thumb
Hook "Which Weekday?" (last word red). Figure: sepia page "1896 Wednesday" and an arrow to a page "1904 ?". No leap pins.

## As built
- Years are voiced naturally ("eighteen ninety-six", "nineteen oh four"); captions and screen use digits.
- Variant: the 2004 page shows "?" and "Which day of the week?" appears from "what day"; the year lands with its words. The variant walk stops on Wednesday until "Thursday" is spoken.
- Question scene shows the full card and all choices from its first frame; parts light up as read. Traps show no counts until L3 (only 7, 14, 9 are spoken).
- Traps L0-L2 show the pins on the timeline (1896 struck, 1900 red, 1904 red) and strike the choice chips B, D, E, A as named. The thumb hook is "Eight Years Later?" (the title has "Which Day?").
- Hop chips sit in their own row above the weekday labels; the answer is a "Friday" / "Thursday" chip beside the week strip.
