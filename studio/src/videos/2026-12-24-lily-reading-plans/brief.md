# Builder brief: 2026-12-24-lily-reading-plans

Question `amc_practice_amc10_algebra_template:c7-017` (AMC 10, level 4). 60 pages, 5 days, strictly climbing, no day more than twice day one. How many plans?
Choices A 6, B 8, C 10, D 12, E 14. Answer **E, 14** (7 + 6 + 1). `verify.py` asserts every number. 59 lines.
Hook: trap-first (as assigned). Sign-off: "Keep exploring!". Line numbers below are 0-based (L0 = first line of the scene).

## Visual vocabulary (reuse everywhere)
- **Plan bars**: 5 vertical bars, one per day, height = pages, shared baseline y = 780, bar width 110, gap 40, scale 26 px per page (16 pages = 416 px, 18 = 468 px). Always start at 0 and to scale. Number above each bar (>= 48 px), "Day 1"…"Day 5" under it.
- Day 1 bar purple #7b61ff, days 2–5 green #0cc281.
- **Ceiling**: dashed horizontal line at 2 × day 1, same scale, label "ceiling = 2 × day 1". A bar may TOUCH it, never cross it.
- **Plan rows**: 5 rounded cells per plan, day 1 cell purple, last-day cell outlined; numbers >= 48 px. Rows sit in list order; group rows by last day.
- **Tally** (top right, from sol1-ten on): three slots "day 1 = 8", "day 1 = 9", "day 1 = 10", each empty until its count is spoken.

## Never show X before Y
- No 14 as a total, no "7 + 6 + 1", no green choice E before sol1-eight L6. (14 as a page count or ceiling is fine.)
- Day one 8, 9, 10 as the possible starts: not before sol1-first L6. Intro/question/asked/try1 bars carry NO numbers.
- Tally: 1 at sol1-ten L1, 6 at sol1-nine L5, 7 at sol1-eight L5. Rows appear on their own line, never all at once.
- The hint "touching the ceiling is allowed" appears only in traps L0 (intro may circle the touch point with a "?").
- Variant: no 5, and no 6 or 7 as day one, before variant-sol L1/L3. No plan rows before variant-sol L2.

## Scenes
**intro** (<= 8 s). From frame 0: bars with heights 8, 9, 12, 15, 16 (unlabelled), dashed ceiling at 16, so the last bar exactly touches it. Small text "60 pages · 5 days · how many plans?". L0: red "8?" chip gets a cross. L1: big text "more than twice" with a highlight sweep; a "?" circle where the last bar touches the ceiling.

**question**. Card with the full question, visible in full from L0; highlight per line: L0 "60-page", "5 days"; L1 "whole number", "more than the day before"; L2 "no day … more than twice … first day"; L3 the question. L4 choice row, neutral. L5 name line, no change.

**asked**. L0: five empty cells joined by `<`, then `= 60` as the sum. L1: unlabelled bars, day 1 bar copied and stacked on itself to give the ceiling (twice day one).

**try1**. Question + choices visible, `<Countdown seconds={5}>`.

**sol1-first** (chapter). Left: bars. Right: rows. L0 "Day 1 = ?". L1 bar 7, ceiling 14. L2 bars 7, 11, 12, 13, 14 (they step down from the ceiling), row `7 + 11 + 12 + 13 + 14 = 57`. L3 red "57 < 60: too few" and a left arrow over "7, 6, 5, …" crossed out. L4 bars 11, 12, 13, 14, 15 (climbing by one, as low as possible), row `11 + 12 + 13 + 14 + 15 = 65`. L5 red "65 > 60: too many", right arrow over "11, 12, 13, …" crossed out. L6 number strip 6–12 with 8, 9, 10 green.

**sol1-ten**. L0 row `10 + 11 + 12 + 13 + 14 = 60`, green check. L1 note "any other plan from 10 is bigger"; tally day 1 = 10 gets 1.

**sol1-nine**. Header L0: `60 − 9 = 51`, "ceiling 18". Table columns: last day | middle three add to | plans. One table row per line:
- L1: 18 | 51 − 18 = 33 | 9 10 11 12 18
- L2: 17 | 34 | 9 10 11 13 17
- L3: 16 | 35 | 9 10 11 14 16; 9 10 12 13 16
- L4: 15 | 36 | 9 10 12 14 15; 9 11 12 13 15
- L5: 14 | 37 | red: "biggest middle 11 + 12 + 13 = 36 < 37", STOP (an earlier last day leaves even more pages with smaller numbers). Tally day 1 = 9 gets 6.
At most 6 plan rows: use two plans side by side in the L3/L4 rows.

**sol1-eight**. Header L0: `60 − 8 = 52`, "ceiling 16". Same table; last day 16 leaves 36 for the middle three.
- L1: "16, with 15 before it": two left, `36 − 15 = 21`: 8 9 12 15 16; 8 10 11 15 16
- L2: "with 14": `36 − 14 = 22`: 8 9 13 14 16; 8 10 12 14 16
- L3: "with 13": `36 − 13 = 23`: 8 11 12 13 16; subtotal "5 so far"
- L4: last day 15, `52 − 15 = 37`: 8 10 13 14 15; 8 11 12 14 15
- L5: last day 14, red `11 + 12 + 13 + 14 = 50 < 52`, STOP. Tally day 1 = 8 gets 7.
- L6: tally joins into `7 + 6 + 1 = 14`, choice E turns green, chime at the END of the line. The one strong motion beat.

