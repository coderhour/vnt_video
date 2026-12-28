# Build brief: 2026-12-28-partner-for-one-over-36

Question `amc_practice_amc10_mixed_template:c1-080` (AMC 10, level 4). Answer **B = 12** (index 1). Variant (1/a + 1/b = 3/50) answer **8**.
Parent: `2026-11-30-three-over-2024` (same scene ids plus `sol1-hook`; copy its Composition and change the numbers).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many ordered pairs of positive integers \((a, b)\) satisfy \(\frac{1}{a} + \frac{1}{b} = \frac{3}{100}\)?"
Choices: A \(6\), B \(12\), C \(13\), D \(24\), E \(25\).

## What differs from the parent (watch for leftovers)
- Letters are **a, b** (parent: m, n). a in primary #0cc281, b in secondary #7b61ff.
- **The remainder rule is reversed.** 100 leaves remainder 1, so good factors leave remainder **2** and use an **ODD** number of primes (parent: remainder 1, EVEN).
- Factor 1 FAILS here and factor 2 WORKS (parent: the other way round).
- 100^2 = 2^4 x 5^4: a 5 x 5 grid, 25 divisors (parent: three primes, 63 divisors).
- The answer is choice B (parent: C). Choice C, 13, counts the bad divisors; there is no "giant pair" trap.
- The variant is 3/50 (parent: 3/20). There the rule flips to remainder 1 and EVEN.
- New hook (36 has a partner, 37 has none), paid off in `sol1-hook`.

## Not on screen too early
- 450 (the partner of 36) is never spoken: never show it. In the intro and the Thumb it is a `?`.
- "remainder 2 / ODD" not before sol1-remainder L5 / sol1-count L3. 25 not before sol2 L0 (except in the choices row).
- 12, or a tick on B, not before sol1-count L6 (L5 shows the two products, no total).
- In the variant: 17 not before variant-answer L0, 8 not before L4.

## Scenes
- **intro** (1 line): frame 0 has two rows, `\dfrac1{36} + \dfrac1{?} = \dfrac3{100}` and `\dfrac1{37} + \dfrac1{?} = \dfrac3{100}`. First sentence: row 1 gets a green tick. Second: row 2 gets a red cross.
- **question**: full card visible from L0. L2 pulses the equation. L3 the choices as read.
- **asked** (1 line): mark "ordered"; `(a, b)` and `(b, a)` with a swap arrow, "a and b different: 2 pairs". No numbers.
- **try1**: pause, card visible.
- **sol1-limit**: L0 `\dfrac1{33} > \dfrac3{100}`. L1 `a \ge 34, b \ge 34`.
- **sol1-clear**: L0 the equation with a "x 100ab" tag. L1 `100b + 100a = 3ab`, colours show which fraction each term came from. L2 `3a \cdot 3b = 100\cdot 3a + 100\cdot 3b`.
- **sol1-rect**: see the figure below. L0 outer rectangle and its area. L1 bottom strip. L2 left strip. L3 the overlap is hatched, "counted twice", `100\cdot3a + 100\cdot3b` = whole area.
  L4 corner and unshaded part pulse together with "=". L5 labels `3a - 100` (top) and `3b - 100` (right), row `(3a-100)(3b-100) = 100^2 = 10{,}000`.
- **sol1-remainder**: `(3a-100)(3b-100) = 10{,}000` stays on top; table with columns first factor, 3a, a.
  L0 "every pair?". L1 row 1: `3a = 101`, red cross. L2 row 2: `2 \times 5000`, `3a = 102`, `a = 34`. L3 `3b = 5100`, `b = 1700`, green tick.
  L4 `3a = \text{factor} + 100`, chip "100 -> remainder 1". L5 `2 + 1 = 3`, chip "good factor: remainder 2". L6 `2 \times 2 = 4 \to 1` beside `10{,}000 \to 1`. L7 "1 good factor = 1 ordered pair".
