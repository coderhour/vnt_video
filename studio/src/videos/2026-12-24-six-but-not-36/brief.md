# Build brief: 2026-12-24-six-but-not-36

Question `amc_practice_amc8_number_theory_template:c1-186` (level 4). Answer **B = 8** (index 1). Variant (divisors of 10^4, multiples of 10 but not 100) answer **7**.
NEAR (topic only) `2026-11-07-divisors-ending-1`, `2026-11-16-square-divisors-9-factorial`: nothing to reuse but the stock lines.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals.

Prompt (verbatim): "How many positive divisors of \(2^5 \cdot 3^4\) are multiples of \(6\) but not multiples of \(36\)?"
Choices: A 6, B 8, C 12, D 20, E 30.

## Look
A dot grid of divisors: columns = number of 2s (0 to 5), rows = number of 3s (0 to 4), 30 cells. Green = kept, red = taken away, grey = not a multiple of 6. The kept cells form an L.

## Not on screen too early
- The grid appears only from sol1-six (30 cells are choice E's count: don't label it 30 before the traps).
- 8 as a count, ✓ on B, or the bare green L with a count: not before sol1-subtract L5 (L4 shows `20 − 12`, no result).
- Variant count 7 not before variant-answer L4. Nothing to scale (no figure).

## Scenes
- **intro**: a "÷ 6" gate with ✓ and a "÷ 36" gate with ✗, one "?" card between them.
- **question**: prompt card at L0; L1 marks `2^5 · 3^4`; L2 marks "multiples of 6" green, "not multiples of 36" red; L3 pulses the choices.
- **asked**: L0 five 2 tiles, four 3 tiles. L1 12: `12 = 2 × 6` ✓. L2 72: `72 = 12 × 6`, `72 = 2 × 36` ✗.
- **try1**: pause card, question and choices visible.
- **sol1-six**: L0 grid with its two axes. L1 `6 = 2 × 3`; column 0 and row 0 go grey. L2 brackets "5 choices", "4 choices". L3 `5 × 4 = 20` on the coloured block.
- **sol1-subtract**: L0 `36 = 2·2·3·3`. L1 outline from column 2 and row 2 on. L2 `4 × 3 = 12`, that block turns red. L3 the red block lifts out of the 20. L4 `20 − 12`. L5 `= 8` big green, the L stays. L6 ✓ on B.
- **sol2**: L0 the L enlarged, cells empty. L1 rule card. L2 the row "one 3" and the column "one 2" light up. L3 the row fills with 6, 12, 24, 48, 96. L4 the column fills with 6, 18, 54, 162. L5 cell 6 glows, `5 + 4 − 1 = 8`. L6 "see every number".
- **traps** (red cards, mini grid): L0 D 20 block, nothing taken out. L1 C 12 the red block. L2 E 30 whole grid, `6 × 5`. L3 A 6: last column and last row cut off. L4 `12 − 6 = 6`; the lost cells 96 and 162 blink.
- **variant**: L0 `10,000 = 10^4`. L1 "multiples of 10, not of 100". **try2**: pause.
- **variant-answer**: L0 a 5 by 5 grid, 2s across, 5s up. L1 `4 × 4 = 16`. L2 `3 × 3 = 9` red. L3 `16 − 9`. L4 `= 7` green. L5 the L fills: 10, 20, 40, 80 along the row, 50, 250, 1250 up the column.
- **recap**: L0 the block. L1 the red part lifts out. L2 `<SignOff start={at(scene, 2, 0.5)} text="See you at the next puzzle!" />`.

## Traps in one line each
A 6 stops at four 2s and three 3s · C 12 counts the multiples of 36 · D 20 never subtracts · E 30 counts every divisor.

## Thumb
Chip "AMC 8 Practice", hook **"Yes 6, No 36"**. Figure: big `2^5 · 3^4` between a green "6 ✓" and a red "36 ✗". No grid, no count.
