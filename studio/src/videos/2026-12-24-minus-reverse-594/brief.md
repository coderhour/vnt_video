# Build brief: 2026-12-24-minus-reverse-594
Question `amc_practice_amc8_number_theory_template:c1-779` (AMC 8, Level 4), NEAR (nearest by topic: `2026-12-24-reverse-less-3087 (four digits, last digit not 0; here N may end in 0)`). Answer **40 (choice D, index 3)**. Variant answer **70**.

Contract: `narration.json` + `verify.py`. Line numbers are 1-based per scene. Shown = said: each new number appears with its line.
try1 / try2: standard pause card, `<Countdown seconds={5}>`, question (try1: with choices) still visible. Never write "mod" on screen.
Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d. New scenes; the nearest video is only the same topic.

Prompt (verbatim): "For how many three-digit numbers \(N\) does \(N\) minus its reverse equal \(594\)? (The reverse of \(250\) is \(52\).)"
Choices A–E: 4, 30, 36, 40, 50

## Figure
None; three digit tiles x (green), y (grey), z (violet) are the running visual.

## Scenes
- intro: tiles `□□□ − □□□ = 594`, second row mirrored. question: prompt card, L4 tiles 2 5 0 → 52, choices on L5.
- asked: L1 tiles 0 5 2, the 0 drops off. L2 pill "N may end in 0".
- sol1-place: L1 tiles x y z. L2 `N = 100x + 10y + z`. L3 `reverse = 100z + 10y + x`. L4 both 10y fade. L5 `99x - 99z`, new row `99(x - z)`. L6 `6 \times 99 = 600 - 6`, `600 - 6 = 594`, then `x - z = 6`.
- sol1-count: L1 pair cards 9▢3, 8▢2, 7▢1, 6▢0. L2 "5 → below 0" ✗, chip "4 pairs". L3 `600 - 6 = 594` ✓. L4 the middle tile spins 0–9, "10 choices". L5 `4 \times 10 = ?`. L6 "40 numbers", choice D ✓.
- sol2: column addition: top z y x (the reverse), then + 5 9 4, sum x y z. L2 ones column glows. L3 "x > z → carry". L4 `x + 4 = z + 10`, then `x = z + 6`. L5 tens: `y + 9 + 1 = y + 10`, write y, carry 1.
  L6 hundreds: `z + 5 + 1 = z + 6`, = x ✓. L7 4 pairs × 10.
- traps: A four pair cards, middle blank. B card 6▢0 crossed (600, 610, …). C middle 0 crossed out; 802 beside it ✓ (802 − 208 = 594). E difference 5: 9▢4, 8▢3, 7▢2, 6▢1, 5▢0 in red.
- variant card: N − reverse = 297. variant-answer: L1 `297 = 3 \times 99`, "x − z = 3"; L2 cards 3▢0, 4▢1, 5▢2 … 9▢6; L3 "7 pairs", "10 choices"; L4 "70 numbers".
- recap: y tile pops out; `99(x - z)`. SignOff text "Try the variant again!".

## Not before
x − z = 6 and 600 as a solution before sol1-place L6 / sol1-count L3; "middle digit is free" before sol1-place L4; 40 before sol1-count L6 (choices row excepted); 70 before variant-answer L4.

## Thumb
Hook "Backwards, Then Subtract". Tiles `□□□ − □□□ = 594` with a mirror line. No digits in the tiles.

## As built
- Digit tiles x (green) / y (grey) / z (violet) on a `Board` (top row, mirrored second row, result row). sol1-place has `hold: 2` (x − z = 6 stays on screen after the last word).
- sol1-place: eq rows `N`, `reverse` with the `10y` terms crossed out (KaTeX `\cancel`) at "cancels"; `99x − 99z`, `99(x − z)`; chain `6×99 = 600 − 6 = 594`, then `x − z = 6` boxed.
- sol1-count: pair cards 9▢3 … 6▢0, red "5 → last below 0", 6▢0 boxed with `600 → 6`, `600 − 6 = 594`; middle tile counts 0–9; `4 × 10 = 40`, D ✓ at line end.
- sol2: column addition grid (reverse + 5 9 4 = N), carry chips, column boxes; trap cards are text chips + equations (no pair cards except B's 6▢0).
- variant-answer: seven compact pair cards 3▢0 … 9▢6, `10 □ 7 ✗` chip, `7 × 10 =` then badge 70. Thumb hook "Flip, Then Subtract?".
- After review: trap cards B and C also show 3 × 10 = 30 and 4 × 9 = 36; the 600 − 6 = 594 rows stay through sol1-count L4.
