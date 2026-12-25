# Build brief: 2026-12-24-swap-24-and-42
Question `amc_practice_amc8_number_theory_template:c1-737` (AMC 8, Level 4), NEAR (nearest by topic: `2026-11-18-reversed-product (N × reverse a palindrome)`). Answer **4 (choice D, index 3)**. Variant answer **3**.

Contract: `narration.json` + `verify.py`. Line numbers are 1-based per scene. Shown = said: each new number appears with its line.
try1 / try2: standard pause card, `<Countdown seconds={5}>`, question (try1: with choices) still visible. Never write "mod" on screen.
Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d. New scenes; the nearest video is only the same topic.

Prompt (verbatim): "For how many two-digit numbers \(N\) with no zero digits is \(24 \times N\) equal to \(42\) times the number formed by reversing the digits of \(N\)?"
Choices A–E: 1, 2, 3, 4, 5

## Figure
None; two digit tiles (tens = green, ones = violet) that swap places are the running visual.

## Scenes
- intro: card `24 × [□][□]` and card `42 × [□][□]` with tiles swapping, "same?" between. No N given.
- question: prompt card; choices on L4.
- asked: L1 tiles 3 1 → 1 3. L2 `24 \times 31 = 744`. L3 `42 \times 13 = 546`, ✗ on 31.
- sol1-place: L1 tiles x, y. L2 `N = 10x + y`, `reverse = 10y + x`. L3 `24N = 240x + 24y`. L4 `42 \times reverse = 420y + 42x`.
- sol1-solve: L1 `240x + 24y = 420y + 42x`, the 42x and 24y fade off both sides. L2 `198x = 396y`. L3 `396 = 2 \times 198`, then `x = 2y`. L4 tiles "x is double y".
  L5 21, 42, 63, 84 drop in one by one. L6 "y = 5 → x = 10" ✗. L7 "4 numbers", choice D ✓.
- sol2: L1–L2 `4N = 7 \times reverse`. L3 `N = 7k`. L4 `reverse = 4k`, `difference = 3k`. L5 `(10x + y) - (10y + x) = 9(x - y)`. L6 "3k multiple of 9 → k multiple of 3 → N multiple of 21".
  L7 21, 42, 63, 84, then 105 ✗. L8 pair rows 21|12, 42|24, 63|36, 84|48. L9 tip card.
- traps (list row 21 42 63 84): A only 42 lit. B 42 and 84 lit. C 42 crossed out. E 105 added, struck "3 digits".
- variant card: `26 \times N = 62 \times reverse`. variant-answer: L1 `260x + 26y = 620y + 62x`; L2 `198x = 594y`, `x = 3y`; L3 31, 62, 93, then "y = 4 → x = 12" ✗; L4 "3 numbers".
- recap: two tiles with "place value → one rule → list". SignOff text "Keep exploring!".

## Not before
x = 2y before sol1-solve L3; any N that works before sol1-solve L5; the count 4 before L7; variant x = 3y before its answer L2, the count 3 before L4.

## Thumb
Hook "Same Answer Backwards?". `24 × ▢▢` and `42 × ▢▢` with swap arrows. No digits in the tiles.