- **sol1-count**: L0 `10{,}000 = 2^4 \times 5^4`. L1 chips `2 \to 2`, `5 \to 2`, then two of them `\to 1`. L2 strip of remainders, one tile per prime used: 2, 1, 2, 1. L3 rule card "remainder 2 = ODD number of primes (with repeats)".
  L4 two rows of chips 0 1 2 3 4 (power of 2, power of 5); 0, 2, 4 in one colour, 1, 3 in the other; "3 even, 2 odd". L5 `3 \times 2` (2 even, 5 odd) and `2 \times 3` (2 odd, 5 even). L6 `6 + 6 = 12`, B green.
- **sol1-hook** (2 lines): the two intro rows come back. L0 `3 \times 36 - 100 = 8 = 2 \times 2 \times 2`, tick. L1 `37 \to 11`, "11 does not divide 10,000", cross.
- **sol2**: 5 x 5 grid of divisors, columns = power of 2 (0 to 4), rows = power of 5 (0 to 4). A cell is good when column + row is odd (checkerboard, corner (0,0) bad).
  L0 the grid, `5 \times 5 = 25`. L1 brackets on columns 0-1 and 2-3. L2 in one row, neighbours across a bracket: one good, one bad. L3 `4 \times 5 = 20`, half `= 10`.
  L4 column 4 alone, rows 1 and 3 pulse. L5 `10 + 2 = 12`. L6 card "long casework -> pair things up".
- **traps** (5 lines): L0 card A. L1 `a = b`: both factors 100, remainder 1, cross. L2 card C. L3 card D. L4 card E.
- **variant**: card `\dfrac1a + \dfrac1b = \dfrac3{50}`. **try2**: pause, card visible.
- **variant-answer**: L0 `\dfrac1{16} > \dfrac3{50}`, `a, b \ge 17`. L1 `(3a-50)(3b-50) = 2500`. L2 chip "50 -> remainder 2", "factors: remainder 1" (highlight the change). L3 `2500 = 2^2 \times 5^4`, "EVEN number of primes".
  L4 `2 \times 3 = 6` (powers of 2: 0, 2; of 5: 0, 2, 4), `1 \times 2 = 2` (2: 1; 5: 1, 3), `6 + 2 = 8`. L5 `\dfrac1{17} + \dfrac1{850} = \dfrac{51}{850} = \dfrac3{50}`, tick.
- **recap**: L0 strip "clear fractions" -> "rectangle" -> "remainders". L1 first sentence: "new numbers? check the remainder again". On "Happy solving!" (last ~20% of the line) `<SignOff text="Happy solving!" />`.

## Rectangle (sol1-rect), screen px, y down
Outer x 160-910, y 180-680 (750 x 500), "3a" above, "3b" on the left. Bottom strip y 380-680 (300 tall), left strip x 160-460 (300 wide), overlap x 160-460, y 380-680 (300 x 300).
Unshaded part x 460-910, y 180-380: 450 x 200 = 90,000 = 300 x 300, so it really equals the corner. Label both strips 100. Small grey note "not to scale" (the ratio of 3a to 3b is only an example).

## Traps in one line each
A 6: `12 / 2`, order ignored · C 13: the divisors with remainder 1 (`25 - 12`; show it only as "remainder 1", the sum isn't spoken) · D 24: `12 x 2` · E 25: every divisor, no remainder check.

## Thumb
Chip "AMC 10 Practice", hook **"Find the Partner"** ("Partner" red). Figure: big `\dfrac1{36} + \dfrac1{?} = \dfrac3{100}`. No 450, no 12, no rectangle, no choices.
Title: "Split 3/100 Into 1/a + 1/b: How Many Ways? | AMC 10 Algebra". It keeps the equation people type and leaves the count open; the runner-up "36 Works, 37 Doesn't" doesn't say what the puzzle is.

## As built
Question card and choices are visible from the first frame of `question` (rule: by frame 240). Texts raised to >= 48 px (corner label "same as / the corner", pause card 48). sol1-count L4 powers table replaces the opening equation; sol1-hook rows are size 64. Trap A / D cards show true equations in ink; the wrong idea is the red chip and tag.
