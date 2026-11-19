# Builder brief: 2026-11-15-first-digit-sum

Question `amc_practice_amc8_counting_template:c1-124` (no figure in the bank). Answer **219** (choice C, index 2).
`narration.json` and `verify.py` are the contract: don't change maths or meaning. Line numbers below are 0-based within each scene.
Counting video: build lists / rows / a running total on screen as they're counted. Digits in a 4-box "number" widget
(four rounded boxes, first box primary green `#0cc281` = "the boss", other three secondary `#7b61ff`) is the recurring visual.
Math ≥ 48 px. Keep the stage above y ≈ 860.

## Scenes

**intro** (chapter "The question", frame 0 must already show the question idea)
- Frame 0: the rule as a figure: digit boxes `7 3 4 0` with a brace under `3 4 0` labelled `3+4+0 = 7`, arrow to the 7.
- L0 "Only three … start with a one. But fifty-five start with a nine": two chips appear on the beats: `1 _ _ _  → 3` then `9 _ _ _  → 55`.
  (These are true, verified: row 1 = 3, row 9 = 55.) Do NOT show any total.
- L1: a big "?" for the total.

**question**
- L0 "Hi, I'm Vantee." (shared name clip).
- L1: full prompt text on screen (KaTeX): "How many four-digit numbers have a first digit equal to the sum of the other three digits, like 7340?"
  Must be fully on screen by about 8 s.
- L2: highlight the 7340 example: `7 = 3 + 4 + 0`.
- L3 "Here are the five choices.": `<Choices>` row: A 165, B 210, C 219, D 220, E 285 (no highlight).

