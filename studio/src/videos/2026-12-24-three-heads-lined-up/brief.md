# 2026-12-24-three-heads-lined-up (amc_practice_amc8_counting_template:c1-896)
**Answer:** 1/4, choice C (index 2). **Variant** (8 flips, at least five heads in a row): 5/64.
**Parent:** none (NEAR). `2026-12-24-five-flips-triple-run` (same side three times, either side) has similar rows; here only HEADS count.

**Prompt (verbatim):** A fair coin is flipped \(5\) times. What is the probability of getting at least \(3\) heads in a row somewhere?
**Choices:** A \(\frac{5}{32}\), B \(\frac{3}{16}\), C \(\frac{1}{4}\), D \(\frac{3}{8}\), E \(\frac{1}{2}\)

Look: rows of round coins, H violet #7b61ff, T white with grey rim, free flip = dashed coin with "H/T". The run sits in a green #0cc281 capsule;
the tail in front of it is a red "stopper" coin rim. Flip numbers 1–5 under the coins. No lengths, nothing drawn to scale.

## Scenes (scene:line, lines from 0)
- intro:0 five spinning coins, "H H H in a row?" above; no final faces.
- question: :1 prompt card, "5 times" marked; :2 "at least 3 heads in a row" marked, choices light up.
- asked: :0 T HHH T, check; :1 HH T HH, cross; :2 "3, 4 or 5 in a row" chip; :3 2⁵ = 32. try1:0 pause, countdown 5.
- sol1-start (new, one line per start): :0 capsule slides along five slots; :1 it stops at slots 1, 2, 3; :2 [HHH] ? ? , 2 × 2 = 4;
  :3 T [HHH] ?; :4 flip 1 as H: the capsule would grow to the left, "already counted"; :5 2 rows.
- sol1-add: :0 ? T [HHH], 2 rows; :1 HHH T HHH = 7 slots, only 5 here; :2 4 + 2 + 2 = 8, 8/32; :3 REVEAL 1/4, C, chime.
- sol2 (new): :0 columns "5 heads / 4 heads / 3 heads"; :1 HHHHH; :2 the T steps through five spots; :3 HHTHH crossed, the other four checked;
  :4 HHHTT, THHHT, TTHHH; :5 1 + 4 + 3 = 8 ✓.
- traps (one card per choice): :0–:2 D, 4 + 4 + 4 = 12, HHHHH ticked three times; :3–:4 A, the five exact rows (HHHTT, HHHTH, THHHT, TTHHH, HTHHH),
  then HHHHT, THHHH, HHHHH join; :5 B, 4 + 2 = 6 with the third start greyed; :6 E, HHTHT as "3 heads, split up", 16/32.
- variant: :0 eight coins; :1 "FIVE in a row". try2:0 pause.
- variant-answer: :0 capsule of 5 at slots 1–4; :1 [HHHHH] ? ? ?, 8; :2 T [HHHHH] with two free flips, 4 each; :3 8 + 12 = 20;
  :4 2⁸ = 256, 20/256, ÷ 4; :5 REVEAL 5/64.
- recap:0 T [HHH]; :1 stopper coin; :2 sign-off.

## Traps
- A 5/32: runs of exactly three only (misses 3 rows).
- B 3/16: the start at flip three missed (4 + 2 = 6).
- D 3/8: 4 + 4 + 4 = 12, overlaps counted again.
- E 1/2: at least three heads anywhere, not in a row.

## Not on screen early
- "Where it starts" and the stopper tail before sol1-start; 8 as a count before sol1-add:2; 1/4 marked right before sol1-add:3.
- 20 before variant-answer:3; 5/64 before variant-answer:5.

## Thumb
Hook "Lucky Streak?", five coins: H, H, then three "?" coins, chip "AMC 8 Practice". No fraction.
