# Build brief: 2026-11-18-multiples-9-increasing

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-055` (difficulty 5). Answer **14, choice D**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change the maths or meaning (reword only for TTS, and list it).
`caption_digits` is on, and `captions` overrides every line with digit strings. Spoken digit-by-digit strings
("one two six nine", "six seven eight nine") are the numbers **1269**, **6789** on screen; spoken groups
("one, two, six") are chip rows `1 2 6`. Line numbers are 1-based within each scene. Coordinates are px on 1920×1080
(y down). Keep the stage above y ≈ 860 (captions).
The bank has no figure; no geometry, so **no off-scale figures are needed** (nothing on screen can be measured for the answer).
Hook pattern: which is bigger / guess first ("more with four digits, or with five?"); it is paid off in the recap (a tie).

Cousin video `2026-11-17-odd-digit-multiples-9` (odd digits, repeats, orders, candies + dividers). Keep this one visually
different: NO candies, NO dividers, NO "count the orders". The picture here is **digit tiles on a staircase**.

Choices (letters fixed): A 3, B 11, C 12, D 14, E 15.

## Colors (one meaning each, whole video, shapes AND KaTeX)
- digit tiles = primary blue `#3c83f6`; sum-18 sets = green `#0cc281`; sum-27 sets = purple `#8b5cf6`.
- "extra steps" (Solution 2, added on top of 1234) = amber `#f59f0a` blocks; "taken away" (from 6789) = amber outline, faded.
- ruled-out things (zero in front, repeats, sums outside 10–30, too-small maxes) = grey `#9aa3ad`, struck (strike the
  whole equation incl. its result, so every struck line stays true).
- traps red `#ef4343`; the correct answer success green `#21c45d`.

## Figure S: the staircase (intro, Solution 1 `sets`, Solution 2, Thumb)
Digit tiles ~130×150, each tile sitting one step (40 px) higher than the one to its left, so a rising number literally
climbs. Centered x = 960, base y ≈ 700. Frame 0 shows TWO staircases side by side: a 4-tile one (x ≈ 560) and a
5-tile one (x ≈ 1360), all tiles showing `?`, each with a small tag "multiple of 9" under it and a big `?` between them.
Do not show any real digits on them in the intro (no answer, no sets).

## Scenes

**intro** (frame 0: Figure S, title strip "Rising digits" with the example `1357` in a small staircase in the corner.)
- L1 "four digits" → highlight the 4-tile staircase; "or with five" → the 5-tile one. A "≥ ?" scale icon between them.
  Shows: 9, 4, 5 (as "multiple of 9", "4 digits", "5 digits"), 1357 chip. Never 14, never "tie".

