# Build brief: 2026-12-15-multiples-of-999

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-094` (difficulty 5). Answer **166,375**
(choice B, index 1). Variant (multiples of 99 below 1,000,000 with digit sum 18) answer **3025**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for the big numbers (166,375 / 1,001,001 style). Line
numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down), stage above y ≈ 860.

Near-twin (same topic only, not the same problem): `2026-12-15-times-eleven-no-carry` (digit sums + carries) and
`2026-11-16-digit-sum-drop-8`. Keep visuals different: no "×11" layouts; our signature visual is the 3×3 digit grid below.

**No figure.** Bank has no SVG. Number-theory video: a 9-slot digit strip split into three coloured blocks, a 3×3 column
grid, equation rows. Nothing is to scale, no ruler concern.

Bank prompt (verbatim on the question card): "How many positive multiples of \(999\) that are less than \(10^9\) have digit
sum \(27\)?" Choices (in order, lettered A–E): 91125, 166375, 500500, 1001000, 1001001 — show them with thousands commas:
91,125 · 166,375 · 500,500 · 1,001,000 · 1,001,001.

Hook pattern: **direct challenge** (plain question to the viewer, assigned name Clementine): "Can you beat Clementine?
Count multiples of 999 whose digits make 27." No size claim, no method named, no choice ruled out.

## Global rules
- Full question card AND the choice row on screen by ~8 s (card on question L1, choices by L4/L5).
- Never show 166,375, a ✓ on choice B, "55", "55³", "no carries" or "columns add to 9" before the pause ends. "55" first
  appears in sol1-count L4; 166,375 and the ✓ on B only on sol1-answer L2.
- Never show 3025 or "55 × 55 =" with its result before variant-answer L4. Sol1 must NOT show "55 × 55 = 3025" as an
  intermediate step: show `55 × 55 × 55 = 166,375` in one row only at sol1-answer L2 (L1 shows `55 × 55 × 55 = ?`).
- The variant and try2 cards show only the variant question (no choices).
- Shown == said: numbers on screen per line are the numbers spoken on that line (lists below). Every spoken result stays on
  screen ≥ 2 s.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` for fractions, never `\tfrac`. One equation per row, no chained
  equations (no `999+1=1000=…`). No "mod", no "≡".
- Block colours: left block `#0cc281` (primary green), middle `#7b61ff` (violet), right block `#f59e0b` (amber). Keep them
  in every scene so the kid tracks blocks. Traps red `#ef4343`; correct `#21c45d`.
- Reveals (sol1-answer L2, variant-answer L4): chime at the END of the line. Strong motion beat only there.
- Chosen-letter collision: none (blocks are called left/middle/right, never A/B/C).

## Shared visuals
**Digit strip:** nine tiles (~120 px wide), grouped 3-3-3 with a 40 px gap between blocks, each block tinted its colour.
**Column grid:** the three blocks stacked as rows (left block on top, then middle, then right), digits aligned in three
columns (hundreds / tens / ones), a rule line under them and a sum row below. Columns are labelled lightly only by
position (no words needed).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the empty 9-slot strip, big, centre, with "÷ 999 ?" chip and "digit sum 27 ?" chip. Digits in the tiles cycle
through random values (shimmer, not readable as a real example). "Clementine" name pill top-left. Numbers: 999, 27.

### question, 5 lines
Strip slides to the top (scale 0.6); prompt card fades in on L1. L2–L3 highlight "multiples of 999", "less than 10⁹",
"digit sum 27". L4: chips A 91,125, B 166,375 slide in; L5: C 500,500, D 1,001,000, E 1,001,001.

