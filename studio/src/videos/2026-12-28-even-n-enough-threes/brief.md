# Build brief: 2026-12-28-even-n-enough-threes

Question `amc_practice_amc10_number_theory_template:c3-007` (AMC 10, level 5). Answer **E = 21** (index 4). Variant answer **10**
(n = 1, 2, 4, 8, 16, 32, 64, 128, 256, 512). App-only repeat.
Parent: `2026-11-30-threes-in-3n-factorial`. Reuse its F row, regroup scene, remainder ladder, pair table and coin tray.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths in KaTeX >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.
Colours: coins/threes #0cc281, remainders #7b61ff, traps #ef4343, correct #21c45d.

Prompt (verbatim): "For how many positive even integers \(n \le 500\) does \(3^{n/2 - 1}\) divide \(n!\)? (Here \(n! = 1 \cdot 2 \cdots n\).)"
Choices: A \(6\), B \(15\), C \(16\), D \(20\), E \(21\).

## What differs from the parent
- One factorial `n!`, not `(3n)!/(n!)^3`: the parent's scene sol1-top is gone. n is EVEN, up to 500, so there is a sixth coin / power, **243**, and a fifth term `⌊n/243⌋` in F.
- "At least" test: `F ≥ n/2 − 1` becomes `n − 2F ≤ 2`. New scene sol1-exactly: even n rules out a sum of 1, so the sum is exactly 2.
- All 15 pairs fit (nothing is struck out). In the parent 108 was too big; here 81 + 27 = 108 is a good n.
- Example is n = 20 (not 10 or 100), plus n = 18 as one that works. New choices, traps and variant.
- Leftovers to watch for: 13, 14, 12, 100, "choice D" as the answer, the fraction, the two-pan balance.

## Not on screen too early
- 21, or a mark on E: not before sol1-reveal (the choices row in `question` is neutral). sol1-list ends with tallies 6 and 15 apart, no sum.
- 20! has 8 threes: not before sol1-twenty L1. "n − 2F = number of coins": not before sol2 L4.
- Coins: not before sol2. "exactly 2": not before sol1-list L0 (before that, "at most 2").
- Variant: 512 not before variant-answer L1, 10 not before L4 (no count beside the coin tray).

