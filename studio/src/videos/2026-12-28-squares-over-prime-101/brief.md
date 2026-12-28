# Build brief: 2026-12-28-squares-over-prime-101

Question `amc_practice_amc10_mock_test_template:c2-046` (level 5). Answer **C = 3300** (index 2). Variant (round down k²/29, k = 1..28, add) answer **252**.
Parent (TWIN, same sum): `2026-12-15-squares-over-101`. Its scene layouts, dot-row coordinates and remainder strip can be reused; its choices, hook, traps and variant cannot.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px (KaTeX rows >= 56, `\dfrac`),
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "What is the value of \(\left\lfloor\dfrac{1^2}{101}\right\rfloor+\left\lfloor\dfrac{2^2}{101}\right\rfloor+\cdots+\left\lfloor\dfrac{100^2}{101}\right\rfloor\)? (\(101\) is prime.)"
Choices: A \(3250\), B \(3299\), C \(3300\), D \(3301\), E \(3350\).

## What differs from the parent
- Choices are 3250 / 3299 / 3300 / 3301 / 3350 (parent: 3200 / 3250 / 3283 / 3300 / 3350). The answer is **C**, not D; 3250 is **A**, not B. 3200 and 3283 are gone.
- The prompt says "(101 is prime.)" and doesn't define the floor bracket: new question L3, and it is used in sol1-partners L5 (no remainder is zero).
- Hook: three choices one apart. No Uma, no stopwatch, no race.
- sol1-partners has two new lines: L5 (no zero remainder) and L8 (partners point back). Later line indices shift by one, then two.
- New traps for 3299 and 3301. New variant over 29, where the helper is 12, not the square root of 28 (parent used 17). New sign-off.

## Not on screen too early
- Before sol1-split: no remainders, no 10² = 100, no 338350, no 101 × 3350. 3350 appears only as choice E until sol1-squares L1.
- 25 pairs / 2525 not before sol1-partners L9; 5050 not before L10. 3300 (other than the choice chip) or a tick on C not before sol1-answer L2 (L1 ends in `= ?`).
- Never mark one of 3299 / 3300 / 3301 as right or wrong before sol1-answer L2; the intro highlights all three alike.
- 12, 144 not before variant-answer L0; "14 pairs" not before L2; 266 not before L3; 252 not before L5 (L4 shows `266 - 14 = ?`).
- The variant and try2 cards show only the sum over 29 and, from variant L1, the hint. No choices.

## Scenes
- **intro**: L0 the sum `⌊1²/101⌋ + ⌊2²/101⌋ + … + ⌊100²/101⌋` big from frame 0, the five choice chips under it. "three of today's choices": 3299, 3300, 3301 pulse together in the same amber,
  with a "+1" step between neighbours. "one hundred terms": a bracket under the sum, "100 terms".
- **question**: the full prompt card and the A-E row are up from the start of L0. L1 highlight the `1²/101` term. L2 highlight `2²`, `…`, `100²`, then the plus signs. L3 highlight "(101 is prime.)". L4-L6 chips as read.
- **asked**: L0 a bracket pair with a down arrow. L1 `50² / 101 = 2500 / 101`, number line 24 to 25, x = 460 to 1460, dot at x = 1212 (2500/101 is about 24.752; no decimal label). L2 `⌊2500/101⌋ = 24`, then the choice row pulses.
- **try1**: pause card, prompt and choices visible.
- **sol1-split**: L0 pill "Rounding down = throwing away a remainder". L1 `30² = 900`, `900 = 8 × 101 + 92`; strip x 160-1760 cut at x = 1596 (808/900 of 1600 px): whole part violet, 92 amber.
  L2 two rows `⌊900/101⌋ = 8` and `(900 − 92) / 101 = 8`. L3 plan row `sum = (all the squares − all the remainders) / 101`.
