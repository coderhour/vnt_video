# Build brief: 2026-12-28-two-divisors-of-a-million

Question `amc_practice_amc10_counting_template:c5-115` (AMC 10, level 4). Answer **C = 31/49** (index 2). Variant (divisors of 1,000) answer **23/32**.
Parent: `2026-12-01-divisor-pairs-720` (reuse its table, staircase grid, trap cards and pause cards). `narration.json` and `verify.py` are the
contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px (`\dfrac`), badge
"AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible. The bank has no figure.

Prompt (verbatim): "A divisor of \(10^6\) is chosen at random, and then another divisor of \(10^6\) is chosen at random, independently
(it may be the same one). What is the probability that one of the two divisors divides the other?"
Choices: A \(\frac{16}{49}\), B \(\frac{4}{7}\), C \(\frac{31}{49}\), D \(\frac{32}{49}\), E \(\frac{5}{7}\).

## What differs from the parent (don't copy these over)
- Two INDEPENDENT picks: ordered pairs, repeats allowed. The total is 49 x 49 = 2,401, never 49 x 48 and never halved.
- An equal pair counts as YES (the parent removed those). It is subtracted once only because it was counted in both directions.
- Table: 7 x 7, twos across and fives up (parent: 6 odd divisors x 5 rows). Cell = divisor count = (twos + 1) x (fives + 1).
- No threes. Prime by prime is done with chances (4/7), and both directions are added. Nothing from 720, 72, 30, 435, 240 or 16/29.