## Scenes
- **intro**: frame 0, card `3^9` and card `20!` with "divides?" between them, "Guess first!" on top. No counts.
- **question**: full question card up by ~8 s. L1 `n! = 1·2·3···n`. L2 `n = 2, 4, 6, …, 500`, then `n/2 − 1`. L3 `3^{n/2-1}` divides `n!`? L4 choices as read.
- **asked**: L0 `3^k` divides `n!` ⇔ "n! has at least k threes". L1 goal pill "count even n ≤ 500 with enough 3s".
- **try1**: question card + countdown.
- **sol1-count**: L1 `⌊n/3⌋`. L2 `+ ⌊n/9⌋`, then `+ ⌊n/27⌋ + ⌊n/81⌋ + ⌊n/243⌋` on the words. L3 brace, "F = threes in n!".
- **sol1-test**: L0 `F ≥ n/2 − 1`. L1 `2F ≥ n − 2`. L2 `n − 2F ≤ 2`, boxed "our test".
- **sol1-twenty**: L0 `n = 20: 20/2 − 1 = 9`, "need 9". L1 `F = 6 + 2 = 8`, "have 8"; nine slots, eight filled, the last one red; red cross on `3^9`.
- **sol1-split** (the key motion beat, as the parent's): L0 `n − 2⌊n/3⌋ − 2⌊n/9⌋ − …`. L1 each `−2⌊n/3⌋` becomes `−3⌊n/3⌋ + ⌊n/3⌋`. L2 bracket `(n − 3⌊n/3⌋)` = "remainder of n ÷ 3". L3 bracket `(⌊n/3⌋ − 3⌊n/9⌋)`, then the rest. L4 `n − 2F = sum of the remainders`.
- **sol1-ladder**: L0 `20 ÷ 3 = 6 r 2`, `6 ÷ 3 = 2 r 0`. L1 `2 ÷ 3 = 0 r 2`, `2 + 0 + 2 = 4 > 2`, red cross (small side check `20 − 2·8 = 4`). L2 second ladder `18 ÷ 3 = 6 r 0`, `6 ÷ 3 = 2 r 0`, `2 ÷ 3 = 0 r 2`, `0 + 0 + 2 = 2`, green tick.
- **sol1-exactly**: three chips 0, 1, 2. L0 cross 0. L1 cross 1, with `even − even = even`. Chip 2 stays plain until the next line.
- **sol1-list**: L0 circle chip 2 ("exactly 2"), then two boxes "one remainder = 2" and "two remainders = 1". L1 place strip `243 | 81 | 27 | 9 | 3 | 1`. L2 `2·1 = 2, 2·3 = 6, 2·9 = 18, 2·27 = 54`. L3 `2·81 = 162, 2·243 = 486`, `2·729 = 1458` struck, tally 6.
  L4 example `3 + 1 = 4`. L5 powers 1, 3, 9, 27, 81, 243, `(6 × 5) ÷ 2 = 15`, triangle table of sums: 4, 10, 12, 28, 30, 36, 82, 84, 90, 108, 244, 246, 252, 270, 324. L6 highlight `243 + 81 = 324 ≤ 500`, "odd + odd = even", tally 15.
- **sol1-reveal**: `6 + 15 = 21`, E green.
- **sol2**: L0 coin tray 1, 3, 9, 27, 81, 243. L1 three 9s swap for one 27, then `20 = 9 + 9 + 1 + 1`, "4 coins". L2 one 9-coin: `⌊n/3⌋` +3, `⌊n/9⌋` +1. L3 `(9 − 1) ÷ 2 = 4`; table coin → threes: 1→0, 3→1, 9→4, 27→13, 81→40, 243→121.
  L4 `F = (n − coins) ÷ 2`, `n − 2F = coins` boxed. L5 one coin crossed ("odd"), two coins ticked. L6 "same: 6", "different: 15", `21`. L7 tip card "prime + factorial → coins of that prime".
- **traps**: one red card per line. A `2, 6, 18, 54, 162, 486` → 6. B the 15 pairs → 15. C `6 + (5 × 4) ÷ 2 = 6 + 10 = 16`, 243 greyed out in the pairs only. D `21 − 1 = 20`, `2 = 1 + 1` and `3^0 = 1 divides 2!`.
- **variant**: L0 `n = 1, 2, 3, …, 1000`. L1 `2^{n-1}` divides `n!`? **try2**: variant card + countdown.
- **variant-answer**: L0 `F ≥ n − 1`, `n − F ≤ 1`. L1 tray 1, 2, 4, 8, …, 512. L2 `8/2 + 8/4 + 8/8 = 4 + 2 + 1 = 7 = 8 − 1`. L3 `n − F = coins`, "exactly 1" (n is at least 1, so never 0 coins). L4 all ten coins 1, 2, 4, 8, 16, 32, 64, 128, 256, 512 light up, then `10`.
- **recap**: L0 key card `threes in n! = (n − coins) ÷ 2`, "fewest coins 1, 3, 9, …". L1 `<SignOff text="Keep that pencil moving!" />`.

## Figure coordinates (checked: nothing is drawn to scale, so no lengths can mislead)
- Six-coin tray: circles r = 80, centres y = 300, x = 360 + 240·i (i = 0..5, last 1560). All coins the same size.
- Nine slots (sol1-twenty): r = 45, y = 560, x = 480 + 120·i (i = 0..8, last 1440).
- Pair table: 5 columns × 5 rows, cells 190 × 85, top left (840, 330); row = smaller power 1..81, column = larger power 3..243, only the upper triangle filled. Ends at (1790, 755).
- Variant coins: r = 65, x = 285 + 150·i (i = 0..9, last 1635), y = 330.

## Thumb
Chip "AMC 10 Practice", hook **"20! vs 3⁹?"** (last part red; no word shared with the title "How Many n! Hide Enough 3s?"). Figure: cards `20!` and `3^9` with nine empty slots marked "?". No counts, no coins, no choices.

## As built (Composition.tsx)
- Reveals keyed to `words.json` (`wf` / `sq` throw on a missing phrase). `asked` and both pauses show the question line and choices (no figure in this bank question).
- sol1-list: case-1 products in two columns (x 60 / 345), place-value strip fades out when the pair table starts; table cells 190 x 75 at (800, 385) with row/column headers; "15" and "6" tally dots.
- sol1-twenty: nine dashed slots at y 380 (r 45), eight fill with 3s; sol2 coins d 130 at x = 360 + 240 i, y 110. Thumb: `20! vs 3^9?` cards plus nine "?" slots.
- After the review: `asked` is one line; the layout notes above moved (sol2 coins y 140, pair-table cells 190 x 73 at (800, 350)); see `review.md`.
