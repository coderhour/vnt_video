# Builder brief: 2026-12-25-one-two-short

Question `amc_practice_amc10_number_theory_template:c4-131` (AMC 10, level 4).
Prompt: How many \(3\)-element subsets of \(\{1,2,3,\ldots,20\}\) have a product that is a multiple of \(8\)?
Core trick: sort 1–20 by how many factors of 2 each has, then count the subsets whose total stays below three (complement).

Answer **560, choice A** (index 0). Choices: A 560, B 580, C 695, D 1020, E 1140. Variant (1 to 12): **107**.
`verify.py` asserts every number by brute force. 60 narration lines. Hook pattern: **trap-first**.
Sign-off: `<SignOff text="Keep exploring!" />`. Line numbers start at 0 within each scene.
Nearest existing video: `2026-12-21-dice-product-by-four` (AMC 8 dice probability, multiple of 4). Same family, but that one is
dice with repeats and a probability; this one is subsets, needs pair/trio counts and has the extra "one 4" case. Keep the look different (no dice).

## Packaging
Title + thumb-hook pairs considered:
1. **"Pick 3 From 1–20: Think It's 695?" + "One 2 Short!"** (chosen)
2. "Pick 3 Numbers: Is the Product a Multiple of 8?" + "One 2 Short!"
3. "3 Numbers, Multiple of 8: Not 695!" + "Spot the Miss"
4. "The Sneaky 4 in This Subset Problem" + "Is One Even Enough?"
5. "Count the Hidden 2s From 1 to 20" + "Need Three!"

Pair 1 beats pair 2 because it names the setup and the trap in 34 characters, while the thumb explains the trap with different words.
Full title: "Pick 3 From 1–20: Think It's 695? | AMC 10 Number Theory". 695 is a wrong choice.
**Thumb:** `ThumbFrame`, chip "AMC 10 Practice", hook "Does It Count?" ("Count?" in red; replaced "One 2 Short!" after review: it gave away the trap).
Figure: three big tiles 4 · 5 · 7, no tokens (they are the key insight). No product, no choices, no 560.

## Shared visuals
- **Number tile:** rounded square, 116 px, number ≥ 56 px. **Grid** (intro, question): 2 rows of 10, gap 16, pitch 132; centre of number n
  is x = 366 + 132·((n − 1) mod 10), y = 420 for 1–10 and y = 552 for 11–20 (whole grid x 308–1612, centred).
- **Token:** purple `#7b61ff` disc with a white "2" (digit ≥ 48 px). One disc per factor of 2. Empty slot = dashed circle.
- **Token table** (from sol1-tokens on): four rows at the left; label on the left, tiles to its right, count at the end:
  `0 tokens`: 1 3 5 7 9 11 13 15 17 19 → 10 | `1 token`: 2 6 10 14 18 → 5 | `2 tokens`: 4 12 20 → 3 | `3+ tokens`: 8 (three discs), 16 (four) → 2.
  In later scenes shrink it to a side strip showing only labels and counts (10, 5, 3, 2), ≥ 48 px.
- **Meter:** three token slots, "needs 3". Full = green, not full = red.
- Colours: odd tiles grey, one-token light purple, two-token orange, 8 and 16 green `#0cc281`, traps red `#ef4343`, correct `#21c45d`.

## Global rules
- 560 only as an unmarked choice (question, try1) until sol1-finish line 2. Chime at the END of that line.
- 695 in the intro is crossed out; after that it is an unmarked choice until traps line 0.
- 580 as a sum only from sol1-finish line 0. No running total in sol1-cases, only the four case results: 120 + 225 + 100 is 445 and invites side sums.
- 135 only on sol1-cases line 8. In sol1-cases the fourth case row stays hidden until line 7; no empty fourth slot before that.
- Do not show a trio of one two-token number and two odds before sol1-cases line 7 (it is the aha).
- 107 only on variant-a line 5; chime at its end.
- Say "trio" = "3-element subset": show both words together on asked line 0.
- Every spoken number is on screen at that moment, ≥ 48 px. Stage above y ≈ 860.

## Scenes
1. **intro** (≤ 8 s). Grid 1–20 from frame 0, title row "3 numbers · product a multiple of 8". Line 0: big `695` drops in and is struck in red.
   Line 1: a "?" card with three blank tiles slides past a net; no numbers on the tiles.
2. **question** (5). Line 0: name line; the full question card is already in (by ~8–10 s), grid below. Line 1: grid glows, chip "3-element subsets".
   Line 2: highlight "product … multiple of 8". Line 3: choices A 560, B 580, C 695. Line 4: D 1020, E 1140.