## Not on screen too early
- 49 as a divisor count: not before sol1-table L3 (it is in the choices, but don't point at it).
- 1519 not before sol1-count L11. 31/49 as a result, or a tick on C, not before the end of sol1-count L12. 63% not before L13.
- Variant: 46 and 23/32 not before variant-answer L4. In sol2, `32/49 - 1/49` completes only on L9.
- Chime at the END of sol1-count L12 and variant-answer L4.

## Figure A: divisor table (solution 1)
7 columns x 7 rows, cell 110 w x 84 h, box x 230-1000, y 170-758. Column heads below the grid (y ~ 795): `1, 2, 4, 8, 16, 32, 64` (0 to 6 twos).
Row heads left of the grid (x ~ 135), bottom to top: `1, 5, 25, 125, 625, 3125, 15625` (0 to 6 fives). Bottom row = no fives.
Row sums at x ~ 1060. Equations on the right panel, x 1160-1880.
Centre of cell (twos a, fives b) = (285 + 110a, 716 - 84b). So 20 = (2 twos, 1 five) is at (505, 632).

| fives | divisor counts | row sum |
|---|---|---|
| 6 | 7 14 21 28 35 42 49 | 196 |
| 5 | 6 12 18 24 30 36 42 | 168 |
| 4 | 5 10 15 20 25 30 35 | 140 |
| 3 | 4 8 12 16 20 24 28 | 112 |
| 2 | 3 6 9 12 15 18 21 | 84 |
| 1 | 2 4 6 8 10 12 14 | 56 |
| 0 | 1 2 3 4 5 6 7 | 28 |

Before the counts fill, cells are plain dots (1,000,000 does not fit in a cell); only example cells show their number.

## Figure B: twos grid (solution 2)
7 x 7 squares of 80 px, box x 240-800, y 190-750. Rows = twos in the FIRST number (0 at the top), columns = twos in the SECOND (0 at the left);
label both axes 0-6. Green cells: column >= row, so rows hold 7, 6, 5, 4, 3, 2, 1 (28 green, 21 plain). The diagonal is green too.

## Scenes
- **intro**: frame 0 a big `1,000,000` (x 960, y 230), two blank cards below it, a dashed arrow with "divides?" between them. YES and NO buttons, equal weight.
- **question**: card enters on L0 (Hi, I'm Vantee). L1 underlines "chosen at random ... independently". L2 underlines "it may be the same one" and the goal. L3 lights A, B, C and L4 lights D, E as read.
- **asked**: L0 `10^6 = 1,000,000`, chips 20 and 64 (`1,000,000 ÷ 20 = 50,000`, `÷ 64 = 15,625`). L1 card "10, 20 → YES" (`20 ÷ 10 = 2`), card "20, 64 → NO" (neither divides).
  L2 two arrows first → second, second → first, each with a tick. L3 card "20, 20 → YES".
- **try1**: pause card, question and choices visible.
- **sol1-table**: L0 empty grid. L1 `1,000,000 = 2^6 × 5^6`. L2 column heads (twos), then row heads (fives). L3 dots fill, `7 × 7 = 49`. L4 "1st pick: 49", "2nd pick: 49". L5 `49 × 49 = 2,401`, "ordered pairs".
- **sol1-count**: L0 banner "first divides second". L1 cell 20 lights, chips 1, 2, 4, 5, 10, 20. L2 those six cells glow: the 3 x 2 block of columns 0-2, rows 0-1, "6 first numbers work".
  L3 `20 = 2^2 × 5`. L4 `3 × 2 = 6`, the block's sides labelled 3 and 2. L5 example clears, bottom row fills 1 to 7. L6 sum 28, then rows 1 and 2 fill with tags ×2, ×3.
  L7 the other rows fill, ×4 to ×7; `1 + 2 + ... + 7 = 28`. L8 `28 × 28 = 784`. L9 second row "second divides first: 784". L10 two overlapping bubbles, 49 in the overlap, "equal".
  L11 `784 + 784 - 49 = 1,519`. L12 `1519/2401`, `÷ 49` on both, then `= 31/49`, C green. L13 `≈ 63%`, YES button from the intro wins.
- **sol2**: L0 title. L1 two dials, twos and fives, for 10 = (1, 1) and 20 = (2, 1): each count `≤`. L2 empty twos grid with axes. L3 rows fill green 7, 6, ... 1, `= 28`. L4 `28/49 = 4/7`, a small copy tagged "fives: 4/7".
  L5 `4/7 × 4/7 = 16/49`, "first divides second". L6 `16/49 + 16/49 = 32/49` (neutral colour, no tick). L7 the overlap bubble returns. L8 one chip among 49 matches, `1/49`. L9 `32/49 - 1/49 = 31/49`. L10 two cards: "table: see every count" and "prime by prime: big numbers".
- **traps**: L0 card D `16/49 + 16/49`, "equal pairs twice". L1 card A, one arrow of two. L2 card B `28/49 = 4/7`, only the twos dial checked. L3 card E `4/7 + 1/7 = 5/7`. L4 same card: the diagonal of the twos grid (7 of 49 = 1/7) flashes inside the green cells, the fives dial is marked "not checked".
- **variant**: card "Two divisors of 1,000 are chosen at random, independently (they may be the same). What is the probability that one divides the other?" No choices.
- **try2**: pause card with that card.
- **variant-answer**: L0 `1000 = 2^3 × 5^3`, `4 × 4 = 16`. L1 4 x 4 staircase, `4 + 3 + 2 + 1 = 10`, `10/16 = 5/8`. L2 `5/8 × 5/8 = 25/64`, `25/64 + 25/64 = 50/64`. L3 `1/16 = 4/64`. L4 `50/64 - 4/64 = 46/64 = 23/32`.
- **recap**: L0 two dials, "first ≤ second" on each. L1 "first → second + second → first - equal pairs once". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 16/49: one direction only · B 4/7: twos only, one direction · D 32/49: equal pairs counted twice · E 5/7: B plus 1/7 for equal twos, which B already has.

## Thumb
Chip "AMC 10 Practice", hook **"Yes or No? Guess!"** ("Guess!" red). Figure: big `1,000,000` with chips 20 and 64 and a dashed "?" between them. No table, no fractions.

Built: Composition.tsx follows these scenes; sol2 L5-L8 stack the multiplication and both directions on one page (bubbles and a 7x7 dot grid for 1/49), the traps are a 2x2 card layout, and all fractions are >= 56 px.

After review: table cells are 78 px high (heads at y 728); no 784 inside the bubbles; sol2 L5-L8 is two columns; variant-answer L2-L4 is four labelled rows; trap D has no "- 1/49" row; try2 has the card left and the ring right.
