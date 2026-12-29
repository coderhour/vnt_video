# Build brief: 2026-12-24-fruit-two-rules
Question `amc_practice_amc8_counting_template:c1-608`. Answer **60 (choice C, index 2)**. Variant (5 apples, 4 bananas) answer **90**.
Relation: NEAR (`2026-12-21-candy-fairness-rule` by wording; `2026-12-14-apples-oranges-split` also shares two fruits, but there the second fruit is
forced; here the two are independent). Scenes are new; that video's apple icon may be reused.

Prompt: "Three kids share 6 identical apples and 2 identical bananas. Each kid gets at least one apple, and a kid may get no bananas. In how many ways can the fruit be shared?"
Choices: A 30, B 45, C 60, D 84, E 168.

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers below are 1-based within a scene (`at()` is 0-indexed).
- `caption_digits` on; sequences with a counted "one" have a `captions` override, keep them. Numbers >= 48 px, KaTeX rows >= 56 px.
- Shown == said: a number appears when its line says it. Sums and products on a "..." line appear WITHOUT the result; the result lands on the next line with the chime at line end.
- Full prompt card + A-E choice row on screen from question L1; both stay (small) through `asked` and `try1`.
- try1 / try2: `<Countdown seconds={5}>`, question card still visible. Sign-off card: `<SignOff start={at(scene, last, 0.4)} />` (later than usual, so the × of the recap stays 2 s).
- No bank figure; nothing is a ruler, so there is no off-scale concern. Kids are labelled 1, 2, 3 (never letters: A-E are choices).

## Must not be on screen
- Before sol1-apples: any full share of the fruit, dividers, 10, 6 ways, a multiplication. 60 and the check on C: not before sol1-multiply L3.
- Variant 90: not before variant-answer L4.

## Key visual
Three plates labelled 1, 2, 3; six identical red apples in a bowl, two identical yellow bananas beside it. Share chips like `4 1 1`.
Dividers are violet #7b61ff vertical bars.

## Scenes
- intro: bowl and bananas over three empty plates; on "Bananas?" the bananas wiggle.
- question: card + choices; L2 highlight 6 and 2; L3 highlight "at least one apple" and "may get no bananas"; L4 highlight "how many ways"; L5 choices light.
- asked: L1 two apples swap places, tag "same"; tag as built: "only HOW MANY matters"; L2 plate 1 with 4 apples vs plate 2 with 4 apples, other plates "?", a red "not equal" between.
- sol1-apples: L1 bananas dim; L2 chip 4 1 1; L3 plate 1 with 5, one apple for two plates, red cross; L4 chip 3 2 1 (6 - 3 = 3 left);
  L5 chip 2 2 2, then 1 1 1 crossed out (only 3 apples); L6 the 4 steps through the
  three plates, badge 3; L7 badges 6 and 1, plus the six orders of 3 2 1 written out; L8 3 + 6 + 1 = 10.
- sol1-bananas: L1 both bananas step through the plates (21 frames each), 3; L2 the empty plate steps through, 3; L3 3 + 3 = 6.
- sol1-multiply (hold 1 s, so the green C stays 2.4 s): L1 two separate rule cards; L2 a 10 by 6 grid of dots, 10 x 6 (no result); L3 = 60, choice C green.
- sol2: L1 six apples in a row, two dividers slide in (example 3 | 2 | 1); L2 dividers step to different gaps; L3 gaps numbered 1-5, 5 x 4 / 2 = 10, note "5 gaps, then 4 left";
  L4 two bananas + two dividers in four slots (example: both dividers side by side is allowed); L5 4 x 3 / 2 = 6, note "4 spots, then 3 left"; L6 10 x 6 = 60; L7 chip "too much to list? dividers!".
- traps: L1-L2 E: eight slots, 8 x 7 / 2 = 28, 28 x 6 = 168; L3 D: 28 x 3 = 84; L4 A: 10 x 3 = 30 with a "both to one kid" picture struck in; L5 B: eight grey fruits, 45.
- variant: five apples, four bananas, text card, no choices.
- variant-answer: L1 four gaps, 4 x 3 / 2 = 6; L2 six slots, 6 x 5 / 2 = 15; L3 6 x 15; L4 = 90.
- recap: L1 two rule cards joined by a times sign. L2 sign-off "Enjoy your fruit!".

## Traps
A 30 = 10 x 3, both bananas to one kid forgotten. B 45 = eight pieces alike, no minimum. D 84 = 28 x 3, no apple rule and half the banana ways.
E 168 = 28 x 6, no apple rule.

## Thumb
Hook: "Share the Fruit!" Figure: six apples and two bananas over three empty plates. No numbers from the solution, no dividers.
