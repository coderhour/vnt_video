# Build brief: 2026-12-28-n-squared-plus-2024n

Question `amc_practice_amc10_number_theory_template:c4-093` (AMC 10, level 4). Answer **A = 13** (index 0). Variant (n + 60) answer **4** (n = 4, 20, 48, 196).
Prompt (verbatim): "For how many positive integers \(n\) is \(n^2+2024n\) a perfect square?"
Choices: A \(13\), B \(14\), C \(26\), D \(27\), E \(45\). The bank has no figure.
Parent: `2026-12-24-hundred-apart-square-product` (sum of n for n(n + 100)). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. Write four-digit numbers without a comma.

## What differs from the parent
- Same: the cut-and-turn rectangle, difference of squares, the "both even" argument, the halves.
- New: this question asks HOW MANY, so sol1-count / sol1-pairs count factor pairs (the parent lists three). Intro, solution 2, traps and variant are new.
- Leftovers to remove when copying scenes: 100, 50, 2500, 625, 80, 576, 656, 626, 706, the 2 x 8 blocks, "sum of all n", choice D as the answer, the shared-factor solution, n + 36.

## Not on screen too early
- 13 as a count, or a tick on A: the pair count first at sol1-pairs L1, A green only at sol1-pairs L5. The plain choice row may show 13. Never show a full list of pairs before sol1-pairs L1.
- 27 as a factor count: not before sol1-count L3. 26: not before sol1-pairs L1. 45 as a factor count: only on trap card E (45 squared in the intro is a different 45).
- In asked, no row of exactly 13 slots: use "n = 1, ?, ?, ...".
- Pair 484 and 529: not before sol1-pairs L4.
- Variant: 900 not before variant-answer L0, 225 L1, 9 factors L2, the pairs and 4 L3.

## Colours
n = green #0cc281; the strip, "+ 1012" and "+ 2024" = purple #7b61ff; m = amber; p, q ink; red only for wrong or crossed-out things.
Primes: 2 = purple, 11 = amber, 23 = blue, the same in sol1-count and sol2.

## Figure A: rectangle to almost-square (parent's pixels, schematic; tiny note "not to scale")
Labels only `n`, `n + 2024`, `1012`, `n + 1012`. The side n is unknown, so never print a value for it.
- Start: rectangle x 140-800, y 440-800. Left label `n`, bottom `n + 2024`, area `n(n + 2024)`.
- Strip: x 650-800, y 440-800 (150 wide, 360 tall), purple. What stays: x 140-650, y 440-800, green.
- Move: lift it, rotate 90 degrees about its centre, land at x 140-500, y 290-440. Centre (725, 620) to (320, 365). Raise it clear of the green part first, no overlap frames.
- End: almost-square x 140-650, y 290-800 (510 x 510). Missing corner x 500-650, y 290-440 (150 x 150), dashed red, empty.
Checks: strip length 360 = the rectangle's height n; 510 = 360 + 150 on both sides. Equation rows on the right panel, x 900-1860.

## Figure B: pair table (sol1-pairs), columns `u`, `v`, `n = u + v - 1012`
| u | v | n | | u | v | n |
|---|---|---|---|---|---|---|
| 1 | 256036 | 255025 | | 46 | 5566 | 4600 |
| 2 | 128018 | 127008 | | 92 | 2783 | 1863 |
| 4 | 64009 | 63001 | | 121 | 2116 | 1225 |
| 11 | 23276 | 22275 | | 242 | 1058 | 288 |
| 22 | 11638 | 10648 | | 253 | 1012 | 253 |
| 23 | 11132 | 10143 | | 484 | 529 | 1 |
| 44 | 5819 | 4851 | | 506 | 506 | 0 (struck) |
Two blocks of 7 rows, row pitch 74 px, 48 px digits, y 200-720. Left block x 100-900, right block x 1000-1800. The struck 506 row sits last, apart from the 13.