- **sol1-squares**: L0 `1² + 2² + … + 100² = (100 × 101 × 201) / 6`. L1 `= 338350`, `338350 = 101 × 3350`; the plan row's "all the squares" becomes 338350.
- **sol1-mirror**: L0 tiles 1 2 3 … 50 | 51 … 99 100, arcs 1-100 and 2-99. L1 `(101 − k)² − k² = 101 × (101 − 2k)`, "same remainder". L2 the right half greys out, `× 2` over it.
- **sol1-partners** (key idea; left = table "number, square, leaves", right / below = the 1-50 dot row, labels end above y = 830):
  L0 `10² = 100 = 101 − 1`. L1 rows 1, 1, 1 and 10, 100, 100; bracket `1 + 100 = 101`. L2 rows 2, 4, 4 and 20, 400, 97; bracket `4 + 97 = 101`. L3 `(10k)² = 100 × k²`.
  L4 `100 × k² = 101 × k² − k²`, "the two remainders add to 101". L5 chip "101 is prime → no remainder is 0", so the total is exactly 101 (not 0 + 0).
  L6 tiles 7 → 70 → 31, label `101 − 70`, arc 7-31. L7 tiles 12 → 120 → 19, label `− 101`, arc 12-19.
  L8 tiles 10 → 100 → 1, label `101 − 100`; the arc 1-10 gets an arrowhead at both ends. L9 25 arcs fill the row (use `partner()` in verify.py), badge `25 × 101 = 2525`. L10 `2 × 2525 = 5050`, "all 100 remainders".
  Eleven lines: clear the table before L6 and the L6 / L7 tiles before L9, so nothing piles up.
- **sol1-answer**: L0 `(338350 − 5050) / 101`. L1 `= 333300 / 101 = ?`. L2 `= 3300`, C green with a tick.
- **sol2-parts**: L0 `1²/101 + 2²/101 + … + 100²/101 = 3350` (no brackets). L1 `k²/101 = whole part + r/101`, the amber piece labelled "dropped". L2 `r/101 + (101 − r)/101 = 1`; "100 parts → 50 pairs → lose 50" from the word "lose".
  L3 `3350 − 50 = 3300`. L4 pill "Leftovers pair up → average leftover = 1/2".
- **traps**: one red card per wrong choice, as spoken. L0 E `338350 / 101 = 3350`, "no rounding down". L1 A `(338350 − 2 × 5050) / 101 = 3250`. L2 A also `3350 − 100 = 3250`, "each term loses less than 1".
  L3 B `3350 − 51 = 3299`, "51 pairs". L4 D `3350 − 49 = 3301`, "49 pairs". L5 green note `100 remainders ÷ 2 = 50 pairs`. The sums are true: strike the wrong idea ("51 pairs", "49 pairs", …), not the equation.
- **variant**: L0 card `⌊1²/29⌋ + ⌊2²/29⌋ + … + ⌊28²/29⌋ = ?`. L1 hint chip "a square = a multiple of 29, minus 1". **try2**: pause over the card, hint still visible.
- **variant-answer**: L0 `12² = 144`, `5 × 29 = 145`, `144 = 145 − 1`. L1 `k → 12 × k`, "the two remainders add to 29"; no other numbers.
  L2 `28 remainders → 14 pairs of 29`. L3 `1² + … + 28² = 7714 = 266 × 29`. L4 `266 − 14 = ?`. L5 `= 252`, green.
- **recap**: L0 card "Rounding down drops a remainder. Pair the remainders to fill the divisor." L1 `<SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 3250: remainders taken twice, or a full 1 off all 100 terms · B 3299: 51 pairs taken away · D 3301: 49 pairs taken away · E 3350: no rounding down. (The bank gives no story for B and D: keep "what you'd get if".)

## Thumb
Chip "AMC 10 Practice", hook **"No Room to Slip"** ("Slip" red). Figure: the sum `⌊1²/101⌋ + ⌊2²/101⌋ + … + ⌊100²/101⌋`, big, on two lines if needed. No choices, no 3300, no 5050, no 10² = 100.

## Title options (title | thumb hook)
1. **Square, Divide, Round Down, Repeat | AMC 10 Number Theory** | "No Room to Slip" (picked: says what the problem does in plain words)
2. Can You Add These 100 Floors? | AMC 10 Number Theory | "One Slip Away" (runner-up: "floors" is jargon in a feed, and close to the sibling `hundred-floors-over-101`)
