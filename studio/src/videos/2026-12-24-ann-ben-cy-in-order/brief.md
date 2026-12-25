# Build brief: 2026-12-24-ann-ben-cy-in-order
Question `amc_practice_amc8_counting_template:c1-604`. Answer **14** (choice C, index 2). Variant (11 coins) answer **16**.
Parent for the look only: `2026-11-29-ann-gets-most` (there Ann beats three kids; here Ann ≥ Ben ≥ Cy, ties allowed, no Dee).
Reuse KidRow, QCard, ChoiceRow, Table, TrapCard, Win; candies become coins. `narration.json` and `verify.py` are the contract. Lines are 1-based within a scene.

Prompt (verbatim on the card): "Ann, Ben and Cy share \(10\) identical coins. Ann gets at least as many as Ben, and Ben gets at least as many as Cy. A kid may get
none. In how many ways can the coins be shared?" Choices A–E: 8, 12, 14, 22, 66.

## Rules
- Three kid cards Ann, Ben, Cy, left to right; each share = a coin stack, so a legal way is a staircase going down or level. Badges "≥" between the cards.
- Before the pause: a heap of 10 coins and three EMPTY cards. No example split.

## Scenes
- **intro**: heap of 10, three empty cards. **question**: card + choices from L1 : L3 lights the two "at least as many" parts, then "A kid may get none"; L4 choices pulse.
- **asked**: L1 "≥ : more, or the same". L2 plain bars going down / level (tick), going up (struck); no coin numbers.
- **try1**: PauseCard, countdown 5.
- **sol1-top**: table "Ann | Ben + Cy | ways", stacks beside it. L2 10: 0 0 → 1, then 9: 1 0 → 1 (0 1 struck). L3 8: 2 0, 1 1 → 2. L4 7: 3 0, 2 1 → 2.
- **sol1-low**: L1 6: 4 0, 3 1, 2 2 → 3. L2 5: 5 0, 4 1, 3 2 → 3. L3 4: 4 2, 3 3 → 2 (6 0 and 5 1 struck). L4 Ann ≤ 3: 3 + 3 + 3 = 9 < 10, struck.
- **sol1-total**: L1 `1 + 1 + 2 + 2 + 3 + 3 + 2 = ?`. L2 `14`, choice C green, chime.
- **sol2-cy**: table "Cy | left | Ben | ways". L2 0, 10, 0–5, 6. L3 1, 9, 1–4, 4. L4 2, 8, 2–4, 3. L5 3, 7, 3, 1 (stacks 4 3 3). L6 4 + 4 + 4 = 12, struck.
- **sol2-total**: L1 `6 + 4 + 3 + 1 = ?`. L2 `14 ✓`. L3 pill "When to use it".
- **traps** (TrapCard by value): L1–2 8 = `4 + 3 + 1`, the row Cy 0 greyed, then `+ 6`. L3–4 12: list cut after Ann 5; 4 4 2 and 4 3 3 light up.
  L5 66 = no order rule. L6 22 = `66 ÷ 3`, struck. L7 the amounts 7, 2, 1 dealt to the kids in 6 orders.
- **variant**: heap of 11, three empty cards. **try2**: countdown 5.
- **variant-answer**: table as in sol2: 0: Ben 0–5, 6; 1: Ben 1–5, 5; 2: Ben 2–4, 3; 3: Ben 3–4, 2; L5 `6 + 5 + 3 + 2 = ?`. L6 `16`, chime.
- **recap**: L1 staircase of stacks. L2 the struck last row. L3 `<SignOff>` text "Happy counting!".

## Never on screen before
14 (except in the choice row): before sol1-total L2. Any split: before Solution 1. 16: before variant-answer L6.

## Thumb
Three empty cards Ann ≥ Ben ≥ Cy with a heap of coins above. Hook: **"Ties Allowed?"**. Never 14.