**question** (question card across the top: prompt KaTeX ≥ 48 px "How many four-digit multiples of 9 have digits that
increase from left to right, like 1357?", the 5 choice chips under it; the 4-tile staircase below showing `1 3 5 7`.)
- L1 name line: no extra visual.
- L2 `Mark` "four-digit", "multiples of 9", "increase from left to right" in turn; `1357` climbs on the staircase.
- L3 chips A 3, B 11, C 12, D 14, E 15 light up in turn.

**asked** (card shrinks to a strip at the top)
- L1 with the question's `1357` tiles only: the `5` drops to the same step as the `3` and greys ("no repeats"),
  then a grey `0` tile slides to the front and is struck ("zero only fits in front"). No new numbers on screen.
- L2 rule pill: `digits add to a multiple of 9  ⇔  number is a multiple of 9`.

**try1** pause card (`hold: 5`, `<Countdown seconds={5}>`), question strip + choices visible.

**sets** (chapter "Solution 1: count digit sets")
- L1 four loose tiles `6 1 9 2` drop in, jumbled.
- L2 they slide onto the staircase as `1 2 6 9` (green glow); the other arrangements are shown only as
  grey unlabeled blurred tiles (no specific numbers). Pill: "1 set → exactly 1 number". Shows: 1269.
- L3 equation rows: `1 + 2 + 3 + 4 = 10` (smallest, staircase `1234`) and `6 + 7 + 8 + 9 = 30` (biggest, `6789`).
- L4 number line 10 … 30 with tick marks; multiples of 9 marked: **18** (green) and **27** (purple). 9 and 36 shown
  greyed OUTSIDE the range ends. Shows: 10, 30, 18, 27.

**list18** — a table, rows by biggest digit (left column "biggest", right column the green sets, each set a chip row
of 4 tiles, biggest digit at the right end).
- L1 header "Sum 18 — biggest digit first".
- L2 row `9`: "others add to 9": `1 2 6 | 9`, `1 3 5 | 9`, `2 3 4 | 9`. Shows: 9, 3 (others), 1 2 6, 1 3 5, 2 3 4.
- L3 row `8`: "others add to 10": `1 2 7 8`, `1 3 6 8`, `1 4 5 8`, `2 3 5 8`.
- L4 row `7`: "others add to 11": `1 4 6 7`, `2 3 6 7`, `2 4 5 7`.
- L5 row `6`: "others add to 12, using 1–5": `3 4 5 6`.
- L6 row `5`: struck grey `5 + 4 + 3 + 2 = 14` (strike the whole equation) with "too small".
- L7 row counts 3, 4, 3, 1 appear at the right; `3 + 4 + 3 + 1 = 11` green total.

**list27** (the 18-table shrinks to a "11 sets" green badge at the top-left)
- L1 struck grey `8 + 7 + 6 + 5 = 26` with "too small".
- L2 a `9` tile locks in at the right; "others add to 18": groups `8 7 3`, `8 6 4`, `7 6 5`.
- L3 they sort onto staircases in purple: **3789**, **4689**, **5679**.
- L4 `11 + 3 = 14`; choice chip **D 14** turns success green. No "tie" yet.

**top** (chapter "Solution 2: climb the staircase") — one big staircase `6 7 8 9`, sum tag 30.
- L1 staircase `6789`, tag "sum 30".
- L2 `30 − 27 = 3` tag; amber "take 3" counter; rule note "never take more than from the digit to its left".
- L3 three mini-staircases appear one by one, each with faded amber outline showing what was removed:
  take `3` from the 6 → **3789**; take `2, 1` from 6, 7 → **4689**; take `1, 1, 1` from 6, 7, 8 → **5679**.
- L4 the three splits `3`, `2 + 1`, `1 + 1 + 1` in a row next to the three purple sets; "3 ways to split 3".

**bottom** — staircase `1 2 3 4`, sum tag 10.
- L1 `1234`, "sum 10"; `18 − 10 = 8` → "8 extra steps" (8 amber blocks waiting at the side). Shows: 18, 1234, 10, 8.
- L2 amber blocks stack on the tiles; a rule tag "each column ≥ the one to its left" (extras never shrink, left to right).
- L3 `4 + 5 = 9`: the last tile `4` can rise by at most 5 → cap line drawn at digit 9 ("max 5 extras").
- L4 example: split `4, 2, 2` placed as extras `0, 2, 2, 4` on `1 2 3 4` → **1458** (green). Shows: 4, 2, 2, 1234, 1458.
- L5 split chips (green) row 1: `5+3`, `4+4`, `5+2+1`, `4+3+1`, `4+2+2`, `3+3+2`.
- L6 row 2: `5+1+1+1`, `4+2+1+1`, `3+3+1+1`, `3+2+2+1`, `2+2+2+2`; total badge "11 sets". No other splits on screen.
- L7 the two ends highlighted (`1234` bottom and `6789` top) with "near the ends = few splits".

**traps** (chapter "Common traps") — choice chips in a column, each gets its line.
- L1 A **3**: only the purple 27 group lit; the green 11 badge greyed with a red "forgot 18".
- L2 B **11**: only the green group lit; the purple 3 greyed, red "forgot 27".
- L3 C **12**: `11 + 1`; purple **3789** found, then **4689** and **5679** as red-outlined "missed" ghosts.
- L4 E **15**: `11 + 4`; the 3 purple sets plus a red **5589** whose two 5s sit on the same step (it doesn't climb), struck.
  (D is the answer; no trap line.)

**variant** (chapter "Your turn: falling digits") — a DOWN staircase (each tile one step lower than its left neighbor)
showing `9 6 4 0`, question card "How many four-digit multiples of 9 have digits that fall from left to right, like 9640?".
Shows: 9, 9640. Don't show 24 or any set.

**try2** pause card (`hold: 5`, `<Countdown seconds={5}>`), variant question visible.

**variant-answer** (chapter "Falling digits: the answer")
- L1 a `0` tile slides to the right end of a falling staircase. The 14-set badge (green 11 + purple 3) flips: e.g.
  `1269 → 9621`. Shows: 14.
- L2 `0 + 1 + 2 + 3 = 6` and `9 + 8 + 7 = 24` (with zero); mini number line 6 … 24, multiples 9 and 18 marked, 27
  greyed past the end. Shows: 0, 6, 24 (and 9, 8, 7, 1, 2, 3).
- L3 "others add to 9": `1 2 6`, `1 3 5`, `2 3 4` (+ `0`) → "3 sets".
- L4 "others add to 18": `1 8 9`, `2 7 9`, `3 6 9`, `3 7 8`, `4 5 9`, `4 6 8`, `5 6 7` (+ `0`) → "7 sets".
- L5 `14 + 3 + 7 = 24` success green.

**recap** (chapter "Recap")
- L1 the two staircases from the intro return. A row of the nine tiles `1 … 9` with `= 45`.
- L2 four tiles (a green set, e.g. `1 2 6 9`) lift out, tagged "multiple of 9"; the five left over (`3 4 5 7 8`) glow,
  with `45 − (multiple of 9) = multiple of 9` under them. Shows: 4, 5, 45, 9 (no other sums: they aren't said).
- L3 lines connect 4-sets to 5-sets ("pairs"); `14 = 14`, "It's a tie!" Shows: 14, 4, 5.
- L4 key-idea card: "Digits must rise → each set makes one number. Count the sets."
- L5 `<SignOff start={at(scene, <last line>, 0.1)} text="Happy counting!" />`.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook at 96 px: **"4 Digits or 5?"** (the "5" may be red). Figure: the two climbing staircases
of `?` tiles (4 vs 5) from the intro, big, with a small "multiples of 9" tag. Never 14, never "tie", no choice row.

## meta.json text
- **title** (64 chars): `Four Digits or Five? Rising Multiples of 9 | AMC 8 Number Theory`
- **description**:
```
How many four-digit multiples of 9 have digits that rise from left to right, like 1357?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on multiples of 9 and rising digits, solved with the digit-sum rule, an organized list of digit sets and a staircase trick. (Level 5 of 5)
A multiples-of-9 puzzle with a hidden shortcut.
Then try the bonus: falling digits, where a zero can join in.
Plus: four digits or five, which gives more?

<chapter lines from tts.py>
```
- **pinned_comment**: `How many four-digit multiples of 9 have digits that increase from left to right, like 1357? Comment your answer before you watch the solution!`
