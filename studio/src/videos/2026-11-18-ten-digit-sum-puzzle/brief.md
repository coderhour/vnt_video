# Build brief: 2026-11-18-ten-digit-sum-puzzle

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-759` (difficulty 5). Answer **1026, choice B**.
Variant answer **1206** (never shown or said before `variant-answer` L4).
`narration.json` (48 lines) and `verify.py` are the contract. Don't change maths or meaning; reword only for TTS and list
every reworded line. `caption_digits` is on, and `captions` overrides 17 lines (letter groups "ABC", "+" rows, sums).
Keep them; if you reword a line, re-key its override.
The `narration.json` title equals the meta title below.
Line numbers are 1-based within each scene. Coordinates: px on the 1920×1080 frame, y down. Stage above y ≈ 860.
Hook pattern: **trap-first** (1023 is the tempting choice A; it is impossible).

The bank has **no figure**. Choices (letters fixed): **A 1023, B 1026, C 1035, D 1062, E 1089**.
Question card text (KaTeX): `\overline{ABC} + \overline{DEF} = \overline{GHIJ}` + "The ten letters stand for the ten digits
0 to 9, each used once, and no number starts with 0. What is the smallest possible value of GHIJ?"

## The core figure: a column addition of letter tiles (build once, reuse)
Right-aligned column sum, centered at x ≈ 960 (left half x ≈ 300–900 when a right panel of rows is needed):
```
      A B C
  +   D E F
  ---------
    G H I J
```
Each letter is a rounded tile (~110 px, gap 16 px, 64 px+ letters). Top six tiles violet `#7b61ff` tint ("top"), bottom
four green `#0cc281` tint ("bottom"). A small carry slot (~48 px digits) above each of the ones, tens and hundreds
columns. Below the figure, a strip of ten digit chips 0 1 2 … 9 (the digit pool); a chip greys out when a digit gets used.
Tiles show letters until a step fills digits in. Nothing here is to scale, so there's no off-scale rule; the rule is:
**never put digits into the tiles before `sol1-build` L4** (no example sum, no 1026 in the pool layout).

## Global rules
- Never show 1026 (or 437 + 589) before `sol1-build` L5. The "1026 · Choice B" answer chip lands on `sol1-build` L6 (chime at
  the end of the line; the one strong motion beat).
- Never show 1206, 347 + 859, "6 or 15" before `variant-answer`. The variant card shows only the rule change.
- "9 or 18" first appears on `sol1-cases` L5 (the aha). Before that, only the cases rows.
- Every number said is on screen on that line (lists below). Spoken "bottom total" = on-screen label "bottom total" (words,
  no variable letter).

## intro (1 line) — chapter "The question"
- L1: Column figure (letters) on screen from frame 0, with the five choices faint on the right; choice A "1023" big and
  pulsing, then a red ✗ stamp "impossible" at "impossible"; a small "9" glows at "hidden nine". Numbers: 1023, 9.
  The full question card slides in at the end of the line (full question by ~6 s).

## question (3 lines)
- L1: Question card + figure; Mark sweep on ABC, DEF, GHIJ as named. Numbers: 3 (three-digit), 4 (four-digit).
- L2: Digit pool strip 0–9 pops in left to right; "no leading 0" note with A, D, G tiles outlined. Numbers: 10, 0, 9, 0.
- L3: `Choices` row: A 1023, B 1026, C 1035, D 1062, E 1089. Numbers: the five choices.

## asked (2 lines)
- L1 ("Hi, I'm Vantee."): card stays; no new numbers.
- L2: Top six tiles glow violet with label "6 on top", bottom four green "4 in the answer", "no repeats"; goal chip
  "smallest GHIJ". Numbers: 6, 4.

## try1 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`), question card + choices visible.

## sol1-carry (3 lines) — chapter "Solution 1: follow the carries"
Separate mini example on the right (NOT in the puzzle tiles): one column `7 + 9`.
- L1: Column `7 + 9 = 16`; write 6 below, a "1" travels up-left into the next column's carry slot. Numbers: 7, 9, 16, 6, 1.
- L2: Two chips: "before: 7 + 9 = 16" and "after: 6 + 1 = 7". Numbers: 7, 9, 16, 6, 1, 7.
- L3: Arrow between chips "−9"; rule card "each carry: digit total drops by 9". Numbers: 9.

