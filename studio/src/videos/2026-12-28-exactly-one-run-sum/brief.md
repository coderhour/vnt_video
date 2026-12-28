# Build brief: 2026-12-28-exactly-one-run-sum (parent `2026-12-24-exactly-two-run-sums`, TWIN, an AMC 8 video)

Question `amc_practice_amc10_mixed_template:c1-300` (level 4). Answer **29** (choice D, index 3). Variant (51 to 70, exactly one run) answer **9**.
Prompt (verbatim): "For how many integers \(n\) with \(1 \le n \le 50\) is there exactly one way to write \(n\) as the sum of two or more consecutive positive integers?"
Choices: A 23, B 25, C 28, D 29, E 30. Badge "AMC 10-style · Level 4".
`narration.json` and `verify.py` are the contract. Lines are 1-based (L1 = first line of a scene). "run" = two or more consecutive positive integers.
1920x1080, stage above y ~ 860, maths >= 48 px, both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

## What differs from the parent
- "Exactly ONE way", so exactly 2 odd divisors and the odd part is an odd PRIME (parent: two ways, 3 odd divisors, prime squared).
  Delete every parent 9 / 25 / 49 card, "prime squared", "exactly 2 runs" and "6 numbers". All "AMC 8" chips become "AMC 10".
- New: intro (12), sol1-shape, sol1-count, end of sol2-middle, all traps, variant, recap L2. Same: try1, sol1-list, sol1-stair, sol1-parity, sol1-pairs, sol2-middle L1-L5, try2.
- 15 is still the worked example. It has 3 runs, so it is NOT one of the 29.

## Not on screen too early
- 29 as a count, or a tick on D: not before sol1-count L8 (L7 ends with `= ?`). 29 as a listed prime is fine from L4. No running total anywhere:
  the partial sum 23 is choice A.
- "3 runs" for 15: sol1-list L3. The rule "runs = odd divisors - 1": sol1-pairs L4. "odd part = odd prime": sol1-shape L3.
- Variant: no odd-part hint, list or 9 as a count before variant-answer; 9 only at L5 (L4 shows `4 + 5 = ?`).

## Scenes
- **intro**: `3 + 4 + 5 = 12` in number tiles, below it `12 = ? + ? + …`. No count, no "only one way" answer.
- **question**: card and chips A 23 · B 25 · C 28 · D 29 · E 30 up by frame 240. L2 highlights "exactly one way" and "1 to 50", L3 "two or more", L4 chips as read.
- **asked**: L1 `15 = 7 + 8`, tag "run"; L2 "15" alone with a cross, "needs 2 or more numbers"; goal pill "exactly 1 run".
- **try1**: as parent.
- **sol1-list**: as parent. L2 rows `7 + 8`, `4 + 5 + 6`, `1 + 2 + 3 + 4 + 5`; L3 badge "3 runs", cross on 15 ("we want 1").
- **sol1-stair**: as parent (green rows 4, 5, 6; violet flipped copy; 3 x 10 rectangle; `2 × 15 = 3 × 10`).
- **sol1-parity**: as parent. L1 `row length = 2 × first + (rows − 1)`, `10 = 2 × 4 + 2`; L2 `rows + row length = 2 × (first + rows) − 1`, `3 + 10 = 2 × (4 + 3) − 1 = 13`; L3 "odd" / "even";
  L4 `row length = rows + (2 × first − 1)`, "short side = rows".
- **sol1-pairs**: as parent. L1 `1 × 30`, `2 × 15`, `3 × 10`, `5 × 6`, odd side green, even side violet; L2 arrows to `7 + 8` (2 × 15), `4 + 5 + 6` (3 × 10),
  `1 + … + 5` (5 × 6), `1 × 30` greyed "15 alone"; L3 "odd divisors of 15: 1, 3, 5, 15"; L4 rule card "runs = odd divisors − 1", `4 − 1 = 3`.
- **sol1-shape**: L1 "1 run → 2 odd divisors"; L2 `12 → 6 → 3`, each arrow `÷ 2`, tag 3 "odd part"; L3 "3: divisors 1, 3", card "odd part = odd prime".
- **sol1-count**: rows with ×2 arrows, count at the right end of each row, prime in green.
  L1 `3 6 12 24 48` | 5. L2 `5 10 20 40` | 4. L3 `7 14 28` | 3 and `11 22 44` | 3. L4 `13 26`, `17 34`, `19 38`, `23 46` as four small pairs | 8.
  L5 `29 × 2 = 58` struck, "over 50" (the 29 stays lit: it counts once itself). L6 `29 31 37 41 43 47` | 6 (all six appear here, 29 first).
  L7 `5 + 4 + 3 + 3 + 8 + 6 = ?`. L8 `= 29`, green, chime. L9 chip D tick.
- **sol2-middle**: L1-L5 as parent (three 5s spread to 4, 5, 6; fifteen 1s spread to −6 … 8; −6 … 6 cancel; `7 + 8` stretched left into −6 … 8).
  L6 card "runs ↔ odd divisors > 1", then "1 run: odd part is prime". L7 row "odd primes to 50: 14" with 3 5 7 11 13 17 19 23 29 31 37 41 43 47.
  L8 rows "× 2: 8" (6 10 14 22 26 34 38 46), "× 4: 4" (12 20 28 44), "× 8: 2" (24 40), "× 16: 1" (48). L9 `14 + 8 + 4 + 2 + 1 = 29`.
- **traps** (red cards, chip lit): L1 A 23: rows 3 to 23 kept, 29 31 37 41 43 47 greyed. L2 B 25: odd numbers 1, 3, 5, … 49.
  L3 `15`: "3 runs", crossed out; `6 = 1 + 2 + 3`: "1 run", missing from the odd list. L4 C 28: 47 greyed, `29 − 1 = 28`.
  L5 E 30: 1 added, `29 + 1 = 30`, "1: odd divisors 1 → 0 runs".
- **variant** / **try2**: card "For how many integers from 51 to 70 is there exactly one way to write the number as the sum of two or more consecutive positive integers?".
- **variant-answer**: L1 "1 run → odd part is prime"; 53, 59, 61, 67. L2 `52 → 13`, `56 → 7`. L3 `58 → 29`, `62 → 31`, `68 → 17`.
  L4 `64 → 1`, "0 runs"; greyed `54 → 27`, `60 → 15`, `66 → 33`, `70 → 35`, "not prime"; `4 + 5 = ?`. L5 "9 numbers", chime.
- **recap**: L1 rule card. L2 "1 run: odd prime × 2 × 2 …", then `<SignOff text="Keep exploring!" />` on the last sentence.

## Traps in one line each
A 23: stops at the prime 23 (bank) · B 25: counts the odd numbers (ours, "what you'd get if") · C 28: 47 left out (bank) · E 30: counts n = 1 (bank).

## Figure
No measured figure. Staircase blocks are exact unit squares: rows of 4, 5, 6 and a flipped copy 6, 5, 4 make 3 rows of 10. They appear only after the pause.

## Thumb
Chip "AMC 10 Practice". Hook **"Any Other Way?"** ("Way?" red). Figure: tiles `3 + 4 + 5 = 12`, big, and a faded second row `? + ? = 12`.
No staircase, no divisor, no 29 and no count. The title says "Just One Consecutive Sum: How Many?", so the hook shares no word with it.

## As built
- sol1-count: rows fade out at L7 (the sum line); L8 "= 29 numbers" below the sum; chips appear at L9. sol2-middle L7-L8 rows start at y 340; L9 sum and "= 29" on two lines. Thumb: tiles as text, no staircase.
