# Build brief: 2026-12-28-divisors-sum-to-72

Question `amc_practice_amc10_number_theory_template:c1-136` (AMC 10, level 5). Answer **C = 5** (index 2; n = 30, 46, 51, 55, 71).
Variant: divisor sum 60, answer **3** (24, 38, 59).
Parent: `2026-12-01-divisors-sum-to-168` (reuse its block tiles, divisor strip, results board, shape rows, trap cards).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 5", both pauses `<Countdown seconds={5}>` with the question visible, chime at the END of each reveal line.
The bank has no figure.

Prompt (verbatim): "For how many positive integers \(n\) is the sum of the positive divisors of \(n\) equal to \(72\)?"
Choices: A \(3\), B \(4\), C \(5\), D \(6\), E \(7\).

## What differs from the parent
- Target 72, not 168; answer C 5, not A 6. This question has no σ: write "divisor sum" in words, no σ(n) anywhere.
- Example number is 12 = 4 × 3 (parent: 60). Never use 30 as the example, it is a solution.
- **No longer block divides 72.** So there is only ONE tile per prime, no purple 3/7 pair, and every n is a product of different primes.
  The parent's rule "3 and 7 share the prime 2" becomes "a block can't be used twice" (3 × 3 × 8).
- Every trap story is new. Variant is 60 (parent: 42), where a longer block (15) DOES work.

## Visual system
- Block tile: rounded card, value big, `1 + 11` under it, prime tag `p = 11`. Prime 2 = purple `#7b61ff`, other primes green `#0cc281`,
  failed divisor = grey tile with a red cross.
- Divisor strip of 72, 12 chips: `1 2 3 4 6 8 9 12 18 24 36 72`.
- Results board (right): slots appear one at a time as numbers are found (71, 46, 51, 55, 30). No empty slots: they would give the count away.

## Not on screen too early
- 30, 46, 51, 55, 71 as solutions: not before their line in sol1-build (the tile `1 + 71` in sol1-blocks L3 is fine, without "n = 71").
- The count 5 or a tick on C: not before sol1-build L9.
- Variant: 59, 38, 24 only on their lines; the 3 not before variant-answer L4.

## Scenes
- **intro** (chapter "The question", <= 8 s): L0 frame 0 shows a big 28 with chips `1 2 4 7 14 28`, which add up to 56. L1 the 56 slides off and a big empty "n = ?"
  points at **72**. No solution shown.
- **question**: full question card by ~8 s. L0 name line. L1 highlight "sum of the positive divisors" and "72". L2 choices sweep in as read.
- **asked**: L0 chips `1, 2, 3, 6`, `1 + 2 + 3 + 6 = 12`. L1 `6 -> 12`, goal `n -> 72`, "find ALL n". L2 number line 1 to 72, chips 1 and n marked as
  divisors, `n < 72`; a counter 1, 2, 3 … that stops with "slow!" (mark no solution).
- **try1**: pause, question and choices visible.
- **sol1-formula** (chapter "Solution 1: building blocks"): L0 `12 = 4 \times 3 = 2^2 \times 3`. L1 `(1 + 2 + 4)(1 + 3)`, two colours. L2 grid, rows 1, 2, 4, columns 1, 3,
  cells `1 3 / 2 6 / 4 12`: each divisor once. L3 `7 \times 4 = 28`, small silent check `1 + 2 + 3 + 4 + 6 + 12 = 28`. L4 templates `1 + p`, `1 + p + p^2`, …
- **sol1-blocks**: L0 `block × block × … = 72` and the strip. L1 chips 3, 4, 6, 8 flip to `1+2`, `1+3`, `1+5`, `1+7`. L2 12, 18, 24 -> `1+11`, `1+17`, `1+23`.
  L3 72 -> `1+71`. L4 9 and 36 grey, `1+8`, `1+35`, "not prime". L5 2 grey `1+1`, "1 is not prime"; chip 1 greys silently (multiplying by 1 changes nothing).
  L6 side list: `1+2+4 = 7`, `1+3+9 = 13`, `1+2+4+8 = 15`, `1+5+25 = 31`, then small `31 (1+2+4+8+16), 40, 57, 63`. L7 all of them crossed; chip "each prime in n: once".
  End state: 8 tiles 3, 4, 6, 8, 12, 18, 24, 72.
