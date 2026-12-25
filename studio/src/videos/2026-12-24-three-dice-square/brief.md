# Brief: 2026-12-24-three-dice-square

Question `amc_practice_amc8_mock_test_template:c2-359`. Answer **19/108, choice D (index 3)** (38 of 216 rolls).
Variant answer **5/18** (60 of 216). No parent: every scene is new. Lines are 1-based within each scene.

Prompt (verbatim): "Three fair six-sided dice are rolled. What is the probability that the product of the three numbers is a
perfect square?" Choices A–E: 1/27, 4/27, 1/6, 19/108, 2/9. No bank figure.

Sibling `2026-12-24-three-dice-any-triangle` also rolls three dice (sticks and triangles). Keep this one different: no sticks;
our pictures are **violet square faces** and the **6 × 6 table**.

## Not on screen too early
- 38, 38/216, 19/108, a ✓ on chip D: not before sol1-reveal (38 at L1, 38/216 at L2, 19/108 and ✓ at L3).
- 2 · 3 · 6 and 36 as a product: not before sol1-none L3. No dice showing 2, 3, 6 together before that (intro, cards, pause, thumb).
- No tinted 1 and 4 before sol1-faces L2. Case totals 8, 24, 6 only when spoken.
- Variant: 60, 60/216, 5/18 and the violet 9 only in variant-answer.

## Shared visuals
- `Die(n)`: rounded white die, pips or a numeral ≥ 48 px. Square faces 1 and 4 (and 9 in the variant) are violet; 2, 3, 5, 6 white.
- Case tally on the right, one row per case: "3 square faces", "2", "1", "0", each filled with its count when spoken.
- Table (sol2): 6 × 6, row = first die, column = second die, headers 1–6; cell colour = number of last rolls that work.

## Scenes
- **intro** L1: three tumbling dice with × between them, landing on 5, 2, 4 (= 40, not shown), then "= ?" in a square outline.
- **question** L1: full card + choice row by frame 240. L2 mark "Three fair six-sided dice". L3 mark "product" and "perfect square".
- **asked** L1: "product = multiply"; then a 3 × 3 dot square, 9 = 3 × 3.
- **try1**: pause card, 5 s countdown, question and choices.
- **sol1-faces** L1: 6 × 6 × 6 = 216. L2: six faces in a row, 1 and 4 turn violet (1 = 1 × 1, 4 = 2 × 2). L3: a violet die slides in
  beside a product and the "square?" lamp doesn't change. L4: the empty four-row tally.
- **sol1-cases** L1: three violet dice, 2 × 2 × 2 = 8 → tally. L2: two violet + one white (2, 3, 5, 6 cycle), tally 0. L3: one violet + two
  white with a "square?" bracket. L4: pair products 2·3 = 6, 2·5 = 10, 2·6 = 12, 3·5 = 15, 3·6 = 18, 5·6 = 30, all crossed as "not a square".
  L5: 5 × 5 = 25 with ✓. L6: 3 spots, 2 faces, 4 pairs (22, 33, 55, 66). L7: 3 × 2 × 4 = 24 → tally.
- **sol1-none** L1: a matching pair glows as a square, the third white die turns the lamp off. L2: 2·3·5 = 30, 2·5·6 = 60. L3: 3·5·6 = 90, then
  2·3·6 = 36 = 6 × 6 as the big beat. L4: the six orders 236, 263, 326, 362, 623, 632; 3 × 2 × 1 = 6 → tally.
- **sol1-reveal** L1: 8 + 24 + 6 = 38 (the 0 row stays in the tally). L2: 38/216, ÷ 2. L3: 19/108, ✓ on chip D, chime at line end.
- **sol2** L1: empty table and a "last die ?". L2: the diagonal and (1,4), (4,1) light up. L3: those 8 cells show "2".
  L4: example cell 4 and 3 → last die 3. L5: rows/columns 1 and 4 against 2, 3, 5, 6: 16 cells show "1".
  L6: cells made of two different numbers from 2, 3, 6. L7: example 3 and 6 → last die 2 (dice shown); 6 cells show "1".
  L8: 5 with 2, 3 or 6: 6 cells show "0" in grey. L9: 8 × 2 = 16; 16 + 16 + 6 = 38. L10: "when to use" note.
- **traps** L1 card A, L2 card B, L3–L4 card C, L5 card E (below).
- **variant** L1: each 5 face flips to 9; faces 1, 2, 3, 4, 6, 9 all white. L2: the question. **try2**: pause card, 5 s.
- **variant-answer** L1: 1, 4, 9 violet. L2: 3 × 3 × 3 = 27. L3: 3 spots × 3 faces × 3 pairs (22, 33, 66) = 27.
  L4: 2, 3, 6 in 6 orders; 27 + 27 + 6 = 60; 60/216. L5: ÷ 12 top and bottom. L6: 5/18, chime.
- **recap** L1: cases → add → divide by all the rolls. L2: SignOff "Happy multiplying!".

## Traps
- A 1/27: only the 8 rolls with three square faces (the bank's note). 8/216.
- B 4/27: what you'd get if you missed 2, 3, 6. 8 + 24 = 32, and 32/216.
- C 1/6: what you'd get if all 36 first pairs had exactly one last roll that works. Really 8 have two and 6 have none.
- E 2/9: what you'd get if you stopped at two dice. 8 of 36.

## Thumb
Hook "Hit or Miss?", three dice 5, 2, 4 with × between them and "= ?" in a square outline. No violet faces, no choices, no answer.