## sol1-totals (4 lines)
Back to the letter figure (left), equation rows on the right panel (x ≈ 1050–1860).
- L1: Row `0 + 1 + 2 + \dots + 9 = 45` (all ten pool chips light up). Numbers: 0, 1, 2, 9, 45.
- L2: Brace under GHIJ: "bottom total"; brace beside ABC/DEF: "top total". Numbers: 4, 6.
- L3: Rows `\text{top} + \text{bottom} = 45` and `\text{top} = \text{bottom} + 9 \times \text{carries}`. Numbers: 45, 9.
- L4: The second row slides into the first: `\text{bottom} + \text{bottom} + 9 \times \text{carries} = 45`. Numbers: 9, 45.

## sol1-cases (5 lines)
A three-row table on the right; the hundreds carry slot in the figure lights up on L1.
- L1: Hundreds-column carry slot gets a "1" (the G); note "must carry". Chips "1, 2 or 3 carries". Numbers: 4 (digits), 1, 2, 3.
- L2: Row `1 \text{ carry}: 45 - 9 = 36,\ 36 \div 2 = 18` ✓. Numbers: 1, 45, 9, 36, 18.
- L3: Row `2 \text{ carries}: 45 - 18 = 27` → "odd ✗" (red, strike the whole row result: "27 ÷ 2 ✗ not whole"). Numbers: 2, 45, 18, 27.
- L4: Row `3 \text{ carries}: 45 - 27 = 18,\ 18 \div 2 = 9` ✓. Numbers: 3, 45, 27, 18, 9.
- L5: Big chip under GHIJ: "G + H + I + J = 9 or 18" (aha, gentle pop). Numbers: 9, 18.

## sol1-build (6 lines) — chapter "Solution 1: build the smallest"
Fill the bottom tiles one by one; the pool chip greys out as each digit is used.
- L1: Small row `\text{under } 1000 + 1000 = 2000`; G tile shows **1**. Numbers: 1000, 2000, 1.
- L2: H tile shows **0**; row `1 + 0 + I + J = 9 \text{ or } 18`. Numbers: 0, 1, 0, 9, 18.
- L3: Row `I + J = 8 \text{ or } 17`; under 17 a small note `17 = 8 + 9` ("tens digit 8"), under 8 "starts lower"; 8 circled. Numbers: 8, 17, 8, 9.
- L4: Pool chips 0 and 1 greyed; I tile tries 2 (lowest free); row `2 + 6 = 8`; J tile shows **6**. Numbers: 0, 1, 2, 6, 8.
- L5: Top tiles fill: 4 3 7 / 5 8 9; the carry 1s appear in the three slots as the columns add, and the sum row reads 1026
  on "one thousand twenty-six". Show only the carry 1s and the final digits, no column-sum numbers. Numbers: 437, 589, 1026.
- L6: All ten pool chips greyed ("each digit once" ✓); answer chip **1026 · Choice B** (chime at line end). Numbers: 1026.