- **sol1-build** (board on the right): L0 one tile, one prime tag; a second copy of a tile bounces off (use tile 6, not 3). L1 `72 -> n = 71`.
  L2 `3 \times 24 -> n = 2 \times 23 = 46`. L3 `4 \times 18 -> n = 3 \times 17 = 51`. L4 `6 \times 12 -> n = 5 \times 11 = 55`.
  L5 `8 \times 9` struck, grey tile 9 (small silent row `2 \times 36` struck too). L6 `3 \times 4 \times 6 -> n = 2 \times 3 \times 5 = 30`.
  L7 `3 \times 3 \times 8` struck, both 3 tiles flash purple `p = 2`. L8 `3 \times 4 \times 6 \times 8 = 576 > 72`. L9 board of five, badge "C  5", chime.
- **sol2** (chapter "Solution 2: sort by shape"): rows `p`, `p \times q`, `p \times q \times r`, `p^2 …`. L1 `p + 1 = 72 -> p = 71`. L2 `(p + 1)(q + 1) = 72`.
  L3 pairs (1, 72) and (2, 36) greyed out first, then a table of the other four with "−1" under each number: (3, 24) -> 2, 23; (4, 18) -> 3, 17; (6, 12) -> 5, 11; (8, 9) -> 7, 8 crossed. Small note
  "each factor is 3 or more" (the smallest prime is 2), which is why (1, 72) and (2, 36) are skipped.
  L4 `2 × 23 = 46`, `3 × 17 = 51`, `5 × 11 = 55`. L5 `(3, 4, 6) -> 2, 3, 5 -> 30`; small `(3, 3, 8)` crossed "same prime twice".
  L6 the `p^2 …` row crossed, with 7, 13, 15, 31, 40, 57, 63 "none divides 72". L7 the same five on the board; small silent row "4 primes: 576 or more".
- **traps** (chapter "Common traps"), one card per choice, C 5 with a green tick at the side:
  L0-L1 A 3: 46, 51, 55 lit, 71 and 30 grey, `5 − 2 = 3`. L2-L3 B 4: 71 missing, `1 + 71 = 72`, `5 − 1 = 4`.
  L4-L5 D 6: `8 × 9 = 72`, `9 = 1 + 8`, 8 crossed, `5 + 1 = 6`.
  L6 E 7: D's extra plus `3 × 3 × 8 = 72`, `n = 2 × 2 × 7`, `5 + 2 = 7`. L7 `28: 1 + 2 + 4 + 7 + 14 + 28 = 56` (the intro's picture again).
- **variant** (chapter "Your turn: sixty"): question card, target 60. **try2**: pause, card visible.
- **variant-answer** (chapter "Sixty: the answer"): strip `1 2 3 4 5 6 10 12 15 20 30 60`. L0 tiles 3, 4, 6, 12, 15, 20, 30, 60; 1, 2, 5, 10 grey
  (`5 = 1 + 4`, `10 = 1 + 9`, `2 = 1 + 1`: not prime). L1 tile 15 purple `1 + 2 + 4 + 8`, tag `p = 2`. L2 `60 -> 59`; `3 × 20 -> 2 × 19 = 38`.
  L3 `4 × 15 -> 3 × 2^3 = 3 × 8 = 24`; then small silent struck rows `2 × 30`, `5 × 12`, `6 × 10`, `3 × 4 × 5`. L4 badge "3 numbers: 24, 38, 59", chime.
- **recap** (chapter "Recap"): L0 rule card "target -> blocks 1 + p + p² + … that divide it". L1 "multiply blocks to the target, each prime once".
  L2 `<SignOff text="Happy solving!" />`.

## Thumb
Chip "AMC 10 Practice", hook **"Find Them All"** ("All" red). Figure: a huge 72 with three tiles below, `1 + p`, `1 + q`, `?`, joined by × signs.
No list of n, no count, no choice row. Shares no word with the title "Divisors Add Up to 72: How Many n?".

## As built
Choices and question card show from the first frames of `question` (and a compact copy in `asked`, `try1`, `try2`). Chips are 184 px wide with `1+p` labels at 50 px;
the 60-strip is two rows of six, and tile 15 shows `15 = 1 + 2 + 4 + 8` and a `p = 2` tag as a row (the label does not fit the tile). Sol 2's left list has 4 shapes (p, pq, pqr, p^2...).
After review: `try1` keeps the 6 -> 12 example; trap D's 8 is red, not crossed; the C tick is on its chip; variant tiles (15 too) flip on their own words in L0.
