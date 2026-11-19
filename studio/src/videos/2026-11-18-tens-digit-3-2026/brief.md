# Build brief: 2026-11-18-tens-digit-3-2026

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-333` (difficulty 5). Answer **2, choice B**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on, and `captions` overrides the lines with "zero one / zero seven / zero three" so they show `01`, `07`, `03`
(keep those overrides in sync if you reword a line). Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions). The bank has no figure.
Hook pattern: guess first. Choices (letters fixed): A 0, B 2, C 4, D 8, E 9.

Key visuals: the **giant number** (`3 × 3 × 3 × … × 3` with a brace "2026 threes", and `3^{2026}` with the last two digit
slots `? ?` boxed, tens slot highlighted), the **ending table** (powers 1–20 with their last two digits, a 4-column ×
5-row grid), the **loop clock** (20 spots around a circle, the endings on it), and the **squaring ladder** (3⁵ → 3¹⁰ → 3²⁰ → 3²⁰²⁰ → 3²⁰²⁶).

## Colors (one meaning each, whole video, shapes AND KaTeX)
- kept last two digits = primary green `#0cc281`; dropped hundreds (and higher digits) = grey `#9aa3ad`, struck or faded.
- the tens digit (the target) = violet `#7b61ff` outline/box wherever it's pointed at.
- `01` (the restart) = amber `#f59f0a`, everywhere it appears (table, clock, ladder, variant).
- traps red `#ef4343`; the correct answer success green `#21c45d`.

