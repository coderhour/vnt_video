# Builder brief: 2026-11-18-clock-digits-increasing

Question `amc_practice_amc8_arithmetic_template:c1-592` (no bank figure). Answer **D = 87**. Variant answer **65**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: trap-first (210).
`narration.json` sets `caption_digits: true` plus `captions` overrides so times read as 01:23 / 23:59 in captions.
If you reword a line for TTS, move its `captions` key too (the key is the exact line text).

Choices (letters fixed): A 50, B 78, C 84, D 87, E 210.
Prompt on screen: "A digital clock shows the time from 00:00 to 23:59. How many times in one day are the four digits shown in
strictly increasing order from left to right, like 01:23 or 14:59?"

## Global rules
- **Central object: a digital clock face** (rounded dark-grey or white panel, 4 digit cells + colon, seven-segment-style
  or Nunito digits ≥ 96 px). Digit cells are positions 1–4: hour tens, hour ones, minute tens, minute ones.
  The **third cell (minute tens) is the star**: give it a secondary purple `#7b61ff` outline whenever a line talks about
  "the third digit". "Climb" = a small rising staircase arrow under the four cells.
- Count tables: rows "third digit c → (choices in front) × (endings after) = n". Build row by row on the line that says it.
- Red `#ef4343` = invalid (not a real time / trap). Green `#21c45d` = answer.
- Never show 87 before `case2` L2 ("eighty-seven" after the pause). No running total that sweeps through 50/78/84/87.
  The case-0 subtotal 50 and case-1 subtotal 28 are fine where said (they are said). Don't put a grand-total counter on screen
  before case2 L2.
- Never show 65 (or 15 as "hour 12" for the variant) before `variant-answer`. Variant scene + try2 show only the prompt.
- No "C(10,4)", no "!", no binomial notation. Write products as `10 \times 9 \times 8 \times 7`.
- Stage above y ≈ 860. Maths ≥ 48 px. KaTeX backslashes doubled in JS strings.

## intro (1 line, chapter "The question")
- L0: from frame 0: the clock face; four blank "?" digit tiles slide into sorted order on "sorted", and a chip **210**
  with a red "?" on "Two hundred ten looks right". On "most aren't clock times" a red ✗ over the tiles (no digits:
  67:89 is shown only on the trap card, where it is said). Shown numbers: 210 only.

## question (3 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card; clock reads **00:00**, then flips to **23:59** (show both: "00:00 → 23:59").
- L1: Mark-sweep "strictly increasing order from left to right"; two example clocks **01:23** and **14:59**, each with the
  rising staircase arrow.
- L2: choices row A–E: 50, 78, 84, 87, 210. Poster fallback ~1 s into L2.

## asked (3 lines)
- L0: name line (shared clip). Question card shrinks to top.
- L1: chip "each digit > the one before"; clock **11:23** with the two 1s circled red, "tie ✗".
- L2: two limit chips: "hours ≤ 23", "minutes ≤ 59". Keep these chips for the rest of the solution (small, top-right).

## try1 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, prompt + choices visible.

## setup — Solution 1: cases by first digit (2 lines)
- L0: tag "Split by the first digit"; three empty case columns with headers **0 _ : _ _**, **1 _ : _ _**, **2 _ : _ _**.
- L1: "hours ≤ 23" chip pulses → first digit can only be **0, 1, 2** (digits 3–9 shown faded/struck as first digit).

