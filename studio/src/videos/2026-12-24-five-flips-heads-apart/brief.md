# 2026-12-24-five-flips-heads-apart (amc_practice_amc8_mock_test_template:c2-347)
**Answer:** 13/32, choice C (index 2). **Variant** (7 flips, never HHH): 81/128. (Sibling five-flips video, row 556, uses 6 flips.)
**Parent:** 2026-11-18-coin-no-two-heads (7 flips, TWIN). Closest script: 2026-12-24-six-flips-heads-apart (6 flips); also a sibling: kai-six-flips.

**Prompt (verbatim):** A fair coin is flipped \(5\) times. What is the probability that heads never comes up two times in a row?
**Choices:** A \(\frac{1}{4}\), B \(\frac{3}{8}\), C \(\frac{13}{32}\), D \(\frac{1}{2}\), E \(\frac{19}{32}\)

Scene components come from the parent (`Composition.tsx`, `parts.tsx`, `coin.tsx`), which draws SEVEN flips and a carnival booth: use FIVE slots and a plain look. Lines are 0-based.

## Scenes
- intro:0 five coin slots, H then T landed, three "?". question: parent card, 5 slots, 32-list numbers not shown yet; choices at :1.
- asked:0 five slots, ×2 under each, chip 2^5 = 32 (parent: 128); :1 good example H T T H T (check), bad T H H T T (red ring). try1:0 pause card.
- sol1-small:0–2 unchanged (counts 2, 3, 5; strike HH; then HHH, HHT, THH).
- sol1-ends:0–4 unchanged (ends T: HTT, THT, TTT; ends H: HTH, TTH; 3 + 2 = 5).
- sol1-build:0 box "4 flips" 3 + 5 = 8, box "5 flips" 5 + 8 with NO sum; :1 13; :2 "?/32"; :3 REVEAL 13/32, C green, chime. The chain STOPS at 5 flips.
- sol2 (tally heads | lists):2 0 | 1 (TTTTT), 1 | 5 (4 tails, 5 gaps); :3 3 tails, 4 gaps, 4 × 3 ÷ 2 = 6; :4 2 tails, 3 gaps, HTHTH, 1;
  :5 1 tail, 2 gaps, 4 heads don't fit; rows 4 and 5 | 0 gray; :6 1 + 5 + 6 + 1 = 13; :7 when-to-use chip.
- traps: A (0–1), B (2–3), D (4–6), E (7), see below.
- variant:0–1 SEVEN slots, "never 3 heads in a row". try2:0 pause.
- variant-answer:0–1 endings T, TH, THH; :2 2, 4, 7; :3 13, 24; :4 7 + 13 + 24 = 44, then 13 + 24 + 44 with no sum; :5 81, 2^7 = 128; :6 REVEAL 81/128.
- recap:0 chain 2, 3, 5, 8, 13; :1 sign-off.

## Traps
- A 1/4 = 8/32: the four-flip count 8 over the five-flip total 32.
- B 3/8 = 12/32: one good list missed; show TTTTT slipping off the pile, then back.
- D 1/2 = 16/32: counts "at most 2 heads" (1 + 5 + 10). Show HHTTT wrongly in, HTHTH wrongly out.
- E 19/32: the opposite event, at least one HH (bank note).

## Not on screen early
13 before sol1-build:1; 13/32 only as a choice before :3; "ends in" idea before sol1-ends. Variant: 13, 24, 44 before variant-answer:3–4, 81 before :5, 81/128 before :6.

## Thumb
Hook "Heads, Then What?"; five coins H T ? ? ?. No 13, no 32, no HTHTH. Chip "AMC 8 Practice".
