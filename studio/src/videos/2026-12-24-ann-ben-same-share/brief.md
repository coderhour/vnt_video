# Build brief: 2026-12-24-ann-ben-same-share
Question `amc_practice_amc8_counting_template:c1-613`. Answer **42** (choice D, index 3). Variant (12 candies) answer **49**.
Parent for the look only: `2026-11-29-ann-gets-most` (same four kids, different rule: there Ann beats everyone; here Ann = Ben).
Reuse KidRow, Pile, QCard, ChoiceRow, Table, Badge, EqBadge, TrapCard, Win. `narration.json` and `verify.py` are the contract. Lines are 1-based within a scene.

Prompt (verbatim on the card): "Ann, Ben, Cy and Dee share \(11\) identical candies. Ann and Ben get the same number, and a kid may get none. In how many ways can
the candies be shared?" Choices A–E: 6, 30, 36, 42, 364.

## Rules
- Kid cards Ann, Ben, Cy, Dee, full names. Ann and Ben share one colour (green) and a "=" link; Cy violet, Dee amber. No crown.
- Before the pause: a pile of 11 candies and four EMPTY cards. No example split.

## Scenes
- **intro**: four empty cards, pile of 11, "=" pulsing between Ann and Ben. **question**: card + choices from L1; L2 lights "11 identical"; L3 "the same number", "may get none"; L4 choices pulse.
- **asked**: L1 "0 = 0 counts" on the "=" badge. L2 "Cy, Dee: any amounts".
- **try1**: PauseCard, countdown 5.
- **sol1-cases**: table "Ann, Ben get | candies left | ways". L1 empty table. L2 uses 2, 4, 6, 8, 10. L3 row "6 each" = 12 struck; rows 0–5 stay.
- **sol1-rest**: L1 row 0, left 11, strip of Cy 0…11 (Dee the rest). L2 cell 12, rule "ways = left + 1". L3 rows 1 (9, 10) and 2 (7, 8). L4 rows 3 (5, 6) and 4 (3, 4).
  L5 row 5 (1, 2): 1–0 and 0–1.
- **sol1-total**: L1 `12 + 10 + 8 + 6 + 4 + 2 = ?`. L2 `42`, choice D green, chime.
- **sol2-odd**: L1 "Ann + Ben: even", "11: odd". L2 "Cy + Dee: odd" → one odd, one even. L3 one candy moves to a tray "Cy's extra", 10 left. L4 ten candies snap into 5 bundles of 2.
- **sol2-count**: L1 three bins "Ann + Ben", "Cy", "Dee"; a bundle opens into one candy each for Ann and Ben. L2 bin 0 → 6 ways. L3 rows 5, 4, 3, 2, 1.
  L4 `6 + 5 + 4 + 3 + 2 + 1 = 21`. L5 the tray moves to Dee, `2 × 21 = ?`. L6 `42 ✓`. L7 pill "When to use it".
- **traps** (TrapCard by value): L1 6 = the six rows. L2 30 = `42 − 12`, row 0 greyed. L3–4 36 = `11 + 9 + 7 + 5 + 3 + 1`, struck, each row +1.
  L5 364 = no matching rule, Ann ≠ Ben.
- **variant**: pile of 12, four empty cards. **try2**: countdown 5.
- **variant-answer**: L1 rows 0–6. L2 13, 11. L3 9, 7, 5, 3. L4 last row 1 (left 0). L5 L-shaped odd layers build a 7 × 7 square, `7 × 7 = ?`. L6 `49`, chime.
- **recap**: L1 "=" fixed, then Cy and Dee's strip. L2 row 0 glows. L3 `<SignOff>` text "See you at the next puzzle!".

## Never on screen before
42 (except in the choice row): before sol1-total L2. Splits, table: before Solution 1. 21, bundles: before sol2. 49: before variant-answer L6 (the filled 7 × 7 square carries no total before it).

## Thumb
Ann and Ben with "=" between them, Cy and Dee smaller, pile of candies above. Hook: **"Same for Both?"**. Never 42.
