# 2026-12-24-halves-same-heads (amc_practice_amc8_counting_template:c1-894)
**Answer:** 5/16, choice C (index 2). **Variant** (7 flips, first two against last five): 21/128.
**Parent:** none (NEAR). `2026-12-24-ali-bea-five-coins` has a similar ways / ways × ways table.

**Prompt (verbatim):** A fair coin is flipped \(6\) times. What is the probability that the first \(3\) flips and the last \(3\) flips have the same number of heads?
**Choices:** A \(\frac{1}{8}\), B \(\frac{1}{4}\), C \(\frac{5}{16}\), D \(\frac{3}{8}\), E \(\frac{1}{2}\)

Look: rows of round coins, H violet #7b61ff with white H, T white with a grey rim. A dashed cut line between flip 3 and flip 4;
first half on a pale green tray, last half on a pale violet tray. No lengths, nothing drawn to scale.

## Scenes (scene:line, lines from 0)
- intro:0 six spinning coins, the cut line drops in the middle, "match?" above; no faces shown.
- question: :1 prompt card, "6 times" marked; :2 bracket first 3 / last 3; :3 the five choices light up in order.
- asked: :0 row H T T | T T H; :1 "1 head" under each tray, check mark; :2 2⁶ = 64. try1:0 pause, countdown 5.
- sol1-half (new): one tray of 3 coins, all 8 rows: :0 eight small rows; :1 sorted into columns 0 heads (TTT) and 1 head (HTT, THT, TTH);
  :2 columns 2 heads (HHT, HTH, THH) and 3 heads (HHH). Column heads "1, 3, 3, 1".
- sol1-match: table heads in each half 0–3 / first half ways / last half ways / matches: :0 1 × 1 = 1; :1 3 × 3 = 9, a 3-by-3 grid of pairs;
  :2 3 × 3 = 9 and 1 × 1 = 1; :3 1 + 9 + 9 + 1 = 20; :4 20/64, ÷ 4 top and bottom; :5 REVEAL 5/16, C, chime.
- sol2 (new): :0 six coins, the last three turn over; :1 H ↔ T, then turned back to the old row (one new row for each old row); :2 HHT | THH → HHT | HTT, "2 + 1 = 3"; :3 "h + (3 − h) = 3";
  :4 "match ⇔ 3 heads in all"; :5 6 × 5 × 4 = 120; :6 120 ÷ 6 = 20 ✓ same count (3 × 2 × 1 = 6 orders small); :7 longer row, fine to be plain.
- traps (one card per choice): :0–:1 B, columns 1, 3, 3, 1 of different heights; :2–:3 A, HTT | HTT copy against HTT | TTH; :4 D, the first tray only, 3 of 8;
  :5–:6 E, 20 match / 44 don't.
- variant: :0 seven coins; :1 cut line after flip 2, trays of 2 and 5. try2:0 pause.
- variant-answer: table 0, 1, 2 heads: :0 first two 1, 2, 1; :1 last five 1, 5; :2 5 × 4 ÷ 2 = 10; :3 1, 10, 10; :4 sum 21, 2⁷ = 128; :5 REVEAL 21/128.
- recap:0 the 1, 9, 9, 1 table small; :1 sign-off, six coins cut in two.

## Traps
- A 1/8: last half must copy the first exactly (8 of 64).
- B 1/4: the four head counts treated as equally likely.
- D 3/8: the first half alone has exactly one head (3 of 8), the last half ignored.
- E 1/2: "match or not" as fifty-fifty (really 20 against 44).

## Not on screen early
- 1, 3, 3, 1 before sol1-half:1; 20 before sol1-match:3; 5/16 marked right before sol1-match:5; the turning-over idea before sol2:0.
- 21 before variant-answer:4; 21/128 before variant-answer:5.

## Thumb
Hook "Left = Right?", three coins | cut line | three coins, all faces "?" (no faces that show a match), chip "AMC 8 Practice".