### asked, 1 line
`10⁹ = 1,000,000,000` row (a 1 with 9 zeros, zeros counted by a quick tick). Then the strip shows `000 000 999` with
the leading zeros greyed ("short ones get zeros in front"). Numbers: 10⁹, 1, 9, 0 (and 999 shown as the padded example —
it's a multiple and fine to show; do NOT show its digit sum).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt + choices visible.

### sol1-blocks (chapter "Solution 1: three blocks"), 4 lines
- L1: the strip splits into three coloured blocks, labels "left", "middle", "right" under them. Numbers: 9, 3.
- L2: row `1000 = 999 + 1` then row `1000 → remainder 1` (÷ 999). Numbers: 1000, 999, 1.
- L3: row `1,000,000 = 1000 × 1000` then `→ remainder 1`. Numbers: 1,000,000, 1000, 1.
- L4: the place values: `left × 1,000,000 + middle × 1000 + right` with each multiplier fading to "×1"; row
  `number ⟶ same remainder as left + middle + right`. Numbers: 999.

### sol1-sums, 2 lines
- L1: `left + middle + right ≤ 3 × 999`. Numbers: 3, 999.
- L2: three chips: 999, 1998, 2997 (green outline). Numbers: 999, 1998, 2997.

### sol1-carries, 6 lines
- L1: small column addition of the three blocks (grid), digits sliding down into the sum row. A "carry" label waits.
- L2: side example: `5 + 7 = 12`; digits 5, 7 → "digit sum 12"; 12 → "digit sum 3". Numbers: 5, 7, 12, 3.
- L3: the carry animates: 10 in the ones column turns into a 1 hopping left; red badge "−9". Numbers: 10, 1, 9.
- L4: rule card: `digit sum of number = digit sum of block sum + 9 × (carries)`. Numbers: 9.
- L5: under the three chips 999, 1998, 2997 write "digit sum 27" each (9+9+9, 1+9+9+8, 2+9+9+7 may appear small). Numbers: 27.
- L6: rule card update: `digit sum ≥ 27`, and `= 27 ⟺ no carries` (use words "exactly when"). Numbers: 27.

### sol1-columns, 2 lines
- L1: 1998 and 2997 chips grey out (4 digits need a carry); 999 glows. Numbers: 999 (+ "fourth digit": 4 not shown as a numeral).
- L2: the grid with the example: left 234, middle 315, right 450; column sums 9 | 9 | 9 under each column, sum row 999.
  Numbers: 9, 2, 3, 4, 3, 1, 5, 4, 5, 0.

### sol1-count, 4 lines
- L1: brief ✓ next to the grid ("any blocks like that work"); then focus on ONE column (3 cells) with "? + ? + ? = 9".
- L2: list: top digit 0, then the 10 pairs (0,9) … (9,0) as a compact row, count "10". Numbers: 0, 9, 10.
- L3: a staircase bar chart: bars 10, 9, 8 … 1 for top digit 0…9 (labels 0, 1, 9 at least). Numbers: 1, 9.
- L4: `10 + 9 + 8 + … + 1 = 55`. Numbers: 10, 9, 8, 1, 55.

### sol1-answer, 2 lines
- L1: three columns each tagged "55"; row `55 × 55 × 55 = ?`.
- L2: `?` flips to **166,375** (success green), choice B chip gets ✓. Numbers: 166,375.

### sol2 (chapter "Solution 2: dots and bars"), 5 lines
- L1: 9 dots in a row. Numbers: 55, 9.
- L2: two bars drop in, e.g. `●● | ●●●● | ●●●` → digits 2, 4, 3 under the groups (top, middle, bottom). Speak-matched:
  only "2 bars" is spoken, so make the example digits small/secondary (they illustrate, not new results). Numbers: 2.
- L3: 11 slots outlined; label "9 dots + 2 bars = 11 spots". Numbers: 11, 9, 2.
- L4: `\dfrac{11 \times 10}{2} = 55`. Numbers: 11, 10, 2, 55.
- L5: tip card "small total, few places → dots and bars". Numbers: 9.

### traps (chapter "Common traps"), 6 lines
- L1: chip E 1,001,001 in red; row `10⁹ ÷ 999 → 1,001,001 multiples`. Numbers: 999, 10⁹ (1,001,001 is the chip).
- L2: `999,999,999` → "digit sum 81". Numbers: 27, 81.
- L3: chip D 1,001,000 red; `1,001,001 − 1`. Numbers: 1.
- L4: chip C 500,500 red; "all ways left + middle + right = 999". Numbers: 999.
- L5: grid with 009 / 009 / 981 (left/middle/right), ones column 9+9+1 = 19 flashes red with a carry; label "digit sum 36".
  Numbers: 9, 9, 981, 999, 36.
- L6: chip A 91,125 red; `45³`; mini 10-slot strip next to the correct 11. Numbers: 45, 10, 11.

### variant (chapter "Your turn: a variant"), 1 line + try2 (pause, hold 5)
Card: "How many positive multiples of 99, less than 1,000,000, have digit sum 18?" Six-slot strip (2-2-2 blocks).
`<Countdown seconds={5}>` on try2.

### variant-answer, 4 lines
- L1: `100 = 99 + 1 → remainder 1`; strip splits into three 2-digit blocks. Numbers: 100, 99, 1, 6, 3, 2.
- L2: chips 99, 198, 297 with "digit sum 18"; "no carries". Numbers: 99, 198, 297, 18.
- L3: 3×2 grid, column sums 9 | 9; each column tagged 55; row `55 × 55 = ?`. Numbers: 2, 9, 55.
- L4: `?` → **3025**. Numbers: 3025.

### recap (chapter "Recap"), 3 lines
- L1: big-idea card: "Multiple of 999 → add the 3-digit blocks". Numbers: 999, 3.
- L2: "Each carry: +9 to the digit sum. No carries → every column adds to 9." Numbers: 9.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the blocks!" />`. Sign-off line text: "Split a long number into
  blocks of three tonight, and add them up. Enjoy the blocks!"

## TTS notes
- "ten to the ninth" must not be read as "tenth". If `--check` mishears, reword to "ten to the power nine" and list it.
- Long numbers ("one hundred sixty-six thousand, three hundred seventy-five") keep their comma pause.
- "nine, nine and nine hundred eighty-one" (traps L5): if the commas drop, change to "the blocks nine, nine and nine
  hundred eighty-one".

## Thumb (SKILL §7)
`Thumb` on `ThumbFrame`, chip "AMC 10 Practice", hook **"Under a Billion?"** (96 px), figure: the 9-slot strip in the three
block colours with "÷ 999" and "Σ digits = 27" chips. No answer, no choices, no captions.

## Title + thumb pairs (picked #1)
1. Multiples of 999 With Digit Sum 27 | AMC 10 Number Theory — thumb "Under a Billion?"  ← picked
2. How Many Multiples of 999 Sum to 27? | AMC 10 Number Theory — "Nine Digits, One Rule"
3. Below 10⁹: 999's Multiples, Digit Sum 27 | AMC 10 Digits — "Count Them All?"
4. Digit Sum 27 and a Multiple of 999 | AMC 10 Number Theory — "Three Blocks?"
5. 999 Times What Gives Digit Sum 27? | AMC 10 Number Theory — "Which Ones Count?"
#1 beat #2: both numbers up front in plain search words without opening on "How many"; #2's thumb is a vague phrase.
