# 2026-12-24-four-coins-second-chance (amc_practice_amc8_mock_test_template:c2-365)
**Answer:** 81/256, choice C (index 2). **Variant** (2 coins, up to two more tries each): 49/64.
**Parent:** 2026-12-01-tails-get-do-over (same game, exactly 2 heads; TWIN). The parent names Nora: this question has no name, so no "Nora" anywhere.

**Prompt (verbatim):** Four fair coins are flipped. Every coin that lands tails is then flipped one more time. What is the probability that all four coins end up heads?
**Choices:** A \(\frac{1}{16}\), B \(\frac{1}{4}\), C \(\frac{81}{256}\), D \(\frac{27}{64}\), E \(\frac{3}{4}\)

Coins as in the parent: H gold, T silver, purple re-flip loop. Badge "AMC 8-style · Level 4" (the parent says Level 5). Lines are 0-based.

## Scenes
- intro:0 four coins land H, T, H, T; loops over the two T; "all 4 heads?". Don't show the re-flips landing.
- question:0 coins shrink, card + choice row; :1 mark "flipped one more time"; :2 mark "all four coins end up heads".
- asked:0 parent rule tiles "H stays H", "T → one more flip"; goal pill "Goal: 4 H" (parent: exactly 2 H). try1:0 pause card.
- sol1-one-coin:0–3 parent scene unchanged (tree 1/2, 1/2, 1/2; 1/2 + 1/4 = 3/4; 1/2 × 1/2 = 1/4). Badge "H: 3/4".
- sol1-all (parent row of four coins, all H, 3/4 under each):0 row; :1 coins 1, 2: 3/4 × 3/4 = 9/16; :2 coin 3: 9/16 × 3/4 = 27/64;
  :3 coin 4: × 3/4; :4 (27 × 3)/(64 × 4), not multiplied out; :5 REVEAL 81/256, C green, chime.
- sol2:0–3 parent scene unchanged (two slots, first H ignores the second; HH, HT, TH, TT; TT silver; 4 × 4 × 4 × 4 = 256);
  :4 "3" under every coin (parent: 3, 3, 1, 1); :5 3 × 3 × 3 × 3 = 81, 81/256, check; :6 parent when-to-use card.
- traps: A (0–1), B (2–3), D (4), E (5), habit (6): four coins, four × 3/4.
- variant:0 TWO coins, up to two loops on a T; :1 "stops at heads", question. try2:0 pause.
- variant-answer:0 path T → T → T; :1 1/2 × 1/2 × 1/2 = 1/8; :2 7/8 heads; :3 7/8 × 7/8; :4 REVEAL 49/64.
- recap:0 one coin 3/4; :1 × once per coin; :2 sign-off.

## Traps
- A 1/16: no second flip, (1/2)^4. Bank note.
- B 1/4: the chance that one coin ends on tails (TT).
- D 27/64: three coins only. Bank note.
- E 3/4: one coin only. Bank note.

## Not on screen early
No 1/2, 3/4, 1/4 before sol1-one-coin except as choices; 81 before sol1-all:5; 7/8 before variant-answer:2; 49/64 before :4.

## Thumb
Hook "Lucky Four?"; four coins H T T H with loops over the two T (parent: "Second Chance?", H T H T). No fractions. Chip "AMC 8 Practice".
