# Build brief: 2026-12-24-two-digit-double-tie

`amc_practice_amc8_mock_test_template:c2-126` (Level 4). Answer **10** = choice C (correct_index 2). Variant answer **7**.
TWIN of `2026-11-30-double-it-digit-sum` (three-digit version, answer 80; not the "nearest" video in the row list). Same method; its line wording is reused where true. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Let \(S(n)\) be the sum of the digits of \(n\). For how many two-digit numbers \(n\) is \(S(n) = S(2n)\)?"
Choices, in order: (A) \(1\) (B) \(9\) (C) \(10\) (D) \(11\) (E) \(18\)

## Global rules
- Badge "AMC 8-style · Level 4". Question card + the five choice chips on screen from the question scene. Numbers ≥ 48 px.
- Numbers appear when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- All drawings are new (no parent scene to copy). Line numbers are 1-based within a scene.
- Never before sol1-count L5: 10 as the count of numbers, or a tick on C (10 as a digit sum or a carry is fine). Before the pause: no purple digits, no "−9", no multiples of 9. Variant: no 7 before variant-answer L6.

## Objects (as in the parent)
Digit tiles: small 0–4 white with grey border, big 5–9 purple tint #7b61ff (from sol1 on). "×2" arrow between number strips, "digit sum" chip under a strip,
carry hop: a small 1 arcs one place left with a red "−9" chip.

## Scenes
- intro: strip "? ?" ×2 → "? ? ?", digit-sum chips "?" on both, "=?" between.
- question: L2 S(n) = sum of the digits. L3 S(n) = S(2n), "two-digit" marked. L4 choice chips.
- asked: L1 tiles 2 3, sum 5. L2 ×2 → 4 6, sum 10, grey "no tie".
- try1 / try2: pause card, 5 s countdown, question visible.
- sol1-digit: reuse parent `sol1-digit`: row 0–9; L1 small, 4 → 8; L2 big turn purple, 7 → 14; L3 the 1 hops, 10 → 1, "−9"; L4 8 + 1 = 9.
- sol1-rule: L1 rule S(2n) = 2 × S(n) − 9 × (big digits). L2 38: 2 × 11 − 9 = 13. L3 76: 7 + 6 = 13. L4 2S − 9b = S. L5 S = 9 × b (b = big digits).
- sol1-count: L1 b = 0 crossed; b = 1, b = 2 columns. L2 list 18, 27, 36, 45, 54, 63, 72, 81, 90, "9 numbers", big digit purple in each.
  L3 4 + 4 = 8 and 5 + 5 = 10 beside the list. L4 99 drops into b = 2; "9 + 1". L5 reveal 10, chip C green.
- sol2: L1 number vs digit sum, same remainder by 9 (keep it as text). L2 10 = 9 + 1, 100 = 99 + 1. L3 2n − n = n is a multiple of 9.
  L4 row 2 × 9 … 11 × 9. L5 table n / 2n: 18/36, 27/54, 36/72, 45/90, 54/108, 63/126, 72/144, 81/162, 90/180, sums 9 / 9. L6 99/198, 18 / 18. L7 text.
- traps: red cards in the order B, D, E, A.
- variant: S(2n) is 3 less than S(n). variant-answer: L1 2S − 9b = S − 3. L2 S = 9b − 3: 6, 15 (b = 0 gives −3, impossible). L3 15, 51, 60; 33 greyed (also 24, 42).
  L4 69, 78, 87, 96. L5 3 + 4. L6 reveal 7.
- recap: L1 carry hop with "−9". L2 SignOff "Keep doubling!".

## Traps
A 1: just too few. B 9: 99 left out. D 11: 9 counted too (one digit). E 18: the smallest n that works, not how many.

## Thumb
Hook "Same digit sum?". Tiles "? ?" ×2 → "? ? ?". No purple, no 9, no count.
