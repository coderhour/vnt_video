# 2026-12-24-lena-max-coin-tie (amc_practice_amc8_counting_template:c1-917)
**Answer:** 35/128, choice D (index 3). **Variant** (3 coins each, Lena exactly one more head): 15/64.
**Parent:** none (NEAR). `2026-12-24-ali-bea-five-coins` (who gets MORE heads, five each) has the same two rows and a similar ties table:
its layout may be reused. Its variant counts the same 70 ties, so keep the pictures here on "square and add".

**Prompt (verbatim):** Lena flips \(4\) fair coins and Max flips \(4\) fair coins. What is the probability that they get the same number of heads?
**Choices:** A \(\frac{35}{256}\), B \(\frac{1}{5}\), C \(\frac{1}{4}\), D \(\frac{35}{128}\), E \(\frac{3}{8}\)

Look: Lena = green rim #0cc281, Max = violet rim #7b61ff, coins with H / T. No lengths, nothing drawn to scale.

## Scenes (scene:line, lines from 0)
- intro:0 two rows of 4 spinning coins, name tags, "=?" between; no final faces.
- question: :1 prompt card, both 4s marked; :2 "same number of heads" marked, choices light up.
- asked: :0 pairs "0 = 0 … 4 = 4"; :1 HTTT next to TTHT, both "1 head", check; :2 2⁸ = 256. try1:0 pause, countdown 5.
- sol1-counts (new table, heads 0–4 / ways): :0 Lena's row only; :1 1, 4; :2 4 × 3 ÷ 2 = 6; :3 4, 1; :4 1 + 4 + 6 + 4 + 1 = 16, the same row copied for Max.
- sol1-match (third table row, ways × ways): :0 1; :1 a 4-by-4 grid of pairs, 16; :2 6-by-6 grid, 36; :3 16, 1; :4 sum 70;
  :5 70/256, ÷ 2 top and bottom; :6 REVEAL 35/128, D, chime.
- sol2 (new): :0 Lena's H and Max's T outlined; :1 Lena HHHT, Max HHTH: 3 + 1 = 4; :2 "L + (4 − M) = 4 when L = M"; :3 arrow both ways;
  :4 eight coins in one line, four get a gold ring: ringed Lena coins turn H, ringed Max coins turn T; :5 the unringed ones turn to the other side;
  :6 8 × 7 × 6 × 5 = 1680; :7 1680 ÷ 24 = 70 ✓.
- traps (one card per choice): :0–:1 B, bars 1, 4, 6, 4, 1 of different heights; :2–:3 A, 70/512 with 512 = 2⁹ crossed, 8 coins; :4 E, Lena's row alone, 6/16;
  :5 C, 64/256 against 70/256.
- variant: :0 two rows of 3; :1 "Lena = Max + 1". try2:0 pause.
- variant-answer: :0 ways 1, 3, 3, 1 for each; arrows from Max's k to Lena's k + 1: :1 3; :2 9; :3 3; :4 3 + 9 + 3 = 15, 2⁶ = 64; :5 REVEAL 15/64.
- recap:0 the squares 1, 16, 36, 16, 1; :1 bars, tallest in the middle; :2 sign-off.

## Traps
- A 35/256: 70 divided by 512 instead of 256 (bank note).
- B 1/5: zero to four heads treated as equally likely.
- C 1/4: no natural slip; it would need 64 ties.
- E 3/8: only Lena's coins, exactly two heads (6 of 16).

## Not on screen early
- 1, 4, 6, 4, 1 before sol1-counts; 70 before sol1-match:4; 35/128 marked right before sol1-match:6; "Max's tails" before sol2:0.
- 15 before variant-answer:4; 15/64 before variant-answer:5.

## Thumb
Hook "Same Score?", Lena's 4 green coins over Max's 4 violet coins, all faces "?", chip "AMC 8 Practice".

## As built
- Layout from ali-bea-five-coins (Composition.tsx here is self-contained). Table rows: heads / Lena's ways / Max's ways / ways × ways; a 4×4 then 6×6 dot grid under it for the pair counts.
- sol1-counts: Lena's 4 "?" coins, then the 4 one-head rows (:1) and the 4 one-tail rows (:3) under the table.
- sol1-match:5–6 fade the table out; 70/256 → ÷2 → 35/128 with the chips and the D badge.
- sol2: Lena HHHT / Max HHTH (3 + 1 = 4); eight coins with picks {1st, 3rd, 6th, 8th}: ringed Lena coins → H, ringed Max coins → T, the rest the other side (2 heads each).
- traps: B bars equal then 1, 4, 6, 4, 1; A 35/256 = 70/512, "out of 512" struck, 2⁹ = 512 (9 coins) against 2⁸ = 256 (8 coins); E Lena's HHTT; C 1/4 = 64/256 vs 70/256.
- variant-answer: Max's ways → Lena's ways arrows shifted one column right, three products, 3 + 9 + 3 = 15, 2⁶ = 64.
- Thumb "Same Score?": 4 green over 4 violet "?" coins.
