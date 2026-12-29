# Build brief: 2026-12-24-mondays-beat-tuesdays
Question `amc_practice_amc8_number_theory_template:c1-552` (AMC 8, level 4). Answer **Monday, choice B (index 1)**. Variant answer **31 days**.
NEAR: no parent scenes to reuse, draw it new. Siblings: `2026-12-24-five-sunday-months`, `2026-12-24-fifty-three-tuesdays`.
Line numbers are 0-based (L0 = first line of the scene).

Prompt (verbatim): A month has more Mondays than Tuesdays and more Sundays than Saturdays. What day of the week is the last day of the month?
Choices: A Sunday, B Monday, C Tuesday, D Wednesday, E Saturday.

## Rules
- Badge "AMC 8-style". The bank has no figure and nothing here is a measured drawing: tiles, tracks and steps are equal-sized symbols.
- New numbers appear with the line that says them, at 48 px or more. Green #21c45d = answer, red #ef4343 = traps, primary #0cc281 = kept, violet #7b61ff = current step.
- Pause scenes: PauseCard + Countdown 5, question still visible (try1: choices too). Chime on the reveal lines.

## Figures
- **Weekday bars**: seven stacks, one block per time the weekday comes. Before the pause only Monday / Tuesday and Sunday / Saturday comparison signs, no block counts.
- **Extras tray**: three slots 29, 30, 31.
- The month: 30 days, day 1 Sunday, day 29 Sunday, day 30 Monday.

## Scenes
- **intro**: a blurred month page with a "?" on its last box.
- **question**: prompt card. L2 signs "Mondays > Tuesdays", "Sundays > Saturdays". L3 last box pulses. L4 choice chips pulse in order.
- **asked**: L0 "Which month? How many days?" L1 the two sign cards and "last day = ?".
- **try1**: countdown.
- **sol1-extras**: L0 "28 to 31 days". L1 seven stacks of 4 blocks, "tie". L2 extras tray 29, 30, 31. L3 label "extra days: at most 3, in a row".
- **sol1-fit**: L0 Monday goes in the tray area, Tuesday crossed. L1 Sunday in, Saturday crossed. L2 Sunday and Monday side by side, "third?". L3 crossed Saturday on the left, crossed Tuesday on the right. L4 `28 + 2 = 30`, slot 31 removed. L5 29 Sunday, 30 "?". L6 30 Monday green. L7 choice B green.
- **sol1-check**: L0 full month grid, day 1 and day 29 both Sunday. L1 stacks: Sunday 5, Monday 5, Tuesday 4, Saturday 4.
- **sol2**: L0 first sign card only. L1 stand on the extra Monday, a ghost Tuesday tile ahead. L2 the ghost turns red, a stop sign after Monday. L3 second card, tray Sunday, Monday. L4 tip pill.
- **traps**: L0 A: stops at day 29, day 30 still ahead. L1 "last day = an extra day". L2 C: Tuesday in the tray. L3 D: tray Monday, Tuesday, Wednesday. L4 E: Saturday in the tray.
- **variant**: signs "Wednesdays > Tuesdays", "Fridays > Saturdays"; "How many days?".
- **try2**: countdown.
- **variant-answer**: L0 tray starts at Wednesday, Tuesday crossed. L1 stops at Friday, Saturday crossed. L2 three tiles, `28 + 3 = ?`. L3 "31 days" green.
- **recap**: L0 stacks level, tray lit. L1 clue to "extra" / "not extra". L2 SignOff "Which weekdays win?".

## Traps (one line each)
- Sunday: 28 days after the 1st, day 29 (bank note). Tuesday and Saturday: that day would be an extra day too. Wednesday: an extra Monday then brings an extra Tuesday.

## Must not be on screen early
- Any month grid with weekday heads or a last-row shape, and the numbers 28, 29, 30, 31 before sol1. Monday highlighted as the last day before sol1-fit L6. Three tiles or 31 as the variant's answer before variant-answer L2 / L3.

## Thumb
Hook "Mystery Month" (last word red). Figure: a torn calendar page with a blank last box "?". No weekday heads, no dates.

## As built
Drawn new (no parent scenes). Weekday tiles (Sun..Sat) and a 4-tile strip Sat/Sun/Mon/Tue replace the tray in sol1-fit; sol1-check uses a day grid (heads Sun..Sat, 30 days) + count chips instead of stacks;
sol1-extras has the 7 stacks + 29/30/31 tray; traps are 4 rows (A, rule, C, D, E) of tiles; variant-answer uses a Tue..Sat tile row. Thumb "Mystery Month" on a blank "?" page.
Review: month page has one big "?" over its middle (never on a last box); asked shows question + choices; sol1-check weekday heads appear on "a Sunday"; thumb hook is "How Does It End?".
