# Build brief: 2026-12-24-seven-oranges-two-without
Question `amc_practice_amc8_counting_template:c1-601`. Answer **36** (choice B, index 1). Variant (6 oranges, 5 kids, exactly 3 get none) answer **50**.
No real parent (`2026-12-14-candy-empty-pile` is related: at least one empty pile). Borrow kid cards, table, TrapCard, choice row from `2026-11-29-ann-gets-most`.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene.

Prompt (verbatim on the card): "Mom shares \(7\) identical oranges among her \(4\) kids. Exactly two kids get no oranges. In how many ways can she share them?"
Choices A–E: 6, 36, 42, 72, 120.

## Rules
- Kids Max, Nia, Owen, Pia (our names, first shown in `asked`): one colour each, full names, never initials. A kid with none = greyed card with an empty bowl.
- Before the pause: a pile of 7 oranges and four plain cards. No greyed card, no example split.

## Scenes
- **intro**: 7 oranges, four kid cards with "?" bowls. **question**: card + choices from L1; L2 lights "7 identical", "4 kids"; L3 "Exactly two kids get no oranges"; L4 choices pulse.
- **asked**: L1 names appear; tag "only the amounts matter". L2 "EXACTLY 2 with none" and "the other 2: at least 1 each".
- **try1**: PauseCard, countdown 5.
- **sol1-pick**: list of pairs who get none. L2 Max–Nia, Max–Owen, Max–Pia. L3 Nia–Owen, Nia–Pia, then Owen–Pia. L4 `3 + 2 + 1 = 6 pairs`.
- **sol1-split**: L1 Max and Nia grey out. L2 seven oranges in a row for Owen | Pia, the cut steps 1|6, 2|5, 3|4, 4|3, 5|2, 6|1; "6 ways".
  L3 0|7 and 7|0 struck, "a 3rd kid with none".
- **sol1-total**: L1 the six pairs, each with a small "6". L2 `6 × 6 = ?`. L3 `36`, choice B green, chime.
- **sol2-amounts**: L1 two empty piles. L2 6 + 1, 5 + 2, 4 + 3 as orange piles; "3 kinds".
- **sol2-give**: L1 the big pile hovers over the four cards, "4". L2 small pile over the three others, "3"; `4 × 3 = 12`. L3 `3 × 12 = ?`. L4 `36 ✓`.
  L5 "7 is odd: no equal piles". L6 pill "When to use it".
- **traps** (TrapCard by value): L1 6 = pairs only. L2 72 = `4 × 3 × 6`. L3 Max→Nia and Nia→Max merge into one pair. L4 42 = `6 × 7`.
  L5 Owen 7, Pia 0: three grey cards. L6 120 = no rule at all.
- **variant**: 6 oranges, five plain cards (1–5, no names). **try2**: countdown 5.
- **variant-answer**: L1 "3 with none → 2 with oranges". L2 `4 + 3 + 2 + 1 = 10 pairs` (dots 1–5 joined by lines). L3 cuts 1|5, 2|4, 3|3, 4|2, 5|1. L4 `10 × 5 = ?`. L5 `50`, chime.
- **recap**: L1 two chips "pick who gets none" → "the others share it all, at least 1 each". L2 "EXACTLY" lit. L3 `<SignOff>` text "See you at the next puzzle!".

## Never on screen before
36 (except in the choice row): before sol1-total L3. Pairs or splits: before Solution 1. 50: before variant-answer L5; "10 pairs": before its L2.

## Thumb
Four bowls, a pile of 7 oranges above, "?" on the bowls (none greyed). Hook: **"Who Goes Without?"**. Never 36.
