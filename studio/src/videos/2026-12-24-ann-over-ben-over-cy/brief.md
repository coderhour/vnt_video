# Build brief: 2026-12-24-ann-over-ben-over-cy
Question `amc_practice_amc8_counting_template:c1-609`. Answer **12** (choice B, index 1). Variant (10 candies) answer **8**.
Nearest video: `2026-12-21-candy-fairness-rule` (NEAR: another rule; only its table by one kid's share is close).
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).
Look and components: borrow from `2026-11-29-ann-gets-most/Composition.tsx` (KidRow, Pile, QCard, ChoiceRow, Table, EqBadge, TrapCard, Win).

Prompt (verbatim): "Ann, Ben and Cy share \(12\) identical candies. Ann gets more than Ben, and Ben gets more than Cy. Cy may get none. In how many ways can the
candies be shared?" Choices A-E: 7, 12, 14, 19, 72.
The answer equals the number of candies: before the reveal a 12 on screen is always labelled "12 candies". Never draw it as a count of ways.

## Figure
Kid cards Ann (green), Ben (amber), Cy (violet) on three podium steps, Ann highest. Full names, never initials. A counting picture, nothing to scale.

## Scenes
- **intro**: pile of 12, three cards on the podium, all empty; an "=" badge struck out. No split.
- **question**: card + choice row from L1. L2 names, "12 identical candies". L3 "Ann > Ben > Cy", "Cy may get none". L4 pulse the choices.
- **asked**: L1 "Only the AMOUNTS matter". L2 tags "biggest" on Ann, "smallest" on Cy, "all different".
- **try1**: PauseCard, countdown 5.
- **sol1-start**: L1 Cy's card pulses, empty table "Cy | Ben | Ann | ways". L2 cards Cy "4+", Ben "5+", Ann "6+". L3 `4 + 5 + 6 = 15` "at least", red "too many"; table rows 0, 1, 2, 3 appear.
- **sol1-cases**: L1 row 0: Ben-Ann 1-11, 2-10, 3-9, 4-8, 5-7, then 6-6 struck; 5. L2 row 1: 2-9, 3-8, 4-7, 5-6; 4. L3 same row: 5-6 ringed, then 6-5 struck.
  L4 row 2: 3-7, 4-6, then 5-5 struck; 2. L5 row 3: 4-5; 1.
- **sol1-answer**: L1 `5 + 4 + 2 + 1 = ?`. L2 `12 ways`, choice B green, chime at line end. L3 "12 ways" beside "12 candies", tag "coincidence".
- **sol2-all**: triangle of dots, row = Cy's amount. L1 frame "no rule". L2 first row, 13 dots. L3 rows shrink to 1, `13 + 12 + 11 + ... + 1 = 91`.
- **sol2-ties**: L1 the line Ann = Ben lights, 7 dots. L2 the lines Ben = Cy and Ann = Cy, `3 x 7 = 21`. L3 the shared centre dot 4 4 4 with "x3", `21 - 2 = 19`.
- **sol2-orders**: L1 `91 - 19 = 72`. L2 the amounts 7, 4, 1 dealt in 6 orders; only Ann 7 Ben 4 Cy 1 stays green. L3 `72 / 6 = 12`. L4 "When to use it" pill.
- **traps**: L1 E 72 = any order. L2 A 7 = Cy at least 1; the 5 ways of row 0 are missing. L3 D 19 = ties allowed, 8 2 2. L4 C 14 = Ann may tie Ben.
  L5 rows 6 6 0 and 5 5 2, each with "=".
- **variant**: pile of 10, empty podium cards. **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 `3 + 4 + 5 = 12`, "too many for 10"; rows 0, 1, 2. L2 Ben-Ann 1-9, 2-8, 3-7, 4-6, 5-5 struck; 4. L3 2-7, 3-6, 4-5, then 5-4 struck; 3.
  L4 3-5, then 4-4 struck; 1. L5 `4 + 3 + 1 = ?`. L6 `8`, chime.
- **recap**: L1 podium, Cy first. L2 the finished table, struck ties at the row ends. L3 SignOff "Share nicely!".

## Never on screen before
12 as a number of ways: before sol1-answer L2. "Start with Cy", any split or table: before Solution 1. 91, 19, 72 (except choices): before sol2.
8 as the variant's count: before variant-answer L6.

## Thumb
Podium with Ann, Ben and Cy, empty hands, a pile of candies beside it. Hook: **"No Ties Allowed"**. No split, and no "12 ways".
