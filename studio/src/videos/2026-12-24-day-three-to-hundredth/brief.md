# Build brief: 2026-12-24-day-three-to-hundredth
Question `amc_practice_amc8_number_theory_template:c1-550` (AMC 8, level 4). Answer **Wednesday, choice C (index 2)**. Variant answer **Saturday**.
NEAR: no parent scenes to reuse, draw it new. Sibling: `2026-12-24-ten-billion-days` has the same remainder cycle, but counts days FROM today; here day 1 is itself a Sunday, so day n is n - 1 days later. Don't copy its week wheel: use numbered day columns.
Line numbers are 0-based (L0 = first line of the scene).

Prompt (verbatim): Day \(1\) is a Sunday. What day of the week is day \(3^{100}\)?
Choices: A Sunday, B Tuesday, C Wednesday, D Thursday, E Saturday.

## Rules
- Badge "AMC 8-style". The bank has no figure and nothing here is a measured drawing: tiles, tracks and steps are equal-sized symbols.
- New numbers appear with the line that says them, at 48 px or more. Green #21c45d = answer, red #ef4343 = traps, primary #0cc281 = kept, violet #7b61ff = current step.
- Pause scenes: PauseCard + Countdown 5, question still visible (try1: choices too). Chime on the reveal lines.

## Figures
- **Day columns**: seven columns Sun ... Sat, day numbers filling row by row (1-7, 8-14, ...). Each column foot shows its remainder: Sun 1, Mon 2, Tue 3, Wed 4, Thu 5, Fri 6, Sat 0.
- **Power table**: power / remainder, rows 3^1 ... 3^6 with 3, 2, 6, 4, 5, 1.

## Scenes
- **intro**: a 48-digit number (3^100 = 515377520732011331036461129765621272702107522001) runs across the screen over a blank day tag.
- **question**: prompt card. L1 "Day 1: Sunday". L2 `3^{100}`. L3 choice chips pulse in order.
- **asked**: L0 `3 \times 3 \times \cdots \times 3`, "100 threes". L1 a day tag "3^100" with a blank name.
- **try1**: countdown.
- **sol1-days**: L0 day columns: 1 Sun, 2 Mon, ..., 8 under 1. L1 `8 = 7 + 1`; column foot labels. L2 "3^100: remainder ?".
- **sol1-cycle**: power table fills. L0 3. L1 rule tag "x 3, take out sevens". L2 `9 = 7 + 2`, then 6. L3 `18 = 14 + 4`. L4 `12 = 7 + 5`, `15 = 14 + 1`. L5 back to 3, bracket "repeats every 6".
- **sol1-day**: L0 `100 = 96 + 4`, `96 = 16 \times 6`. L1 the 3^4 row glows, remainder 4. L2 columns light Sun, Mon, Tue. L3 Wednesday green. L4 choice C green.
- **sol2**: L0 `3^6 = 729`. L1 `729 = 7 \times 104 + 1`. L2 "remainders multiply", `1 \times 1 = 1`. L3 sixteen 3^6 blocks merge to 3^96, remainder 1. L4 `3^4 = 81 = 77 + 4`. L5 `1 \times 4 = 4`, Wednesday. L6 tip pill.
- **traps**: L0 D: four red steps from Sunday to Thursday. L1 the same steps relabelled day 1, 2, 3, 4: day 4 is Wednesday. L2 B: day 3. L3 A: 3^96. L4 E: day 7, remainder 0, crossed out of the table.
- **variant**: "Day 1: Friday", `2^{40}`.
- **try2**: countdown.
- **variant-answer**: L0 row 2, 4, 1. L1 bracket "repeats every 3". L2 `40 = 39 + 1`, remainder 2. L3 day 1 Friday, day 2 "?". L4 Saturday green.
- **recap**: L0 column feet. L1 the cycle bracket and a "day 1 = ?" tag. L2 SignOff "Have a great day!".

## Traps (one line each)
- Thursday: counts 4 days after Sunday (bank note). Tuesday: remainder 3 instead of 4 (bank note). Sunday: remainder 1, fits 3^96. Saturday: needs remainder 0, which a power of 3 never has.

## Must not be on screen early
- Remainders, the power table and numbered columns before sol1. Wednesday highlighted before sol1-day L3; Saturday highlighted in the variant before variant-answer L4.

## Thumb
Hook "Name That Day!" (last word red). Figure: a tear-off calendar page numbered 3^100 with "?" for the weekday, next to a small page "1 Sunday". No other day name.