## sol2 (8 lines) — chapter "Solution 2: the nines trick"
Rows on the right panel; letter figure (digits cleared back to letters) on the left.
- L1: Rule card: "a number and its digit total leave the same remainder ÷ 9". Numbers: 9.
- L2: Rows `100 = 99 + 1`, `10 = 9 + 1`; the 99 and 9 fade ("the nines drop out"). Numbers: 100, 99, 1, 10, 9, 1.
- L3: Label on ABC + DEF: "remainder of 45 − bottom" (the six top tiles' digits). Numbers: 6, 45.
- L4: Label on GHIJ: "remainder of bottom"; "=" sign between the two labels with "same number". No numbers.
- L5: Row `45 - \text{bottom} \text{ and bottom: same remainder}` → `+\,\text{bottom}`: `2 \times \text{bottom}: \text{no remainder, like } 45`. Numbers: 2, 45.
- L6: Row `2 \times \text{bottom} = \text{even multiple of } 9` → `\text{bottom} = \text{multiple of } 9`. Numbers: 9.
- L7: Row `\text{not } 0 \text{ (G is 1)}`, row `\text{most: } 1 + 9 + 8 + 7 = 25` → chip "9 or 18". Numbers: 0, 1, 9, 8, 7, 25, 9, 18.
- L8: "When?" chip: "know the ÷ 9 rule → no carries to track". Numbers: 9.

## traps (6 lines) — chapter "Common traps"
One trap card at a time (red `#ef4343` border + ✗), choice letter + value big, a working row inside.
- L1 (A 1023): card "A 1023": "smallest number with 4 different digits" (1, 0, 2, 3 tiles). Numbers: 1023, 4.
- L2: Row `1 + 0 + 2 + 3 = 6` → "not 9 or 18 ✗". Numbers: 6, 9, 18 (also 1, 0, 2, 3 on the row).
- L3 (C 1035): card "C 1035": I tile "3" with a skipped "2" chip bouncing aside (`1 + 0 + 3 + 5 = 9` is true, so no strike
  on it); note "bigger than 1026". Numbers: 1035, 2, 3.
- L4 (D 1062): card "D 1062": 1026 → 1062 with the last two tiles swapping places; note "works, but bigger". Numbers: 1062.
  (1026 on screen is fine here, after the reveal.)
- L5 (E 1089): card "E 1089": tiles 1, 0, 8, 9 and row `1 + 0 + 8 + 9 = 18`; note "bigger than 1026". Numbers: 1089, 18, 1, 0, 8, 9.
- L6: Habit card: "Before you build: what must the digits add to?". No numbers.

## variant (1 line) — chapter "Your turn: a variant"
- L1: Variant card: same letter figure; H tile outlined red with a "≠ 0" badge; "smallest GHIJ?". Numbers: 0.

## try2 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`) with the variant card visible.

## variant-answer (4 lines)
- L1: G tile **1**; H tile tries 0 (✗ rule) and 1 (✗ taken), then **2**. Numbers: 1, 0, 1, 2.
- L2: Rows `1 + 2 + I + J = 9 \text{ or } 18` → `I + J = 6 \text{ or } 15`. Numbers: 1, 2, 9, 18, 6, 15.
- L3: I tile **0** (pool chip 0 still free), J tile **6**; "6" circled as smaller. Numbers: 6, 0, 6.
- L4: Top tiles fill 3 4 7 / 8 5 9; sum 1206; answer chip **1206** (chime at line end). Numbers: 347, 859, 1206.

## recap (3 lines) — chapter "Recap"
- L1: Rule card: "In an addition: each carry → digit total drops by 9" with the 7 + 9 mini column. Number: 9 (and 7, 9, 16 small).
- L2: Card: "here: GHIJ's digits add to 9 or 18". Numbers: 9, 18.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Invent your own digit sum!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 8 Practice". Hook (96 px): **"Smallest Sum? Not 1023!"** ("Not 1023!" in red `#ef4343`).
- Figure: the letter-tile column sum ABC + DEF = GHIJ, big, with the 0–9 digit pool strip under it. Letters only: no 1026,
  no 9/18, no choices, no captions.

## meta.json (step 7)
- **title** (63 chars): `Ten Digits, One Sum: Why Can't It Be 1023? | AMC 8 Number Theory`
- **description**:
  ```
  Use each digit 0 to 9 exactly once in ABC + DEF = GHIJ. How small can GHIJ be?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on place value and digit sums, solved by tracking the carries and with the divide-by-9 remainder rule. (Level 5 of 5)
  Vantee shows what a carry does to the digits, builds the smallest sum step by step, and explains every wrong choice.
  Then try the variant: the hundreds digit can't be 0.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `ABC + DEF = GHIJ uses each digit 0 to 9 exactly once, and no number starts with 0. What is the smallest possible GHIJ: 1023, 1026, 1035, 1062 or 1089? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_number_theory_template:c1-759"`, `"created": "2026-11-18"`, `"posts": []`, no `status`.
