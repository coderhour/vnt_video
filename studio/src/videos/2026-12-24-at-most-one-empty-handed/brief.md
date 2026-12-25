# Build brief: 2026-12-24-at-most-one-empty-handed
Question `amc_practice_amc8_counting_template:c1-598`. Answer **33** (choice D, index 3). Variant (6 candies) answer **25**.
Nearest video: `2026-12-14-candy-empty-pile` (NEAR: there AT LEAST one kid gets none, 10 candies; here AT MOST one, 7 candies). Its triangle of dots can be reused.
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).
Look and components: borrow from `2026-11-29-ann-gets-most/Composition.tsx` (KidRow, Pile, QCard, ChoiceRow, Table, EqBadge, TrapCard, Win).

Prompt (verbatim): "Three kids share \(7\) identical candies. At most one kid gets no candies. In how many ways can the candies be shared?"
Choices A-E: 15, 18, 30, 33, 36. (The names Mia, Leo, Sam are the script's own; the question card keeps "Three kids".)

## Figure
Three kid cards Mia (green), Leo (violet), Sam (amber). Triangle of dots, one dot per way: row = Mia's amount (0 at the bottom, 7 at the top), place in the row =
Leo's amount. Rows have 8, 7, 6, 5, 4, 3, 2, 1 dots. Corners = one kid has all 7. A counting picture, nothing to scale.

## Scenes
- **intro**: pile of 7 above three nameless empty cards, one card with a "?". No split.
- **question**: card + choice row from L1. L2 "Three kids", "7 identical candies". L3 underline "At most one kid gets no candies". L4 pulse the choices.
- **asked**: L1 "Only the AMOUNTS matter". L2 names appear on the cards. L3 two tick boxes: "0 kids with none", "1 kid with none".
- **try1**: PauseCard, countdown 5.
- **sol1-all**: L1 plan pill "all ways - bad ways". L2 bottom row, 8 dots. L3 next row, 7 dots. L4 the other rows shrink to 1. L5 `8 + 7 + 6 + ... + 1 = 36`.
- **sol1-bad**: L1 "2 or more kids with none". L2 card row 0 0 0 struck out. L3 example row 7 0 0. L4 the three corner dots turn red one by one: 7 0 0, 0 7 0, 0 0 7.
- **sol1-answer**: L1 `36 - 3 = ?`. L2 `33`, choice D green, chime at line end.
- **sol2-some**: L1 two case boxes. L2 one candy drops on each card, "4 left". L3 small triangle 5, 4, 3, 2, 1, `= 15`.
- **sol2-one**: L1 one card greys out, "3 ways to pick". L2 the other two cards run 1-6, 2-5, 3-4, 4-3, 5-2, 6-1, "6 ways". L3 `3 x 6 = 18`, `15 + 18 = 33`.
  L4 "When to use it" pill.
- **traps**: L1 E 36 = every way. L2 C 30 = `36 - 6`. L3 one row 7 0 0 with both zeros ringed, "one way, not two". L4 A 15 = only case 1.
  L5 B 18 = only case 2; both boxes ticked.
- **variant**: 6 candies, three empty cards. **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 triangle with rows 7 to 1, `= 28`. L2 its three corners red. L3 `28 - 3 = ?`. L4 `25`, chime. L5 `4 + 3 + 2 + 1 = 10`.
  L6 `3 x 5 = 15`, `10 + 15 = 25`.
- **recap**: L1 triangle with three red corners popping off. L2 "at most one = 0 or 1". L3 SignOff "See you next time!".

## Never on screen before
33 (except the choice row): before sol1-answer L2. Any split, triangle or "all - bad": before Solution 1. 25: before variant-answer L4.

## Thumb
Three cards, a pile of 7, one card dark with a "?". Hook: **"Who Gets Nothing?"**. No split, never 33.