**sol2-nine** (chapter). L0 title "tight plan, then fix the total". L1 bars 9, 10, 11, 12, 13, `= 55`. L2 `60 − 55 = 5`: five loose page tiles beside the bars. L3: move one tile onto day 2 (10 → 11) so days 2 and 3 tie at 11: red "tie!", tile returns. L4: list, with columns "extras for days 2, 3, 4, 5" (piece sizes increase left to right) and the plan each makes, revealed in steps across the line, then "6":
- 5 → 0 0 0 5 → 9 10 11 12 18
- 4 + 1 → 0 0 1 4 → 9 10 11 13 17
- 3 + 2 → 0 0 2 3 → 9 10 11 14 16
- 3 + 1 + 1 → 0 1 1 3 → 9 10 12 13 16
- 2 + 2 + 1 → 0 1 2 2 → 9 10 12 14 15
- 2 + 1 + 1 + 1 → 1 1 1 2 → 9 11 12 13 15
These are exactly the 6 rows of Solution 1. The top one touches the ceiling 18, so none go over.

**sol2-eight**. L0 bars 8, 13, 14, 15, 16, `= 66`, ceiling 16. L1 `66 − 60 = 6`: tiles come off, "day 2 loses the most". L2 day 2 bar drops 13 → 9 (label −4), a red line at 8 "must stay above 8". L3 list, columns "pages off days 2, 3, 4, 5", then "7":
- 4 + 2 → 4 2 0 0 → 8 9 12 15 16
- 4 + 1 + 1 → 4 1 1 0 → 8 9 13 14 16
- 3 + 3 → 3 3 0 0 → 8 10 11 15 16
- 3 + 2 + 1 → 3 2 1 0 → 8 10 12 14 16
- 3 + 1 + 1 + 1 → 3 1 1 1 → 8 10 13 14 15
- 2 + 2 + 2 → 2 2 2 0 → 8 11 12 13 16
- 2 + 2 + 1 + 1 → 2 2 1 1 → 8 11 12 14 15
Small grey struck-out: "6" and "5 + 1" (a piece bigger than 4). L4 `7 + 6 + 1 = 14` with check. L5 pill "Pick it when the smallest or biggest plan is close to the total."

**traps** (chapter). One card per choice.
- L0 **B 8**: "exactly twice: allowed", "more than twice: not allowed"; bar 16 touching the ceiling next to a day 1 bar of 8, green check on the touch.
- L1: the six lost plans: 8 9 12 15 16; 8 10 11 15 16; 8 9 13 14 16; 8 10 12 14 16; 8 11 12 13 16; and 9 10 11 12 18; sum `14 − 6 = 8` in red.
- L2 **A 6**: tally with only the "day 1 = 9" slot filled; missing 7 and 1 in red.
- L3 **D 12**: 8 10 13 14 15 and 8 11 12 14 15 greyed with "missed"; `14 − 2 = 12`.
- L4 **C 10**: `14 − 4 = 10`, no specific four plans named; note "list in order: last day, top down".

**variant** (chapter). Card "Sam: 36 pages, 4 days. Climb every day. Never more than twice day one. How many plans?" L1 highlights the two rules. Four unlabelled cells `= 36`.
**try2**. Variant card visible, `<Countdown seconds={5}>`.

**variant-sol**. L0 two red rows: `5 + 8 + 9 + 10 = 32 < 36`, `8 + 9 + 10 + 11 = 38 > 36`. L1 "day 1 = 6 or 7"; `36 − 6 = 30`, ceiling 12. L2 rows 6 7 11 12; 6 8 10 12; 6 9 10 11 ("3"). L3 `36 − 7 = 29`, ceiling 14, rows 7 8 9 12; 7 8 10 11 ("2"); then `3 + 2 = 5` green, chime at the end.

**recap** (chapter). L0 "1. Pin down the first number" with strip 8, 9, 10 green. L1 "2. Biggest total, smallest total" (`57 < 60`, `65 > 60`), "3. List in order". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Exactly Double?"** ("Double" in red). Figure: the five bars at heights 8, 9, 12, 15, 16, no numbers, dashed ceiling at 16 with label "2×", the last bar touching it, red circle with "?" on the touch point. Never 14, no choice row, no day-one value.
Title: "60 Pages in 5 Days: It's Not 8 Plans! | AMC 10 Counting" (55 chars), shares no word with the hook.

Pairs considered:
1. "60 Pages in 5 Days: It's Not 8 Plans!" + "Exactly Double?" — chosen: names the trap, and the thumb gives its cause as a question.
2. "60 Pages in 5 Days: How Many Plans?" + "Not 8!" — runner-up: clear, but no reason to wonder why.
3. "Lily's 60-Page Puzzle" + "Twice Is OK?"
4. "Read More Every Day: Count the Plans" + "Touch the Ceiling?"
5. "Climb to 60 in 5 Days" + "8 Ways? Nope!"
