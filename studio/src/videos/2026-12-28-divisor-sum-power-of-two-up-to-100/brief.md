# Builder brief: 2026-12-28-divisor-sum-power-of-two-up-to-100

Question `amc_practice_amc10_number_theory_template:c4-134` (AMC 10, level 4). Badge "AMC 10-style · Level 4".
Prompt (verbatim): For how many positive integers \(n\le100\) is the sum of the positive divisors of \(n\) a power of \(2\) greater than \(1\)?
Choices A 2, B 3, C 4, **D 5** (correct_index 3), E 6. Answer **5 (D)**: n = 3, 7, 21, 31, 93 with sums 4, 8, 32, 32, 128.
Variant (divisor sum exactly 1024): **2** numbers, 3 × 7 × 31 = 651 and 7 × 127 = 889.
Core trick: the divisor sum is one bracket per prime, multiplied, so each bracket must be a power of 2: only 3, 7, 31, each used once.
`verify.py` asserts every number. 58 lines (max 58: don't split any), `caption_digits` + `captions` map.
App only (`"mp4": "pending"`): scenes + Thumb, no video.mp4. Replace the `CHAPTERS` line in meta.json with the chapter lines from tts.py.
Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="See you at the next one!" />`. The bank has no figure.

## Parent: `2026-12-25-divisor-sums-hit-doubles` (copy its Composition.tsx, parts.tsx, scenes1/2.tsx, then change)
- **No σ anywhere.** This question never defines it. Write "divisor sum of 21" or "sum(21)" in words; the parent's `σ(n)` labels all go.
- n starts at **1**, not 2. n = 1 is ruled out by "greater than 1" (new line, `sol1-two` L4), never by "2 ≤ n".
- Choices are 2, 3, 4, 5, 6 (parent 3, 4, 5, 6, 8): the answer letter is **D**, not C. Parent's E = 8 story (1, 15, 63) is gone.
- The 6 → 12 example moved from `question` to `asked`. `question` has 5 lines, `asked` 2.
- `traps` has 4 new cards. `variant`, `try2` and `var-sol` are all new (parent: 100 to 400, answer 3).
- Same: `intro`, `sol1-grid`, `sol1-rule`, `sol1-repeat`, `sol1-primes`, `sol2-cap`, `sol2-targets`, `recap` (minus σ), `sol1-count` except the letter.

## Not on screen too early
- The count 5, or a list of all five hits: not before `sol1-count` L4 (choices rows and 5 as a prime factor are fine). No tick on D before then.
- Never mark a number as a hit before its line. 21 → 32 in `sol1-grid` is the example of the shortcut: no tick there.
- 93, 217, 651: not before `sol1-count`. n = 1 ruled out: not before `sol1-two` L4 (don't hint at it in `asked` or `try1`).
- 1024: not before `variant`. The brackets 4, 8, 32, 128 not before `var-sol` L2; 2 + 3 + 5 and 3 + 7 not before L4; the variant's 2 not before the end of L5.

## Global rules
- "Bracket" means the maths bracket `(1 + 3)`. Never label the tournament picture "bracket".
- The bracket of a prime power is the full sum: `9 → 1 + 3 + 9 = 13`, never `1 + 9`.
- Colours: 3 = green `#0cc281`, 7 = purple `#7b61ff`, 31 = amber `#f59e0b`; fails `#ef4343`, passes `#21c45d`. 127 = blue `#2f80ed` (variant only).
- Maths >= 48 px, main rows >= 60 px, stage above y = 860, rows end before x = 1880. Line numbers below are 1-based; `at()` is 0-indexed.

## Reused pieces
- **Draw16**: knockout draw, 16 round spots at x = 300, y = 120 + 44·i (i = 0..15, last y = 780, radius 16), elbow lines into 8, 4, 2, 1 at x = 520, 740, 960, 1180.
  Filled = green, empty = dashed grey. Only in `intro` and `asked`.
- **Prime tile**: 150×150, prime at 72 px, its bracket sum under it (`1 + 3 = 4`).
- **Hits shelf**: row at y = 760 (x from 260, step 300); chips append as found. Don't draw empty places (that gives away the count).

## Scenes
**intro** (chapter; figure from frame 0): Draw16 empty. L1 the first 4, 8, 16 spots fill on their words; chip `4, 8, 16` at right (x 1300..1840). L2 spots empty again; at right `divisors → perfect fit?`.

**question**: full card from L1 (y 110..420, 54 px), the verbatim prompt. L1 Mark on "n ≤ 100", then "sum of the positive divisors". L2 Mark on "a power of 2 greater than 1". L3-L4 choices row at y = 700, each on its word. L5 name line: no change.

**asked**: L1 chain `1 → 2 → 4 → 8 → 16 → …` with ×2 arrows, on the words. L2 `6: 1 + 2 + 3 + 6 = 12`, terms on the words; small Draw16 at right with 12 filled and 4 dashed; red cross, 6 struck.

**try1**: question card + choices + `<Countdown seconds={5}>`.

**sol1-grid** (chapter): L1 big `n = 21`. L2 `21 = 3 × 7`, then chips 1, 3, 7, 21. L3 chips fly into a 2 × 2 grid (cells 180×130): column heads 1, 3; row heads 1, 7; cells `1 3 / 7 21`; row 1 lights with `1 + 3`, row 2 with `7 × (1 + 3)`.
L4 `(1 + 3) × (1 + 7)`, then `= 4 × 8 = 32`. L5 `divisor sum = bracket × bracket × …`, example `12 = 2^2 × 3 → (1 + 2 + 4) × (1 + 3)` (a repeated prime has a longer bracket).

**sol1-rule** (aha): L1 `32 = 2 × 2 × 2 × 2 × 2`. L2 the 2s split into `(2 × 2) × (2 × 2 × 2) = 4 × 8`; on "One bad bracket" `4 × 6 = 24`, `6 = 2 × 3`, the 3 turns red. Don't name n = 15.

**sol1-two**: L1 `2: 1 + 2 = 3`. L2 `4: 1 + 2 + 4 = 7`, `8: 1 + 2 + 4 + 8 = 15`; the 1 grey, the rest tagged "even". L3 a 1..100 grid (10 × 10; the parent's was 2..100 in 11 × 9) loses its even cells; tag "n is odd".
L4 cell 1 lights: `1: sum = 1`, tag "not greater than 1", then the cell goes.

**sol1-repeat**: L1 `9: 1 + 3 + 9 = 13`, cross. L2 `25: 1 + 5 + 25 = 31`, `49: 1 + 7 + 49 = 57`, `81: 1 + 3 + 9 + 27 + 81 = 121`, crosses; tag "3 or 5 odd numbers → odd". L3 `27: 1 + 3 + 9 + 27 = 40 = 8 × 5`, 5 in red; tag "each prime once"; note "all the odd repeats up to 100".

**sol1-primes**: L1 `prime p → bracket 1 + p`. L2 `1 + p = 4, 8, 16, 32, 64`. L3 candidates 3, 7, 15, 31, 63 on their words, then grey `128 − 1 = 127 > 100`. L4 15 and 63 struck (`3 × 5`, `7 × 9`); 3, 7, 31 become Prime tiles.

**sol1-count**: tiles at y = 170..320. L1 chips 3, 7, 31 drop onto the shelf. L2 `3 × 7 = 21`, sum `4 × 8 = 32`; `3 × 31 = 93`, sum `4 × 32 = 128`; both join the shelf. L3 `7 × 31 = 217 > 100`, `3 × 7 × 31 = 651 > 100`, crosses.
L4 `3 + 2 = 5`, Answer badge **"5 (D)"**, chime at the END of the line.

**sol2-cap** (chapter): L1 arrow `n → divisor sum` flips. L2 tags "odd", "no repeated prime"; `3 × 5 × 7 = 105 > 100`, cross. L3 `n = p` or `p × q`; sum `(1 + p)` or `(1 + p)(1 + q)`. L4 `p = 3: 4 = 4/3 × 3`; `p = 7: 8 < 28/3`; then `1 + p ≤ 4/3 p` (`\dfrac`). L5 `4/3 × 4/3 = 16/9 < 2`, then `sum < 2n ≤ 200`.

**sol2-targets**: one row per target 4, 8, 16, 32, 64, 128 (row height 105, from y = 130), columns `sum | one bracket | two brackets | n`.
L1 targets appear, note "smallest bracket: 1 + 3 = 4". L2 rows 4 → 3, 8 → 7, ticks. L3 `15 = 3 × 5` cross, `4 × 4` cross ("3 twice"). L4 `31` tick, `4 × 8 → 3 × 7 = 21` tick. L5 `63` cross, `4 × 16` cross (15), `8 × 8` cross ("7 twice").
L6 `127 > 100` cross, `8 × 16` cross (15). L7 `4 × 32 → 3 × 31 = 93` tick (motion beat). L8 the last column pulses, `1 + 1 + 0 + 2 + 0 + 1 = 5`.

**traps** (chapter), one card per line: L1 A: chips 21, 93 → 2; ghosts 3, 7, 31. L2 B: 3, 7, 31 → 3; ghosts `3 × 7`, `3 × 31`. L3 C: 3, 7, 21, 31 → 4; dashed slot 93. L4 E: `5 + 1 = 6`; red chip `n = 1, sum 1`, and "greater than 1" marked in red.

**variant** (chapter): card "How many positive integers have divisors that add up to exactly 1024?" **try2**: same card + Countdown 5, nothing else.

**var-sol**: L1 rows `27 → 40`, `125 → 156`, `343 → 400`, `243 → 364`, crossed; grey notes "squares, fourth, sixth powers: odd sums" and "11 × 11 × 11 → 1464, already over 1024".
L2 `bracket − 1`: tiles 3, 7, 31, 127 under `4, 8, 32, 128`; struck in grey `15 = 3 × 5`, `63 = 7 × 9`, `255 = 5 × 51`, `511 = 7 × 73`, `1023 = 3 × 341`.
L3 `1024 = 2^10`; under the brackets `2^2, 2^3, 2^5, 2^7`, exponents lit on their words. L4 `2 + 3 + 5 = 10`, `3 + 7 = 10`, tag "each at most once".
L5 `4 × 8 × 32 → 3 × 7 × 31` (small grey `= 651`), `8 × 128 → 7 × 127` (`= 889`), then `2 numbers`, chime at the end of the line.

**recap** (chapter): L1 `32 = 4 × 8`, both pieces glowing, then "test one prime at a time" with tiles 3, 7, 31. L2 SignOff.

## Traps in one line each
A 2: only the products 21 and 93 · B 3: only the primes · C 4: 93 missed · E 6: n = 1 counted, but its sum 1 is not greater than 1.
The bank's notes give B and E; A and C are "what you'd get if" stories.

## Thumb
Title: "Can Divisors Add Up to a Power of 2? | AMC 10 Number Theory" (59).
`ThumbFrame`, chip "AMC 10 Practice", hook **"Does 27 Fit?"** at 96 px, "27" in red (no word shared with the title; parent's was "Will 15 Work?").
Figure: big tile `27`, then divisor chips 1, 3, 9, 27 joined by plus signs, ending in a purple "?" tile. 27 is a decoy that fails, so nothing is given away.
No 40, no choices, no 3 / 7 / 31 list.

## Changed in review (scenes win over the plan above)
Question choices are on screen from the scene's start; `sol2-targets` columns are `sum | bracket − 1 | two different brackets | n`; `sol1-primes` tiles appear on "leaves"; the `sol1-repeat` note reads "every way an odd prime can repeat, up to 100".
