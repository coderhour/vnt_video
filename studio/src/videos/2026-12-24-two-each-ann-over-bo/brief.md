# Build brief: 2026-12-24-two-each-ann-over-bo
Question `amc_practice_amc8_mixed_template:c1-486`. Answer **6** (choice B, index 1). Variant (11 candies) answer **9**.
Close relative: `2026-12-24-ann-tops-ben-candies` (NEAR: 8 candies and no minimum there; here everyone needs 2 first, and the kid is Bo). Same table and mirror visuals.
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).
Look and components: borrow from `2026-11-29-ann-gets-most/Composition.tsx` (KidRow, Pile, QCard, ChoiceRow, Table, EqBadge, TrapCard, Win).

Prompt (verbatim): "Ann, Bo and Cy share \(10\) identical candies. Each of them gets at least \(2\) candies, and Ann gets more than Bo. How many ways can
the candies be shared?" Choices A-E: 3, 6, 7, 12, 15.

## Figure
Kid cards Ann (green), Bo (amber), Cy (violet), full names, never initials. The first 2 candies on each card sit in a grey tray "first 2"; extras drop on top in
the kid's colour. A counting picture, nothing to scale.

## Scenes
- **intro**: pile of 10, three empty cards, Bo's card a step behind Ann's. No split.
- **question**: card + choice row from L1. L2 names and "10 identical candies". L3 "at least 2", "Ann gets more than Bo". L4 pulse the choices.
- **asked**: L1 "Only the AMOUNTS matter". L2 "Ann > Bo", "tie doesn't count", "Cy: 2 or more".
- **try1**: PauseCard, countdown 5.
- **sol1-hand**: L1 two candies fly to each tray, "4 left". L2 the 4 turn gold, "extras: 0 is OK". L3 "Ann 2 = Bo 2", then "extras: Ann > Bo".
- **sol1-cases**: table "Cy's extras | Ann-Bo extras | ways". L1 empty table. L2 row 0: 4-0, 3-1, then 2-2 struck with "="; 2. L3 row 1: 3-0, 2-1; 2.
  L4 row 2: 2-0, then 1-1 struck; 1. L5 row 3: 1-0; 1. L6 row 4: 0-0 "tie"; 0.
- **sol1-answer**: L1 `2 + 2 + 1 + 1 = ?`. L2 `6`, choice B green, chime at line end.
- **sol2-all**: triangle of dots, one per way: row = Cy's extras (0 at the top), place = Ann's extras, rows centred. L1 frame "no rule". L2 top row, 5 dots.
  L3 the rows 4, 3, 2, 1, `5 + 4 + 3 + 2 + 1 = 15`.
- **sol2-swap**: L1 the three middle dots (Ann = Bo = 0, 1, 2) turn amber and pop out. L2 `15 - 3 = 12`. L3 mirror one pair, Ann 3 Bo 1 <-> Ann 1 Bo 3, halves
  tinted, `12 / 2 = 6`. L4 "When to use it" pill.
- **traps**: L1 E 15 = no Ann-Bo rule. L2 D 12 = not halved. L3 C 7 = half of 15 rounded down, ties still in. L4 A 3 = the ties themselves.
- **variant**: pile of 11, three empty cards. **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 trays fill, `11 - 6 = 5`. L2 triangle rows 6 to 1, `= 21`. L3 middle dots 0, 1, 2, "3 ties"; 3 + 3 = 6 struck. L4 `21 - 3 = 18`,
  `18 / 2 = ?`. L5 `9`, chime. L6 `3 + 2 + 2 + 1 + 1 + 0 = 9`.
- **recap**: L1 trays then extras. L2 mirrored pair. L3 SignOff "Keep counting!".

## Never on screen before
6 as a count (except the choice row): before sol1-answer L2; "3 x 2 = 6 used" in sol1-hand is NOT drawn. "4 left" or any split: before Solution 1.
15, 3 ties, 12: before sol2. 9: before variant-answer L5.

## Thumb
Ann's and Bo's cards with a ">" in a red circle, a pile of 10, Cy small behind. Hook: **"Bo Must Lose!"**. No trays, no split, never 6.