**asked**
- L0: digit boxes again, label "boss" on box 1, `= ? + ? + ?` under the others.
- L1: box 1 shows "1–9", with a red crossed-out 0.
- L2: boxes 2–4 show "0–9".

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`; question + choices still visible.

**sol1-small** (chapter "Solution 1: Fix the first digit")
- L0: box 1 set to 1.
- L1: list appears one by one: 1100, 1010, 1001 (the 1 among the last three in a colour), counter "3".
- L2: first digit 2. Group A (one 2 and two 0s): 2200, 2020, 2002.
- L3: Group B (1+1+0) in a second colour: 2110, 2101, 2011. Counter "3 + 3 = 6".

**sol1-seven**
- L0: switch to first digit 7; set up a table: rows keyed by 2nd digit b = 0…7.
- L1: row b = 0: `c + d = 7`.
- L2: show the pairs (0,7), (1,6), … (7,0) as small chips → "8 pairs" (pairs drawn one at a time or as a strip; count 8).
- L3: row b = 1: `c + d = 6` → "7 pairs".
- L4: the rest of the counts fill in down the column: 8, 7, 6, 5, 4, 3, 2, 1 (a staircase / bar shape works well: each bar one shorter).
- L5: `8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 36`. 36 highlighted.

**sol1-table**
- A 9-row table "first digit → ways". Build it.
- L1: row 1: `2 + 1 = 3`, row 2: `3 + 2 + 1 = 6`.
- L2: rows 1–5: 3, 6, 10, 15, 21.
- L3: rows 6–9: 28, 36, 45, 55. (Row 7 = 36 should echo the previous scene.)
- L4: highlight row 9 = 55, and flash the intro's "9 _ _ _ → 55" chip link.

**sol1-add**
- Running-total column next to the table; the voice says only running totals, so show them:
- L1: 3, 9, 19, 34, 55 (rows 1–5).
- L2: 83, 119, 164 (rows 6–8).
- L3: + 55 → **219**: the answer beat (Answer component, chime at the END of the line). Mark choice C.

**sol2-flip** (chapter "Solution 2: Stars and bars")
- L0: digit boxes with an arrow reversed (last three → first).
- L1: boxes 2–4 filled with free digits (e.g. 3, 4, 0), box 1 auto-fills with their sum 7 (it's "forced").
- L2: condition `1 ≤ b + c + d ≤ 9`; then a note "count 0 … 9, remove 0 later".

**sol2-stars**
- L0: equation row `b + c + d + e = 9`, e labelled "leftover" (helper).
- L1: `3 + 4 + 0 + 2 = 9` for 7340.
- L2: nine stars in a row (12 slots total once bars are in).
- L3: label the four groups: 2nd digit, 3rd digit, 4th digit, leftover.
- L4: place bars to make `★★★ | ★★★★ | | ★★` (3 stars, bar, 4 stars, bar, bar, 2 stars), group counts under it: 3, 4, 0, 2.
  Step the bars from slot to slot (never tween through in-between positions).
- L5: a second quick arrangement (e.g. `| ★★★★★ | ★ | ★★★` → 0, 5, 1, 3 → number 6051, first digit 6) to show "one way = one number".

**sol2-count**
- L0: 12 slots numbered 1–12, three of them become bars.
- L1: `12 × 11 × 10 = 1320`.
- L2: `\dfrac{12 × 11 × 10}{6} = 220` (the 6 = 3 × 2 × 1 orders of the same three bars; optional small aside "3·2·1 = 6").
- L3: the arrangement `| | | ★★★★★★★★★` → 0, 0, 0, 9 → "0000" in red, crossed out.
- L4: `220 − 1 = 219` → answer (chime at end of line).
- L5: small card "big lists → stars and bars".

**traps** (chapter "Common traps") — one red trap card per line, each showing the number and its reason:
- L0: **220**: "counts 0000" (0000 struck through).
- L1: **165**: one pair missed per row, e.g. (0,7) crossed out of the 8 pairs → 7.
- L2: rows become 1, 3, 6, 10, 15, 21, 28, 36, 45 → sum 165.
- L3: **210** = 219 − 9: one number missed per first digit, e.g. 7700 (show 1100, 2200, …, 9900 faintly, 9 of them).
- L4: **285** > 220: "at most 220" from Solution 2.

**variant** (chapter "Your turn: a variant")
- L0: three digit boxes; text "How many three-digit numbers have a first digit equal to the sum of the other two?"
- L1: `734`: `7 = 3 + 4`.

**try2** pause, `hold: 5`, `<Countdown seconds={5}>`, variant still visible. Never show 54 before variant-sol.

**variant-sol**
- L0: first digit 1 → 110, 101 → 2 ways.
- L1: rows 2, 3, 4, …, 10 (first digits 1 … 9).
- L2: `2 + 3 + ⋯ + 10 = 54` → answer chip (chime at end).
- L3: `\dfrac{11 × 10}{2} = 55`, `55 − 1 = 54` (removed one is 000).

**recap** (chapter "Recap")
- L0: card "Fix the first digit → count the ways → add the rows" (key_idea).
- L1: second card "or flip it: pick the last digits, the first follows".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Check the first digit!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"First = sum of the rest?"** (or "How many like 7340?").
Figure: big digit boxes `7 3 4 0` with the `3 + 4 + 0 = 7` brace. Never 219 or any choice.

## meta.json
```json
{"title": "AMC 8 Practice: Counting Digit Sums — First Digit Equals the Rest",
 "description": "AMC 8 practice counting problem on four-digit numbers whose first digit equals the sum of the other three, solved by fixing the first digit and with stars and bars. (Level 5 of 5)\nList a few, spot the pattern in each row, then add the rows.\nThen flip the question and count it in one step with stars and bars, and see why 220 is a trap.\n\n<chapter lines from tts.py>",
 "pinned_comment": "How many four-digit numbers have a first digit equal to the sum of the other three digits, like 7340? Comment your answer before you watch the solution!",
 "created": "2026-11-15",
 "question_id": "amc_practice_amc8_counting_template:c1-124",
 "posts": []}
```
Title is 65 chars.