3. **asked** (3). Line 0: chip "3-element subset = trio, any order", three blank tiles swap places. Line 1: tiles 3, 6, 20: `3 × 6 × 20 = 360 = 45 × 8` ✓.
   Line 2: tiles 2, 5, 7: `2 × 5 × 7 = 70`, `70 ÷ 8 = 8 R 6` ✗. No tokens yet.
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-tokens** (6). Line 0: `8 = 2 × 2 × 2`, the three 2s turn into tokens and fill the meter. Line 1: grid tiles; odds go to row "0 tokens", count 10.
   Line 2: 2, 6, 10, 14, 18 fly to row "1 token" as named, one disc each (show `6 = 2 × 3`), count 5. Line 3: 4, 12, 20 with two discs
   (show `12 = 2 × 2 × 3`), count 3. Line 4: 8 with three, 16 with four; the meter fills from 8 alone. Line 5: tiles 2 (one disc), 4 (two discs), 5 (none):
   the discs drop into the meter, 1 + 2 + 0 = 3 ✓, `2 × 4 × 5 = 40 = 5 × 8`; rule card "3 tokens or more = hit".
6. **sol1-total** (3). Line 0: three slots 20, 19, 18. Line 1: one trio in its six orders (2·4·5 rearranged), then `20 × 19 × 18 ÷ 6 = 1140`.
   Line 2: heading "Misses", chips 0, 1, 2 tokens.
7. **sol1-cases** (9). Token strip on the left, case rows on the right; every row = picture of the trio + sum.
   - Lines 0–1: three grey tiles; `10 × 9 × 8 ÷ 6 = 120` (÷ 6 again for the six orders).
   - Lines 2–4: one light-purple + two grey; `10 × 9 ÷ 2 = 45` (small tag "÷ 2: either order") on line 3, `5 × 45 = 225` on line 4.
   - Lines 5–6: two light-purple + one grey; `5 × 4 ÷ 2 = 10`, `10 × 10 = 100`.
   - Lines 7–8: row 4 slides in in orange: one two-token tile + two grey, 4 pulsing with its two discs; `3 × 45 = 135` on line 8.
8. **sol1-finish** (3). Line 0: `120 + 225 + 100 + 135 = 580`. Line 1: `1140 − 580 = ?`. Line 2: 560, badge "A", chime.
9. **sol2** (11). Table with columns "evens", "works when", "count".
   Line 0: header, ten even tiles / ten odd tiles. Line 1: row 0 evens → 0. Line 2: row 3 evens "always", three discs fill the meter.
   Line 3: `10 × 9 × 8 ÷ 6 = 120`. Line 4: row 2 evens; example pair 2, 6 = two discs, meter one short, red; pair 2, 4 = full, green.
   Line 5: `10 × 9 ÷ 2 = 45`; the five one-token tiles 2 6 10 14 18 with `5 × 4 ÷ 2 = 10` fail; `45 − 10 = 35`. Line 6: `35 × 10 = 350`.
   Line 7: row 1 even; 8 and 16 light up, other evens dim. Line 8: `2 × 45 = 90`. Line 9: `120 + 350 + 90 = 560`, badge. Line 10: tip card.
10. **traps** (5), one card per line.
    - 0: C, `1140 − (120 + 225 + 100) = 695`; an empty outline where 135 belongs, label "missing: one two-token number + 2 odds".
    - 1: tiles 4, 5, 7: `4 × 5 × 7 = 140`, meter 2 of 3, third slot dashed red "one 2 short".
    - 2: B, `120 + 225 + 100 + 135 = 580`, tag "misses". 3: D, `1140 − 120 = 1020`, tag "at least one even"; the 4, 5, 7 card stays as the counterexample.
    - 4: E, `20 × 19 × 18 ÷ 6 = 1140`, tag "all trios".
11. **variant-q** (2). Tiles 1–12 (2 rows of 6), question card "How many 3-element subsets of {1, 2, …, 12} have a product that is a multiple of 8?".
12. **try2** pause, hold 5, `<Countdown seconds={5}>`, question visible, no tokens drawn on the tiles.
13. **variant-a** (6). Line 0: odds 1 3 5 7 9 11 (6), evens 2 4 6 8 10 12 (6), tokens appear. Line 1: `6 × 5 × 4 ÷ 6 = 20`. Line 2: `6 × 5 ÷ 2 = 15`; 2, 6, 10 glow.
    Line 3: pairs (2, 6), (2, 10), (6, 10) crossed; `15 − 3 = 12`, `12 × 6 = 72`. Line 4: 8 alone; `6 × 5 ÷ 2 = 15`, `1 × 15 = 15`. Line 5: `20 + 72 + 15 = 107`.
14. **recap** (3). Line 0: meter with three tokens, "multiple of 8 = at least three 2s". Line 1: two chips "hits" / "misses", the four miss kinds ticked off.
    Line 2: SignOff.
