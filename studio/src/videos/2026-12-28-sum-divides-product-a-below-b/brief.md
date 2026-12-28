# Build brief: 2026-12-28-sum-divides-product-a-below-b

Question `amc_practice_amc10_mock_test_template:c2-024` (AMC 10, level 5). Answer **C = 31** (index 2). Variant (b ≤ 40) answer **17**.
Parent: `2026-12-01-sum-into-product-pairs` (ordered pairs up to 50, equal pairs allowed, answer 71, variant 39).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many pairs of positive integers \(a<b\le60\) have the property that \(a+b\) divides \(ab\)?"
Choices: A \(11\), B \(24\), C \(31\), D \(62\), E \(92\).

## What differs from the parent
- `a < b ≤ 60`: NO equal-pair ladder, NO flipping, no "ordered". Remove the parent's purple (2,2)…(50,50) strip, its `×2` and `+25` steps, and every 50, 71, 73, 96, 117, 142, 23, 46, 39.
- The ladder board is in a new order (by y, then x), with 11 rows, and the script now shows why the list is complete.
- Reusable as is: sol1-gcd, sol1-key, sol2-setup. sol1-family L2 is shorter. sol2-split has new L0, L4, L5, L6. Traps, variant and its answer are new.

## Not on screen too early
- No rung counts, base-pair list or 11 rows before sol1-count; each row and its count appear when spoken.
- 24 not before sol1-count L11. 31 not before the end of L12 (show `24 + 7 = ?` first). Leave no running total on the board.
- Variant: 17 not before the end of variant-answer L3 (show `6 + 3 + 2 + 2 + 1 + 1 + 1 + 1 = ?` first).

