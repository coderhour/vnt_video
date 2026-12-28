# Build brief: 2026-12-28-square-plus-one-neighbors-gcd

Question `amc_practice_amc10_mock_test_template:c1-024` (AMC 10, level 4). Answer **C = 20** (index 2). Variant (n² + 4, n up to 200) answer **12**.
Parent: `2026-12-22-square-plus-three-gcd` (n² + 3, up to 1000, shared factor 13, answer 77). Copy its scenes, tiles, stacked rows and strips.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many positive integers \(n \le 100\) is \(\gcd\left(n^2 + 1, (n + 1)^2 + 1\right)\) greater than \(1\)?"
Choices: A \(10\), B \(19\), C \(20\), D \(21\), E \(40\).

## What differs from the parent
- Constant 1 (not 3), limit 100 (not 1000), shared factor 5 (not 13), list 2, 7, 12, … (not 6, 19, 32, …), k = 0…19.
- The question card's choices are read in ONE line (question L3); the parent used two.
- Intro has one line and one pair, 50 and 65.
- Traps are in the order B, D, A, E, then the lucky 100 / 5. E is a new story (only the first number was checked), so the parent's E card does not carry over.
- The variant is new: n² + 4, factor 17. The parent's variant (n² + 1 up to 300) is nearly this question, so none of its card may be left.

## Not on screen too early
- 20 as a count or a tick on C: not before sol1-count L2. The choice chip 20 on the question card is fine, unmarked. A k counter stops at 19 before "20 values".
- 5 as the shared factor is the hook and may show from the intro. "d | 5" as a proven fact: not before sol1-knock L4.
- In sol2 the number 5 appears at sol2-four L2 (L0 may say it as the goal). The count 20 again at sol2-count L3.
- Variant: 17 not before variant-answer L2, 8 as the first n not before L1's "d | n − 8", 12 not before the end of L4.

## Figure coordinates (1920x1080)
- Number tiles, full stage (intro, asked, traps E): two 520x240 tiles, centres (610, 400) and (1310, 400); factor rows under them at y 600; arc between the two 5s.
- Solution 1: tiles A = n² + 1 and B = (n + 1)² + 1 stay left, 460x130, centres (330, 230) and (330, 390); the "d divides…" list below at x 330, y 540 / 640 / 740.
  Equation rows on the right, x 660 to 1860, y 230 / 360 / 490 / 620 / 750.
- Number strip (sol1-which, variant-answer): one row of equal cells, 1 to 22, cell 76 wide, x from 124 to 1796, y 640. Lit cells 2, 7, 12, 17, 22 at centres
  x = 124 + 76(n − 0.5): 238, 618, 998, 1378, 1758. Five cells apart each time, so the hops are equal. End with "…".
  The variant needs 8, 25, 42: use spaced chips "8, 25, 42, …" with "+17" arrows, not the cell strip.
- Two-list compare (traps L7): rows at y 380 (5, 10, 15, …, 100) and y 560 (2, 7, 12, …, 97).

## Scenes
- **intro**: figure from frame 0. L0 tiles `7² + 1 = 50`, `8² + 1 = 65`, then `50 = 10 × 5`, `65 = 13 × 5`, both 5s green and joined by an arc.
- **question**: full question card by ~8 s. L0 name line. L1 marks "positive integers n ≤ 100". L2 marks the gcd and "> 1". L3 chips light up as read.
- **asked**: L0 highlight "gcd > 1", note "share a factor". L1 n = 1: tiles `1² + 1 = 2`, `2² + 1 = 5`, `gcd(2, 5) = 1`, red cross "n = 1 fails".
- **try1**: pause card.
- **sol1-rule**: L0 "d" badge. L1 rule card `d | a and d | b ⇒ d | a − b and any multiple`. L2 `3 | 15, 3 | 9 → 3 | 6 (15 − 9), 3 | 30 (2 × 15)`.
- **sol1-gap**: L0 `(n + 1)² + 1 = n² + 2n + 2`. L1 `(n² + 2n + 2) − (n² + 1) = 2n + 1`, n² struck. L2 list gains `d | 2n + 1`, "the gap".
- **sol1-knock**: L0 `2(n² + 1) = 2n² + 2`. L1 `n(2n + 1) = 2n² + n`. L2 `(2n² + 2) − (2n² + n) = 2 − n`, both 2n² struck; list gains `d | n − 2`.
  L3 `(2n + 1) − 2(n − 2)`. L4 `= 2n + 1 − 2n + 4 = 5`, 2n struck, big `d | 5` (the aha).