## Scenes
- **intro**: from frame 0 `1 x 2025`. L0 `= 2025 = 45^2`, tick; under it "+ 2024" as an arrow from 1 to 2025. L1 `? x (? + 2024)` with a question mark tile.
- **question**: full card with the verbatim prompt at once. L0 highlight `n^2 + 2024n`. L1 highlight "how many", then "perfect square". L2 hold. L3 choices A, B, C as read. L4 choices D, E.
- **asked**: L0 `n^2 + 2024n = n(n + 2024)`, the shared n ringed. L1 `n = 1: 1 x 2025 = 45^2` tick; `n = 2: 2 x 2026 = 4052`, `63^2 = 3969 < 4052 < 4096 = 64^2`, cross. L2 the tag "how many?" over `n = 1, ?, ?, ...`.
- **try1**: pause card, question and choices visible.
- **sol1-picture** (chapter): L0 rectangle of figure A with labels. L1 cut line, strip labelled `1012` lifts, turns, lands. L2 the 510 outline, `n + 1012` below (2024 minus the 1012 cut off) and left (n plus the strip's 1012), corner pulses. L3 corner label `1012^2`; right panel `n(n + 2024) = (n + 1012)^2 - 1012^2`.
- **sol1-factor** (figure A small at left): L0 `n(n + 2024) = m^2`. L1 `(n + 1012)^2 - 1012^2 = m^2`, the terms trade sides: `(n + 1012)^2 - m^2 = 1012^2`. L2 `(n + 1012 - m)(n + 1012 + m) = 1012^2`. L3 braces p and q; `p \cdot q = 1012^2`.
- **sol1-even**: L0 stack `p = n + 1012 - m`, `q = n + 1012 + m`, strike -m and +m; `p + q = 2(n + 1012)`. L1 cards "odd + odd", "even + even"; mixed "odd + even = odd" greyed. L2 odd card struck: "odd x odd = odd", but `1012^2` is even. L3 `\dfrac{p}{2} \cdot \dfrac{q}{2} = \dfrac{1012^2}{4} = 506^2`, named `u \cdot v = 506^2`. L4 `u + v = n + 1012`, boxed with `u \cdot v = 506^2`.
- **sol1-count**: L0 the two boxed facts, then `n = u + v - 1012`. L1 `506 = 2 \cdot 11 \cdot 23`, `506^2 = 2 \cdot 2 \cdot 11 \cdot 11 \cdot 23 \cdot 23` as prime tiles. L2 three dials, one per prime, each 0 / 1 / 2 copies; one sample setting (one 2, two 11s, no 23: 242). L3 `3 x 3 x 3 = 27` factors.
- **sol1-pairs**: L0 `506 \cdot 506`, `506 + 506 - 1012 = 0`, struck, "n must be positive". L1 `27 - 1 = 26`, `26 / 2 = 13` pairs; figure B fills with u and v only. L2 small demo with product 36: `6 + 6 = 12`, `4 + 9 = 13`, `1 + 36 = 37`; reason, small: `(u + v)^2 = (v - u)^2 + 4uv`. L3 the n column fills, all positive; side note `n(n + 2024) = (v - u)^2`, so every pair works. L4 row 484, 529 lit: `484 + 529 = 1013`, `1013 - 1012 = 1`, `1 x 2025 = 45^2`. L5 choice A green, chime.
- **sol2-deal** (chapter): L0 `p \cdot q = 1012^2`, two trays p and q. L1 `1012 = 2 \cdot 2 \cdot 11 \cdot 23`, eight cards 2 2 2 2 11 11 23 23. L2 a card slides to each tray, then back. L3 one 2 locked in each tray; the two free 2s give "p holds 1, 2 or 3". L4 "11s in p: 0, 1, 2", "23s in p: 0, 1, 2".
- **sol2-finish**: L0 `3 x 3 x 3 = 27`. L1 both trays 2 2 11 23: `p = q = 1012`, `m = 0`, `n = 0`, struck. L2 a deal and its mirror (trays swapped): keep `p < q` because `q = p + 2m`, grey the mirror. L3 `26 / 2 = 13`, chime. L4 mini cards "Halve first: smaller numbers" / "Deal the primes: no halving".
- **traps** (chapter): L0 card B `13 + 1 = 14`, the extra pair 506, 506 gives n = 0. L1 card C `13 x 2 = 26`, `484 \cdot 529` and `529 \cdot 484`, "same n". L2 card D `3 x 3 x 3 = 27` factors, "2 factors make 1 n". L3 card E `1012^2 = 2^4 \cdot 11^2 \cdot 23^2`, `5 x 3 x 3 = 45`; "p odd: not allowed, and not paired up".
- **variant** (chapter): card "For how many positive integers n is n(n + 60) a perfect square?". **try2**: pause, card visible, plain uncut rectangle `n` by `n + 60`.
- **variant-answer**: L0 almost-square `n + 30`, corner `30^2 = 900`. L1 `u \cdot v = \dfrac{900}{4} = 225 = 15^2`, `u + v = n + 30`. L2 `15^2 = 3^2 \cdot 5^2`, `3 x 3 = 9`. L3 `15 \cdot 15` gives n = 0, struck; pairs 1 and 225, 3 and 75, 5 and 45, 9 and 25 with n = 196, 48, 20, 4; `8 / 2 = 4`, chime.
- **recap** (chapter): L0 mini figure A, end state, `(n + 1012)^2 - m^2 = p \cdot q`. L1 `27 - 1 = 26`, `26 / 2 = 13`, the 506 pair struck. L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
B 14: keeps u = v = 506, n = 0 · C 26: both orders of each pair · D 27: every factor of 506^2 · E 45: every factor of 1012^2, odd ones included, not paired.

## Thumb
Title "1 × 2025 Is a Square. What Else Is? | AMC 10 Number Theory". Chip "AMC 10 Practice", hook **"How Many Work?"** ("Work?" red); no word shared with the title.
Figure: one plain, uncut rectangle, big, labels `n` and `n + 2024`, card `n^2 + 2024n = \square^2`. No cut, no missing corner, no 13, no choice row.

## As built
- Figure A drawn at oy -40 so labels clear the captions; its bottom/left labels show n + 2024, then n + 1012 (explained in two small rows on the right, not one long row).
- sol1-pairs: the 14-row table is hidden during the product-36 demo (L2) and drawn again with the n column at L3; the `n(n + 2024) = (v - u)^2` note sits under it until L4.
- sol1-count dials show 0 / 1 / 2 copies per prime, sample 2 * 11 * 11 = 242; sol2-deal keeps the 8 cards, the two locked 2s replace deck cards 1 and 2.