## Figure A: the giant number (intro, question, asked)
Top: KaTeX `3 \times 3 \times 3 \times 3 \times \cdots \times 3` (≥ 56 px), with an under-brace labelled `2026 \text{ threes}`.
Below it, `= 3^{2026}` large, and a row of digit boxes `\square\square\square \cdots \square\,\square` ending in two boxes
marked `?` `?`; the second-from-right `?` has a violet outline and a small label "tens". No real digits.
(3²⁰²⁶ has 967 digits; don't show or say that number.)

## Figure B: the ending table (keep, list, laps; small again in traps)
A grid, 4 columns × 5 rows, filled row by row: each cell `3^{k}` (small, grey label 40 px) over its ending (52 px, green):
the endings as spoken: 3, 9, 27, 81 / 43, 29, 87, 61 / 83, 49, 47, 41 / 23, 69, 07, 21 / 63, 89, 67, 01.
(Write the first ones as `3`, `9` — not `03`, `09` — they are spoken that way; `07` and `01` as spoken.) Left x ≈ 120–1000,
top y ≈ 170; equation rows on a right panel x ≈ 1060–1880. Every cell keeps its `3^k` label (the habit in traps L6).

## Figure C: the loop clock (list L5, laps)
20 dots on a circle (radius ≈ 260, center ≈ (520, 500)). The **01 spot (amber) sits at the top** and is both the start
and 3²⁰; going clockwise from it: 3, 9, 27, … 67, then back to 01. A marker runs the loop. One step = one more ×3.

## Scenes

**intro** (frame 0: Figure A is up, full.) Chapter "The question".
- L1 the `3 ×` factors type out fast left to right, the brace "2026 threes" lands, then the violet tens `?` pulses on
  "Guess its tens digit". Nothing else. No choices yet.

**question** (question card: prompt `\text{What is the tens digit of } 3^{2026}?` ≥ 56 px across the top, Figure A smaller below)
- L1 name line: no extra visual.
- L2 the prompt is read; `Mark` "tens digit".
- L3 chips A 0, B 2, C 4, D 8, E 9 light up in turn.

**asked** (card shrinks to a strip at the top)
- L1 `365` big with the place labels hundreds / tens / ones under its digits; the `6` gets the violet box on "it's the six".
- L2 back to Figure A's digit row: the left boxes fade grey, the last two `? ?` boxes glow green; tag "just the last two digits".

**try1** pause card (`hold: 5`, `<Countdown seconds={5}>`), the question card visible.

**keep** (Solution 1; Figure B starts)
- L1 table frame appears with headers; tag "keep the last two digits".
- L2 cells `3^1: 3`, `3^2: 9`, `3^3: 27`, `3^4: 81` as said; then row `81 \times 3 = 243` on the right.
- L3 in `243` the `2` turns grey and lifts away, `43` stays green; question tag "drop the 200?".
- L4 row `200 \times 3 = 600` (grey) with tag "whole hundreds × any whole number = whole hundreds"; the 600 never reaches
  the last-two-digit slots.
- L5 row `43 \times 3 = 129` (`1` grey) → keep `29`; cell `3^6: 29` fills in (cell `3^5: 43` filled on L3).

**list** (table keeps filling)
- (all of list) a small violet `×3` hop arrow between consecutive cells as each one fills, so each ending visibly comes
  from the one before.
- L1 cells 7–10 as said: 87, 61, 83, 49; `3^{10}` cell pulses on "three to the tenth".
- L2 cells 11–16: 47, 41, 23, 69, 07, 21.
- L3 cells 17–20: 63, 89, 67, then **01** (amber, small pop) on "zero one"; `3^{20}` label pulses.
- L4 row `01 \times 3 = 03` and the first cell `3` flashes: "back to the start".
- L5 Figure C replaces/sits beside the table: the 20 endings on the clock, arrow 01 → 3; tag "repeats every 20 powers".

**laps**
- L1 row `20 \times 101 = 2020` (20 violet = loop length); the marker spins full laps from 01 back to 01 with a lap
  counter, and stops **parked on 01** with the counter reading exactly **101** (01 = the ending of 3²⁰²⁰).
- L2 row `2026 - 2020 = 6`, tag "101 laps + 6 steps".
- L3 row `3^{2026} \to \text{ends like } 3^{6}`; on the clock the marker steps 6 spots from 01: 3, 9, 27, 81, 43, 29 (step counter 1…6;
  it must stop on 29, not 87 — the traps are exactly these off-by-one slips).
- L4 cell/spot `29` glows; the `2` gets the violet tens box; big **2** success green + chime at the END of the line; chip B lights.
  Never show the answer 2 in a box, the chip B lit, or "tens digit = 2" before L4.

**square** (Solution 2; the squaring ladder on the right, rows top to bottom)
- L1 ladder title "jump ahead by squaring".
- L2 row `3^5 = 3 \times 3 \times 3 \times 3 \times 3 = 243`.
- L3 row `3^5 \times 3^5 = 3^{10}` with tag "5 + 5 = 10 threes"; then `243` with the `2` greyed: "square just the 43".
- L4 row `43 \times 43 = 1849` (`18` grey) → `3^{10}` ends in `49`.
- L5 row `49 \times 49 = 2401` (`24` grey) → `3^{20}` ends in `01` (amber). Show `01` here only at the end of L5 or on jump L1.

**jump**
- L1 `01` tag stays; mini rows `\ldots 01 \times \ldots 01 = \ldots 01` (e.g. `101 \times 201 = 20301`, tiny, 48 px, optional).
  Must be a true equation if numbers are shown (101 × 201 = 20301 is true).
- L2 row `3^{2020} = (3^{20})^{101}` with "101 copies" under-brace; → ends in `01`.
- L3 row `3^6 = 243 \times 3 = 729`.
- L4 row `\ldots 01 \times 729 \to \ldots 29`; the `2` violet box; "2 again!" (soft chime at line end, optional).
- L5 note card: "long list? square to jump ahead".

**traps** (each trap = a red-outlined card on the right with the choice letter + value; Figure B small on the left with the
trap's cell marked)
- L1 card "A 0"; the clock marker parked on 01 (as in laps L1); row `3^{2020} \to 01` with the `0` circled red as the tens digit.
- L2 arrow `2020 \to 2026` labelled `+6 \text{ steps}`; "don't drop the leftover".
- L3 card "C 4"; cell `3^5: 43` marked red, the `4` circled; a "one step early" arrow from cell 6 back to cell 5.
- L4 card "D 8"; cell `3^7: 87` marked red, the `8` circled; "one step too far" arrow from cell 6 to cell 7.
- L5 card "E 9"; `29` big with place labels tens / ones, the `9` (ones) circled red, the `2` (tens) violet.
- L6 habit card: "number every ending: 3¹, 3², 3³ …" with the table's `3^k` labels pulsing.

**variant** (clean card) Chapter "Your turn: powers of seven". L1: `\text{What is the tens digit of } 7^{2026}?` big, plus a
small digit row ending in `? ?`. No endings, no loop length.

**try2** pause card (`hold: 5`, `<Countdown seconds={5}>`), the variant card visible. Nothing of the answer.

**variant-answer** (a small 4-cell table, `7^1 … 7^4`)
- L1 cells `7^1: 7`, row `7 \times 7 = 49`, cell `7^2: 49`.
- L2 row `49 \times 7 = 343` (`3` grey) → cell `7^3: 43`.
- L3 row `43 \times 7 = 301` (`3` grey) → cell `7^4: 01` amber; a small 4-spot loop clock, arrow 01 → 7; tag "loop of 4".
- L4 row `4 \times 506 = 2024`, then `2026 - 2024 = 2`, tag "2 steps left".
- L5 marker steps from 01: `07`, then `49`; the `4` gets the violet tens box; big **4** green + chime at the END of the line.
  (4 is also trap C's value in the main question: don't reuse the red "C 4" card style here; this is a success reveal.)

**recap**
- L1 card row 1: "last two digits → keep only the last two as you multiply".
- L2 card row 2: "reach 01 → it starts over → take whole laps off the power, count what's left", tiny loop icon.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy lap counting!" />` (0-based line index 2).

## Numbers that must be on screen, per line (shown == said)
intro L1 2026, 3 ·
question L2 3²⁰²⁶ · L3 0, 2, 4, 8, 9 ·
asked L1 365, 6 · L2 (last two digit slots) ·
keep L1 3 · L2 3, 9, 27, 81; 81 × 3 = 243 · L3 43, 200 · L4 200 × 3 = 600 · L5 43 × 3 = 129, 29 ·
list L1 87, 61, 83, 49; 3¹⁰ · L2 47, 41, 23, 69, 07, 21 · L3 63, 89, 67, 01; 3²⁰ · L4 01 × 3 = 03, 3 · L5 20 ·
laps L1 2026; 20 × 101 = 2020 · L2 101, 6 · L3 3²⁰²⁶, 3⁶ · L4 3⁶, 29, 2, B ·
square L1 — · L2 3⁵, five 3s, 243 · L3 3⁵ × 3⁵ = 3¹⁰ (5 + 5 = 10), 43 · L4 43 × 43 = 1849; 3¹⁰, 49 · L5 3²⁰; 49 × 49 = 2401 ·
jump L1 01 · L2 3²⁰²⁰, 101, 01 · L3 3⁶ = 243 × 3 = 729 · L4 01 × 29 → 29, 2 · L5 — ·
traps L1 A 0; 3²⁰²⁰, 01 · L2 2026, 6 · L3 C 4; 43, 3⁵ · L4 D 8; 87, 3⁷ · L5 E 9; 29 · L6 — ·
variant L1 7²⁰²⁶ ·
variant-answer L1 7; 7 × 7 = 49 · L2 49 × 7 = 343, 43 · L3 43 × 7 = 301, 01, 4 · L4 4 × 506 = 2024, 2 · L5 2; 01, 07, 49; 4 ·
recap L2 01.
Gating: never show "tens digit = 2" or chip B lit before laps L4; the table may show 29 in cell 6 from keep L5 (that's the
list, not the reveal). Never show the variant's endings, loop length or 4 before variant-answer.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Guess the tens digit"**. Figure: big `3^{2026}` (≥ 200 px) with the digit-box row
under it ending in `? ?`, the tens `?` violet-outlined and glowing; faint `3 × 3 × 3 × …` behind. Never show 2, 29, the
ending table, a choice row or captions.

## meta.json text (step 7)
- **title** (52 chars): `Guess the Tens Digit of 3^2026 | AMC 8 Number Theory`
- **description**:
  ```
  Multiply 2026 threes together. What is the tens digit of the giant number you get?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on the last two digits of a huge power, solved by keeping only the last two digits, finding the repeating cycle and jumping ahead by squaring (Level 5 of 5).
  Vantee shows two ways: a list of endings that loops, and a faster squaring shortcut. Then try powers of seven on your own.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
  (must not give 2, 29, the loop length 20 or "3^20 ends in 01").
- **pinned_comment**: `What is the tens digit of 3^2026?\n(A) 0  (B) 2  (C) 4  (D) 8  (E) 9\n\nComment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_mixed_template:c1-333`, `created`: `2026-11-18`.