- **sol1-which**: L0 "5 is prime ⇒ d = 5". L1 strip with 2, 7, 12, 17, 22 lit, "+5" hops from dot to dot. L2 tiles n = 2: `5 = 5 × 1`, `10 = 5 × 2`, tick.
  L3 `n = 2 + 5k`. L4 `n² + 1 = 4 + 20k + 25k² + 1 = 5 + 5(4k + 5k²)` and `2n + 1 = 5 + 10k`. L5 both tiles stamped "multiple of 5".
- **sol1-count**: L0 table `k = 0 → 2, k = 1 → 7, k = 2 → 12`. L1 `97 = 2 + 5 × 19`, faint `next: 102 > 100`. L2 `k = 0, 1, …, 19 → 20 values`. L3 chip C glows, chime, Confetti.
- **sol2-four**: L0 goal "reach 5", then `4(n² + 1) = 4n² + 4`. L1 `(2n + 1)(2n − 1) = 4n² − 1`, 2n + 1 purple. L2 `4n² + 4 = (2n + 1)(2n − 1) + 5`, 5 boxed.
  L3 `d | gap ⇒ d | product ⇒ d | 5`. L4 backwards: `5 | 2n + 1 ⇒ 5 | 4(n² + 1) ⇒ 5 | n² + 1` (small note "4 has no factor 5"), and adding the gap `⇒ 5 | (n + 1)² + 1`, both tiles ticked.
- **sol2-count**: L0 `5 | 2n + 1`, "2n + 1 is odd". L1 chips 5, 10, 15, 20, 25 with 10 and 20 greyed. L2 `2n + 1 ≤ 201`, `195 = 5 × 39`.
  L3 `1, 3, 5, …, 39 → 20 odd numbers`. L4 note "gap = 2n + 1 → multiply by 4".
- **traps**: L0 card B. L1-L2 card D. L3-L4 card A. L5-L6 card E. L7 the two lists. Sums below.
- **variant**: card "1 ≤ n ≤ 200: gcd(n² + 4, (n + 1)² + 4) > 1?". **try2**: pause, card visible.
- **variant-answer**: L0 `gap = 2n + 1`. L1 `2(n² + 4) − n(2n + 1) = 8 − n → d | n − 8`. L2 `(2n + 1) − 2(n − 8) = 17`, "17 is prime ⇒ d = 17".
  L3 n = 8: `68 = 17 × 4`, `85 = 17 × 5`; chips 8, 25, 42. L4 `195 = 8 + 17 × 11`, `k = 0, …, 11 → 12`.
- **recap**: L0 "Subtract and combine until a plain number is left." L1 "The shared factor divides it. Then count."
  L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Trap cards
- B 19: `k = 1, …, 19 → 19`, forgot k = 0 (n = 2).
- D 21: `(100 − 2) ÷ 5 = 19.6 → 20`, then `+ 1 = 21`. Fix: `97 = 2 + 5 × 19 → 19 + 1 = 20`.
- A 10: odd multiples of 5 up to 100: `5, 15, …, 95 → 10`. The limit for 2n + 1 is 201, not 100.
- E 40: only n² + 1 was checked for a multiple of 5: `2, 3, 7, 8, … → 40`. n = 3 gives 10 and 17, gcd 1.
- Lucky match (no choice letter): `100 ÷ 5 = 20` counts 5, 10, 15, …, 100, and none of those n works.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook **"Common Ground?"** ("Ground?" red). Figure: two big tiles `n² + 1` and `(n + 1)² + 1` joined by an arc with a "?" badge, smaller `50 · 65` below. No 5 on its own, no 20, no choice row.
Title: "How Often Do n²+1 and (n+1)²+1 Share a Factor? | AMC 10 GCD".

## As built
- Reveals keyed to `words.json` (`wf` throws on a missing phrase). Number strip is dots 1-22 with only the lit numbers labelled (x 700 + 52 per step, right of the left column), not the 76 px cells.
- Question card and choices are on screen from the scene start; chips get an amber highlight as each is read. Pause 1 card is 1390 px wide, countdown at x 1665.
- Traps: B, D, A, E, then a "Lucky match?" card with the wrong list 5, 10, 15, ..., 100 and the right list 2, 7, 12, ..., 97.
- Variant check shows 8² + 4 = 68 and 9² + 4 = 85, chips 8, 25, 42 with +17 hops.
