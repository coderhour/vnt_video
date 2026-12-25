# Build brief: 2026-12-24-ann-takes-threes
Question `amc_practice_amc8_counting_template:c1-597`. Answer **26** (choice C, index 2). Variant (7 candies, Ann's number even) answer **20**.
Nearest video: `2026-11-29-ann-gets-most` (NEAR: one case per amount for Ann, but another rule).
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).
Look and components: borrow from `2026-11-29-ann-gets-most/Composition.tsx` (KidRow, Pile, QCard, ChoiceRow, Table, EqBadge, TrapCard, Win).

Prompt (verbatim): "Ann, Ben and Cy share \(10\) identical candies. The number Ann gets is a multiple of \(3\), and \(0\) counts. Ben or Cy may get none. In
how many ways can the candies be shared?" Choices A-E: 18, 24, 26, 30, 66.

## Figure
Kid cards Ann (green), Ben (amber), Cy (violet), full names, never initials. For one case: the leftover candies in a row with one divider, Ben's part left, Cy's
right. A counting picture, nothing to scale.

## Scenes
- **intro**: pile of 10, three empty cards; Ann's card has a "rule" tag with "?". No split.
- **question**: card + choice row from L1. L2 names, "10 identical candies". L3 "multiple of 3, and 0 counts" on Ann's card, "may get none" on Ben and Cy.
  L4 pulse the choices.
- **asked**: L1 "Only the AMOUNTS matter". L2 rule tag on Ann, "any number" tags on Ben and Cy.
- **try1**: PauseCard, countdown 5.
- **sol1-ann**: L1 Ann's card forward. L2 number line 0 to 12, hops on 0, 3, 6, 9; 12 red "more than 10"; table rows Ann 0, 3, 6, 9.
- **sol1-cases**: table "Ann | left | Ben can have | ways". L1 row 0: 10 left, "0 to 10", the divider slides along the 10 candies. L2 the numbers 0 to 10 counted, 11.
  L3 row 3: 7 left, "0 to 7", 8. L4 row 6: 4 left, "0 to 4", 5. L5 row 9: 1 left, "0 or 1", 2. L6 "-3" arrows between 11, 8, 5, 2.
- **sol1-answer**: L1 `11 + 8 + 5 + 2 = ?`. L2 `26`, choice C green, chime at line end.
- **sol2-ben**: new table "Ben | Ann can take | choices". L1 empty. L2 Ben 0, 1: 0 3 6 9, 4. L3 Ben 2, 3, 4: 0 3 6, 3. L4 Ben 5, 6, 7: 0 3, 2.
  L5 Ben 8, 9, 10: 0, 1. L6 Cy's card "the rest".
- **sol2-total**: L1 `2 x 4 = 8`, `3 x 3 = 9`, `3 x 2 = 6`, `3 x 1 = 3` beside the rows. L2 `8 + 9 + 6 + 3 = 26`. L3 the two tables side by side, "4 cases" on Ann's.
- **traps**: L1 B 24 = row Ann 9 missing, `26 - 2`. L2 E 66 = no rule for Ann. L3 A 18 = Ben and Cy at least 1 each (9 + 6 + 3 + 0).
  L4 D 30 = `12 + 9 + 6 + 3`, one too many per case.
- **variant**: pile of 7, "even, and 0 counts" on Ann's card. **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 rows Ann 0, 2, 4, 6; 8 red "more than 7". L2 7 left, 8. L3 5 left, 6; 3 left, 4. L4 1 left, 2. L5 `8 + 6 + 4 + 2 = ?`. L6 `20`, chime.
- **recap**: L1 Ann's card and her list 0, 3, 6, 9. L2 divider sliding, a ring on "0". L3 SignOff "See you next time!".

## Never on screen before
26 (except the choice row): before sol1-answer L2. The list 0, 3, 6, 9 or any split: before Solution 1. 20, or Ann's list 0, 2, 4, 6: before variant-answer.

## Thumb
Ann's card with a "x3" tag and crossed arms, a pile of 10, Ben and Cy small. Hook: **"One Picky Kid"**. No table, never 26.
