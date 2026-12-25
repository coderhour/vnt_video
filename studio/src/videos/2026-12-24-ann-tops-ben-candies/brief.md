# Build brief: 2026-12-24-ann-tops-ben-candies
Question `amc_practice_amc8_counting_template:c1-590`. Answer **20** (choice B, index 1). Variant (7 candies) answer **16**.
Parent: `2026-11-29-ann-gets-most` (only similar: there Ann beats three kids; here only Ann > Ben matters, Cy is free). Reuse its look and
components: KidRow, Pile, QCard, ChoiceRow, Table, Badge, EqBadge, TrapCard, Win.
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).

Prompt (verbatim on the card): "Ann, Ben and Cy share \(8\) identical candies. A kid may get none. In how many ways can they share the candies so
that Ann gets more than Ben?" Choices A–E: 10, 20, 25, 40, 45.

## Rules
- Three kid cards **Ann, Ben, Cy** (no Dee). Always full names, never initials (they clash with the choice letters). Crown on Ann (moves to Ben when he is ahead, off on a tie).
- Before the pause: a pile of 8 candies and three EMPTY cards. Never an example split.
- Ann's colour = primary green, Ben's = amber, Cy's = violet; the tie badge "=" is amber.

## Scenes
- **intro** (parent Intro, three cards, pile of 8): Ann's crown pulses with "?". Label "8 candies".
- **question**: card + choice row from L1. L2 highlight names, "8 identical candies". L3 "A kid may get none", "Ann gets more than Ben". L4 pulse choices.
- **asked**: L1 "Identical candies: only the AMOUNTS matter". L2 "Ann > Ben", tag "a tie doesn't count", "Cy: any amount".
- **try1**: PauseCard, countdown 5.
- **sol1-cy**: table "Cy gets | Ann + Ben share | ways". L1 empty table. L2 row Cy 0, share 8. L3 list 8–0, 7–1, 6–2, 5–3 one by one (Ann–Ben chips on the
  kid cards); cell 4. L4 4–4 with the "=" badge, struck; "Ben ahead" tag after it.
- **sol1-more**: L1 row Cy 1, share 7: 7–0, 6–1, 5–2, 4–3; cell 4. L2 row Cy 2, share 6: 6–0, 5–1, 4–2; cell 3. L3 row Cy 3, share 5: 5–0, 4–1, 3–2; cell 3.
- **sol1-rest**: L1 rows Cy 4 (4–0, 3–1) and Cy 5 (3–0, 2–1), cells 2, 2. L2 rows Cy 6 (2–0) and Cy 7 (1–0), cells 1, 1. L3 row Cy 8: 0–0 "tie", cell 0.
- **sol1-total** (parent SolTotal): L1 cells light up in turn → `4 + 4 + 3 + 3 + 2 + 2 + 1 + 1 + 0`. L2 `= 20`, choice B green, chime at line end.
- **sol2-all**: new. A triangle of dots, one dot per way: row = Cy's amount (0 at the top, 8 at the bottom), position in the row = Ann's amount. L1 empty frame
  "no rule". L2 the top row fills: 9 dots. L3 the next row: 8 dots; the remaining rows shrink by one down to 1. L4 `9 + 8 + 7 + … + 1 = 45`.
- **sol2-swap**: L1 the middle dots where Ann = Ben (rows Cy 8, 6, 4, 2, 0; Ann = Ben = 0, 1, 2, 3, 4) turn amber and pop out. L2 `5 ties`, `45 − 5 = 40`.
  L3 the rest split green (Ann ahead, right half) and grey (Ben ahead, left half); mirror one pair, e.g. Ann 5 Ben 2 ↔ Ann 2 Ben 5, Cy 1 both times.
  L4 `40 ÷ 2 = 20 ✓`. L5 "When to use it" pill. Centre every row, so the triangle is symmetric and the ties lie on its middle line.
- **traps** (parent TrapCard, headed by the value):
  L1 45 = no rule at all. L2 40 = ties out, not halved (Ben wins half). L3 25 = `20 + 5` ties kept in, struck, "tie ≠ more".
  L4 10 = the ten lists with no names: 8 0 0, 7 1 0, 6 2 0, 5 3 0, 4 4 0, 6 1 1, 5 2 1, 4 3 1, 4 2 2, 3 3 2 (small grid, 5 2 1 lit).
  L5 two kid rows: Ann 5 Ben 2 Cy 1, and Ann 5 Ben 1 Cy 2: two different ways.
- **variant**: three empty cards, pile of 7. No split. **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 triangle with rows 8, 7, 6, … 1, `= 36`. L2 middle dots 0, 1, 2, 3 amber, "4 ties". L3 `36 − 4 = 32`, halves tinted, `32 ÷ 2 = ?`.
  L4 `16`, chime. L5 row `4 + 3 + 3 + 2 + 2 + 1 + 1 + 0 = 16 ✓`.
- **recap**: L1 chips "count all → take out ties → half". L2 the mirrored pair. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy sharing!" />`.

## Never on screen before
20 (except in the choice row): before sol1-total L2. Any split, table or triangle: before Solution 1. 45, 5 ties, 40: before sol2. 36, 4 ties, 32: only on their
variant-answer lines; 16 not before its L4.

## Thumb
Ann and Ben cards big with a "?" between them, Cy smaller, a pile of 8 above. Hook: **"Who Gets More?"**. Never 20.