## case0 (7 lines) — column "0 _ : _ _"
- L0: clock **0 _ : _ _**; under the other three cells a digit strip "1 2 3 4 5 6 7 8 9" (the climbing digits).
- L1: third cell gets purple outline; label "minutes start ≤ 5" (strip under cell 3 shows 6–9 faded). Shown: 5.
- L2: cell 3 fills with **4**: **0 _ : 4 _**.
- L3: cell 2 cycles 1, 2, 3 (three small ghost digits above it), badge "3 choices".
- L4: cell 4 cycles 5, 6, 7, 8, 9 (five ghosts), badge "5 choices"; row: `3 \times 5 = 15`.
- L5: the table fills the other rows:
  | third digit | front × after | = |
  |---|---|---|
  | 2 | 1 × 7 | 7 |
  | 3 | 2 × 6 | 12 |
  | 4 | 3 × 5 | 15 (already there) |
  | 5 | 4 × 4 | 16 |
  On L5 show only the "front × after" products for rows 2, 3, 5; their results 7, 12, 16 appear on L6 (where they're said).
- L6: results fill in, then `7 + 12 + 15 + 16 = 50`; case-0 subtotal badge **50** at the column bottom.

## case1 (5 lines) — column "1 _ : _ _"
- L0: clock **1 _ : _ _**; cell 2 must be > 1 → hours chips 12 13 14 15 16 17 18 19 appear (10, 11 faded).
- L1: hour 15: cell 3 would need a digit 6+ but minutes start ≤ 5 → red ✗ on 15 (and 16–19 struck with it).
  Remaining chips: **12, 13, 14**.
- L2: hour 12: three sub-rows: "12:3_ → 6 endings (4–9)", "12:4_ → 5 (5–9)", "12:5_ → 4 (6–9)"; `6 + 5 + 4 = 15`.
- L3: hour 13: "13:4_ → 5", "13:5_ → 4", `5 + 4 = 9` (line: "five plus four endings, nine"). Hour 14: the four times 14:56, 14:57, 14:58, 14:59 listed → **4**.
- L4: `15 + 9 + 4 = 28`; case-1 subtotal badge **28**.

## case2 (3 lines) — column "2 _ : _ _"
- L0: clock **2 _ : _ _**; cell 2 must beat 2 but "hours ≤ 23" → only **23** survives (20, 21, 22 struck: not bigger
  than 2; 24+ struck: not an hour). Label "only 23".
- L1: "23:4_ → 5 endings (5–9)", "23:5_ → 4 (6–9)", `5 + 4 = 9`; subtotal badge **9**.
- L2: the three subtotals join: `50 + 28 + 9 = 87`; "= 87" on "eighty-seven" (after the pause); answer badge **D · 87**,
  chime at END of line. Strong motion beat #1 (e.g. all three column badges fly into one total).

## sol2 — Solution 2: focus on the third digit (9 lines)
Layout: the clock **_ _ : c _** with cell 3 purple at left; a 4-row table at right, columns
"third digit | real hours in front | endings after | count".
- L0: tag "Focus on the third digit"; cell 3 glows.
- L1: two empty slots in front light up ("2 smaller digits"), "≤ 5" chip → the four row labels **2, 3, 4, 5** appear.
- L2: column headers appear: "hours in front × endings after".
- L3: row 2: hours chip **01**, endings **7** (3–9), count **7**.
- L4: row 3: hours chips **01, 02, 12**, endings **6**, `3 \times 6 = 18`.
- L5: row 4: digits 0 1 2 3 shown, pairs **01 02 03 12 13 23** (6 chips), endings **5**, `6 \times 5 = 30`.
- L6: row 5: digits 0 1 2 3 4, ten pair chips **01 02 03 04 12 13 14 23 24 34**; on "aren't hours" **24** and **34**
  turn red and are struck. Shown: 10 (pair count label), 24, 34.
- L7: row 5 finishes: **8** hours, endings **4**, `8 \times 4 = 32`; then `7 + 18 + 30 + 32 = 87` with green check "87 again".
- L8: tag "use it when: one digit is squeezed from both sides" (arrows pressing on cell 3 from left and right).

## traps (7 lines, chapter "Common traps"). One red-bordered card per wrong choice.
- L0: card A **50**: only the case-0 column lit; case-1 and case-2 columns greyed with "forgot".
- L1: card B **78**: `50 + 28 = 78`; the hour-23 column (badge 9) flashes "missed".
- L2: card C **84**: the case-0 table again with the "minutes ≤ 5" limit struck red.
- L3: three extra red rows appear under the case-0 table: "6 | 5 × 3 | 15", "7 | 6 × 2 | 12", "8 | 7 × 1 | 7"
  (e.g. 06:7_ is not a time), products only (no 15 / 12 / 7 results: not said); then "+ 34" and `50 + 34 = 84`.
  Shown: 6, 7, 8, 5, 3, 2, 1, 34, 50, 84.
- L4: card E **210**: digit tiles sorted into a clock reading **67:89**, red ✗.
- L5: `10 \times 9 \times 8 \times 7` (= 5040 may appear only if said; it isn't, so don't show 5040).
- L6: `\div (4 \times 3 \times 2 \times 1)` joins it → `= 210`. Shown: 4, 3, 2, 1, 210. Small note "each set, shuffled".

## variant (2 lines, chapter "Your turn: a 12-hour clock")
- L0: a 12-hour clock showing **1:23** (three digit cells), with a faded **01:23** struck next to it.
- L1: prompt card: "A 12-hour clock shows 1:00 to 12:59, with no leading zero. How many of these times have digits in
  strictly increasing order?" Show **1:00 → 12:59** (said: "one o'clock to twelve fifty-nine"). No choices, no counts.

## try2 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, prompt + clock visible.

## variant-answer (3 lines, chapter "12-hour clock: the answer")
- L0: clock **_:_ _** (hours 1–9); beside it the case-0 clock **0 _ : _ _** with its leading 0 fading out → arrow "same
  times" → badge **50**.
- L1: hour chips **10** and **11** struck red ("0 < 1 ✗", "1 = 1 ✗").
- L2: hour 12: `6 + 5 + 4 = 15` (reuse the case-1 hour-12 rows), then `50 + 15 = 65`; "= 65" on "sixty-five" after the
  pause; answer badge **65**, chime at END of line. Strong beat #2.

## recap (3 lines, chapter "Recap")
- L0: three case columns 0 / 1 / 2 with arrows "limits the next digits".
- L1: the two limit chips side by side, big: "minutes start ≤ 5" and "hours ≤ 23".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you soon!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Think it's 210?"** with "210" in red.
- Figure: a big digital clock reading **01:23** with a rising staircase arrow over the digits and a big "?" badge
  (or "How many?" small under it). Never 87, no choices, no captions.

## meta.json
- title (61 chars): `AMC 8 Practice: Clock Digits in Increasing Order — Is It 210?`
- description:
  ```
  AMC 8 practice problem on counting clock times whose digits are in strictly increasing order, solved by casework on the first digit and by focusing on the minutes' first digit. (Level 5 of 5)
  On a 24-hour clock from 00:00 to 23:59, how many times have four digits that climb, like 01:23 or 14:59? Vantee splits the day into cases and shows why sorting any four digits is a trap.
  Then a second way that squeezes the middle digit, and a twist on a 12-hour clock for you to try.

  <chapter lines from tts.py>
  ```
- pinned_comment: `A digital clock shows the time from 00:00 to 23:59. How many times in one day are the four digits in strictly increasing order from left to right, like 01:23 or 14:59? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_arithmetic_template:c1-592`, posts `[]`.