## Scenes
- **intro** (from frame 0): `21 + 28 = 49`, then `21 × 28 = 588 = 49 × 12` with a check. No choices.
- **question**: L1 the question card, `a < b ≤ 60` highlighted. L2 "a + b divides ab" highlighted. L3 choice chips as read.
- **asked**: L0 chip (3, 6): `3 + 6 = 9`, `3 × 6 = 18`, `18 ÷ 9 = 2`, check. L1 `a < b`: (3, 6) kept, (6, 3) and (2, 2) greyed and crossed as "not a < b" (don't mark them as failing the divisibility).
- **try1**: pause card.
- **sol1-gcd**: L0 `g = gcd(a, b)`. L1 `a = g·x`, `b = g·y`, note "x, y share no factor" and `x < y`. L2 `21 = 7·3`, `28 = 7·4`.
- **sol1-key**: L0 `a + b = g(x + y)`, `ab = g²·xy`. L1 `g(x+y) | g²xy`, strike one g on each side, `(x+y) | g·xy`. L2 `d | (x+y)` and `d | x`, so `d | (x+y) − x = y`.
  L3 "x + y shares nothing with x; nothing with y". L4 xy fades, **`(x+y) | g`** (the strong beat).
- **sol1-family**: L0 `g = k(x+y)`. L1 box `a = k·x(x+y)`, `b = k·y(x+y)`. L2 `a = 1·3·7 = 21`, `b = 1·4·7 = 28`.
- **sol1-count**: the ladder board. Columns: y | x | base pair | rungs as chips | count. Eleven rows, so keep rows about 62 px high (y from 130 to 810), text 48 px, chips only for the last rung if space is short.
  Rows, in order, with the last rung that fits:

  | y | x | base | count | last rung |
  |---|---|------|-------|-----------|
  | 2 | 1 | (3, 6) | 10 | (30, 60) |
  | 3 | 1 | (4, 12) | 5 | (20, 60) |
  | 3 | 2 | (10, 15) | 4 | (40, 60) |
  | 4 | 1 | (5, 20) | 3 | (15, 60) |
  | 4 | 3 | (21, 28) | 2 | (42, 56) |
  | 5 | 1 | (6, 30) | 2 | (12, 60) |
  | 5 | 2 | (14, 35) | 1 | itself |
  | 5 | 3 | (24, 40) | 1 | itself |
  | 5 | 4 | (36, 45) | 1 | itself |
  | 6 | 1 | (7, 42) | 1 | itself |
  | 7 | 1 | (8, 56) | 1 | itself |

  L0 a sample ladder (21, 28), ×2 (42, 56), ×3 (63, 84), no limit shown yet. L1 the `b ≤ 60` tag and `b = k·y(x+y)`, empty board. L2 row 1. L3 rows 2-3 (a row and its count when named).
  L4 y = 4: x = 1, 3 kept, x = 2 crossed "shares 2". L5 rows 4-5. L6 y = 5: x = 1, 2, 3, 4; row 6. L7 rows 7-9. L8 rows 10-11.
  L9 a side note: `y = 6, x = 5: b = 6·11 = 66`, `y = 7, x = 2: b = 7·9 = 63`, both red "> 60". L10 `y ≥ 8: b ≥ 8·9 = 72`, red "> 60".
  L11 bracket over the first five counts, `10 + 5 + 4 + 3 + 2 = 24`. L12 bracket over the last six, `2 + 1 + 1 + 1 + 1 + 1 = 7`, then `24 + 7 = 31`, badge **31, choice C**.
- **sol2-setup**: L0 `ab/(a+b) = m`, `ab = ma + mb`. L1 `ab − ma − mb = 0`, then `ab − ma − mb + m² = m²`. L2 **`(a − m)(b − m) = m²`** (strong beat). L3 `ab = ma + mb > mb`, so `a > m`; likewise `b > m`.
- **sol2-split**: L0 `m² = small × big`, small with `a − m`, big with `b − m`. L1 `m = 6`, `m² = 36`. L2 rows 1 × 36, 2 × 18, 3 × 12, 4 × 9. L3 (7, 42), (8, 24). L4 (9, 18), (10, 15), four checks.
  L5 `a < b`, so `a + b > 2a`, so `m = ab/(a+b) < b/2 ≤ 30`. L6 tag "b ≤ 60", then table m → number of pairs: 2→1, 3→1, 4→2, 5→1, 6→4, 7→1, 8→2, 9→1, 10→3, 12→5, 14→1, 15→2, 16→1, 18→2, 20→2, 24→2 ("every other m: 0"), total 31. L7 chip "m given? use this".
- **traps**: one card per line, strike the wrong idea, not the sum. L0 A: "11 base pairs only". L1 B: `10 + 5 + 4 + 3 + 2 = 24`, six rows greyed. L2 D: `31 × 2 = 62`, (6, 3) crossed. L3 E: `62 + 30 = 92`, (2, 2), (4, 4), … (60, 60). L4 `a < b` highlighted, (6, 3) and (2, 2) crossed, 31 green.
- **variant**: the question card with `a < b ≤ 40`. **try2**: pause card.
- **variant-answer**: the board with a `b ≤ 40` tag. L0 (3, 6) ×6, (4, 12) ×3, (10, 15) ×2. L1 (5, 20) ×2, (21, 28) ×1 with (42, 56) crossed. L2 (6, 30), (14, 35), (24, 40), ×1 each;
  greyed "> 40": (36, 45), (7, 42), (8, 56). L3 `6 + 3 + 2 + 2 + 1 + 1 + 1 + 1 = 17` (the four ones are (21, 28), (6, 30), (14, 35), (24, 40)).
- **recap**: L0 `a = gx`, `b = gy`, "x, y share no factor". L1 `(x+y) | g`. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 11: base pairs only · B 24: stopped after five ladders · D 62: ordered pairs, 31 × 2 · E 92: ordered pairs plus 30 equal pairs.

## Thumb
Chip "AMC 10 Practice", hook **"Sum Fits Product?"** ("Product?" red; shares no word with the title). Figure: `21 + 28 = 49` over `21 × 28`, an arrow from 49 to the product. No ladder, no count, no choices.

## As built
- Board labels are compact (`y=2, x=1`), each row = base chip, dots, last rung, ×count; side notes (x = 2 crossed, y = 5 list, 66/63/72) sit right of the board (x >= 1050). Braces over rows 1-5 and 6-11 at L11/L12.
- sol2-split: a 16-cell m table (m 2..24) replaces the parent's strip; trap cards A/B/D/E plus a final `a < b` overlay; variant board has 8 rows (b <= 40).
- Reworded for TTS / the 95-char limit: sol1-count L3 ("For y three, ...") and L8 ("Next, y is six: seven, forty-two. Then y is seven: ...").
- Review: L1 of sol1-count now says to keep b up to sixty, L9 says "the next x with no shared factor" (x = 2, 3, 4 share a factor with 6; x = 2 alone would give b = 48). Pairs on the board are plain text, no chip borders. The trap cards clear before the final a < b card. The variant total sits on its own line.
