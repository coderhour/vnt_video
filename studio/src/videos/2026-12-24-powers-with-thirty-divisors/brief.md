# Build brief: 2026-12-24-powers-with-thirty-divisors

Question `amc_practice_amc8_mock_test_template:c2-178` (level 4). Answer **C = 6** (index 2): 720, 1200, 1620, 4050, 7500, 11250. Variant (18 divisors) answer **3**: 180, 300, 450.
NEAR `2026-12-24-thirty-divisors` (smallest number with 30 divisors, also a product of plus-one numbers): keep the look apart; here three power "slots", no size race.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals.

Prompt (verbatim): "How many numbers of the form \(2^a \cdot 3^b \cdot 5^c\), where \(a\), \(b\) and \(c\) are positive integers, have exactly \(30\) positive divisors?"
Choices: A 3, B 4, C 6, D 8, E 12.

## Look
Three columns with big bases 2, 3, 5 and an empty exponent slot on each (violet). Plus-one numbers sit in green boxes under the slots.

## Not on screen too early
- 6 as a count, or ✓ on C: not before sol1-orders L3 (L2 shows `3 × 2 × 1`, no result). No finished list of six orders or of the six numbers before that.
- The powers 1, 2, 4 not before sol1-split L4. Variant count 3 not before variant-answer L4.
- Nothing to scale.

## Scenes
- **intro**: bases 2, 3, 5 with empty slots; a counter "divisors: ?" with target 30.
- **question**: prompt card and choices at L0; L1 marks the form 2^a · 3^b · 5^c; L2 marks "positive integers"; L3 marks "exactly 30 positive divisors"; L4 pulses the choices.
- **asked**: L0 10 with 1, 2, 5, 10. L1 slots show "≥ 1".
- **try1**: pause card, question and choices visible.
- **sol1-recipe**: L0 `40 = 2·2·2 × 5`. L1 option rows: twos 0, 1, 2, 3 (4 options); five 0, 1 (2 options). L2 `4 × 2 = 8` as a 4-by-2 grid of the divisors 1, 2, 4, 8 / 5, 10, 20, 40. L3 `2³ × 5¹ → (3+1)(1+1)`.
- **sol1-split**: L0 `(a+1)(b+1)(c+1) = 30`. L1 each box "≥ 2". L2 `30 = 2 × 3 × 5`. L3 the prime tiles drop one into each box (one order as an example, tag "some order"). L4 `2, 3, 5` minus 1 each: `1, 2, 4`.
- **sol1-orders**: L0 power cards 1, 2, 4 fan out over base 2, "3 choices". L1 base 3 "2 choices", base 5 "1 choice". L2 `3 × 2 × 1`. L3 `= 6` big green. L4 ✓ on C.
- **sol2**: a table, columns a+1 | (b+1)(c+1) | ways. L0 header, chip "a+1 ≥ 2". L1 row 2: 15 = 3×5, 5×3. L2 row 3: 10 = 2×5, 5×2. L3 row 5: 6 = 2×3, 3×2. L4 rows 6, 10, 15 leave 5, 3, 2, struck "prime". L5 row 30 leaves 1, struck;
  `3 × 2 = 6`. L6 `2⁴ × 3² × 5 = 16 × 9 × 5 = 720`; the other five numbers small beside it: 1200, 1620, 4050, 7500, 11250.
- **traps** (red cards): L0 A 3: the 4 card over base 2, 3 or 5. L1 cards 1 and 2 swap. L2 D 8: `1 × 2 × 4 = 8`. L3 B 4: table with two orders missing. L4 E 12: `6 × 2`, "every order is already here".
- **variant**: same form, "exactly 18 positive divisors", slots empty. **try2**: pause.
- **variant-answer**: L0 `18 = 2 × 3 × 3`. L1 powers `1, 2, 2`. L2 the two 2 cards swap, nothing changes. L3 the 1 card over base 2, 3, 5 in turn. L4 `= 3` green (then small: 450, 300, 180).
- **recap**: L0 `(a+1)(b+1)(c+1)` = divisor count. L1 split, then orders. L2 `<SignOff start={at(scene, 2, 0.5)} text="See you at the next one!" />`.

## Traps in one line each
A 3 places only the 4 · B 4 misses two orders · D 8 multiplies the powers · E 12 doubles a full list.

## Thumb
Chip "AMC 8 Practice", hook **"Fill the Powers"**. Figure: big 2, 3, 5 with empty exponent slots and a "?" in each. No powers, no count.

## As built (Composition.tsx)
- Bases 2, 3, 5 (ink) with a dashed violet exponent slot; plus-one boxes are green. Choices A–E visible from L0 of `question`; asked/try1 also show question + choices + the three bases.
- sol1-split: the tiles 2, 3, 5 fly into boxes `a+1`, `b+1`, `c+1` in column order (tag "one example order"), then `− 1` fills the slots 1, 2, 4. sol1-orders: one example order (2, 1, 4) is placed card by card; the badge is "C ✓".
- sol2: table columns `a+1 | rest | splits | ways`, right panel with `rest = (b+1)(c+1)`, `3 × 2 = 6`, the factored 720 and the other five numbers (shown from "these numbers"); ways and ✗ are plain coloured text.
- traps: A = the 4 card visits each base, then the other two swap; D = `1 × 2 × 4 = 8` under the chip D 8 (the chip is struck, not the equation); B = six-order grid (`1, 2, 4` = powers on 2, 3, 5) with two dashed "?" cells; E = the grid fills up and `6 ×2` shows at "doubled", the "×2" is struck at "already".
- variant-answer: boxes `a+1 = 2, 3, 3`, `− 1` chips, slots 1, 2, 2, ⇄ on the two matching bases, the 1 card visits each base (the boxes follow), `3 numbers`, then 450, 300, 180.
- Thumb: "Fill the Powers", three bases with "?" slots.
