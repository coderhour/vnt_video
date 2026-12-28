# Build brief: 2026-12-28-k-over-k-plus-one-at-4

Question `amc_practice_amc10_algebra_template:c1-010` (AMC 10, level 4). Answer **C = 1** (index 2). Variant (degree at most 4, k = 0..4, find P(5)) answer **2/3**.
Parent: `2026-12-15-pattern-breaks-at-8` (P(k) = 1/k for k = 1..6, find P(8)). Reuse its graph, staggered difference table, factor rows, trap cards and pause cards.
**What differs (don't copy leftovers):** the pattern is k/(k+1) from k = 0, four points, one step past the data; table x 12 with 3 difference rows (parent x 60, 5 rows);
helper is (x+1)P(x) - x (parent xP(x) - 1), c comes from x = **-1** (parent x = 0); c is **positive** here and negative in the variant. No P(7), P(8), 60, 720, 5040 anywhere.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac` for every fraction,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A polynomial \(P(x)\) of degree at most 3 satisfies \(P(k) = \frac{k}{k+1}\) for \(k = 0, 1, 2, 3\). What is \(P(4)\)?"
Choices: A \(\frac{3}{5}\), B \(\frac{4}{5}\), C \(1\), D \(\frac{6}{5}\), E \(\frac{5}{4}\).

## Figure: the graph (y up)
- Window x 0 to 4.4, y 0 to 1.2. Pixel map: `X = 140 + 190x`, `Y = 700 - 420y`. x = 4 at 900; y = 0 at 700, y = 1 at 280. Ticks 0..4 on x; one tick at y = 1. Question card to the right, x >= 1040.
- Green dots: (0, 0) at (140, 700); (1, 1/2) at (330, 490); (2, 2/3) at (520, 420); (3, 3/4) at (710, 385). Labels 0, 1/2, 2/3, 3/4 below right.
- Dashed grey pattern curve y = x/(x+1), x 0 to 4.4, label "y = x/(x+1)". It passes 4/5 at x = 4: (900, 364).
- Real P (purple): `P(x) = (x^3 - 7x^2 + 18x)/24`. True point (4, 1) at (900, 280), 84 px above the trap point. The two curves nearly touch between the dots: that is correct, draw both from the formulas and don't exaggerate.
- "?" at x = 4 stands in a tall empty column (y 280 to 364), not at either height.

## Not on screen too early
- The purple curve: nowhere before sol1-extend L5. Before that only the four dots, the dashed curve and "?".
- Table cells only as they are read. 12P(4) = 12 not before sol1-extend L2; P(4) = 1 not before L3; tick on C at L4.
- c = 1/24 not before sol2-c L3. Q(4) = 1 not before sol2-four L1.
- Variant: c = -1/120 not before variant-sol L2, Q(5) = -1 not before L3, 2/3 not before L5.
- The choice chip C shows 1 from question L3 on; never highlight it before sol1-extend L4.

## Scenes
- **intro**: graph from frame 0. L0 dots 1/2, 2/3, 3/4 pulse as read, then "?" at x = 4. L1 red dot and tag "4/5" on the dashed curve at x = 4, stamped "trap".
- **question**: card, one row per line: L0 `P(x)`, degree at most 3. L1 `P(k) = k/(k+1)`, k = 0, 1, 2, 3 (bracket the whole denominator k + 1). L2 `P(4) = ?`. L3 chips A, B, C, L4 chips D, E, as read. L5 name line, no change. Red tag from the intro is gone.
- **asked**: L0 dots pulse with `P(0) = 0`, `P(1) = 1/2`, `P(2) = 2/3`, `P(3) = 3/4`. L1 band "promised" over x 0 to 3, then "degree at most 3" chip and the "?" glows.
- **try1**: pause card.
- **sol1-idea**: as parent's. L1 `1, 4, 9, 16, 25`. L2 `3, 5, 7, 9`. L3 `2, 2, 2`, green. L4 chips `degree 2 -> row 2 constant`, `degree 3 -> row 3 constant` (small note: "degree at most 3: still constant").
- **sol1-table**: staggered table, columns k = 0..3 with an empty column for 4. L0 badge `x 12`. L1 row 0 `0, 6, 8, 9`, label `12·P(k)`. L2 `6, 2, 1`. L3 `-4, -1`. L4 `-1 - (-4) = 3`, 3 circled green, "constant".
- **sol1-extend**: L0 second 3 in row 3. L1 `-1 + 3 = 2`, then `1 + 2 = 3`. L2 `9 + 3 = 12`, `12·P(4) = 12`. L3 `P(4) = 12/12 = 1`. L4 answer badge C, chime.
  L5 back to the graph: line y = 1, the dashed curve below it, the purple curve drawn from 0 to 4 ending at (4, 1); faint grey dot at (4, 4/5).
- **sol2-q**: L0 `(k+1)·P(k) = (k+1)·k/(k+1) = k`, both k+1 cancelled. L1 `Q(x) = (x+1)P(x) - x`. L2 `Q(k) = k - k = 0` for k = 0, 1, 2, 3. L3 `degree at most 3 + 1 = 4`. L4 four slots, four roots 0, 1, 2, 3 drop in. L5 `Q(x) = c·x(x-1)(x-2)(x-3)`, factors lit as read.
- **sol2-c**: L0 `Q(-1) = (-1+1)·P(-1) - (-1)`, first part becomes `0·P(-1) = 0`. L1 `0 - (-1) = 1`, `Q(-1) = 1`. L2 `(-1)(-2)(-3)(-4) = 24`. L3 `24c = 1`, `c = 1/24`.
- **sol2-four**: L0 `4·3·2·1 = 24`. L1 `Q(4) = 24/24 = 1`. L2 `(4+1)P(4) - 4 = 1`, i.e. `5P(4) - 4 = 1`. L3 `5P(4) = 5`, `P(4) = 1`, chime. L4 tip card: `P(k) = k/(k+1)` -> multiply by `k+1`.
- **traps**: one red card per line, see below. B also marks (4, 4/5) on a small graph beside the true (4, 1).
- **variant**: L0 `degree at most 4`. L1 `P(k) = k/(k+1)`, k = 0, 1, 2, 3, 4, `P(5) = ?`. **try2**: pause card with this card and a chip "sign of c?".
- **variant-sol**: L0 `Q(x) = (x+1)P(x) - x = c·x(x-1)(x-2)(x-3)(x-4)`. L1 `Q(-1) = 1`, `(-1)(-2)(-3)(-4)(-5) = -120`. L2 `-120c = 1`, `c = -1/120`. L3 `5·4·3·2·1 = 120`, `Q(5) = -120/120 = -1`.
  L4 `6P(5) - 5 = -1`, `6P(5) = 4`. L5 `P(5) = 4/6 = 2/3`, chime. (Unspoken cross-check: table x 60 is 0, 30, 40, 45, 48, then 40.)
- **recap**: L0 the graph, dashed and purple curves parting after x = 3. L1 `Q(x) = (x+1)P(x) - x`, "zero at every known input", "x = -1 gives c". L2 `<SignOff text="You have got this!" />`.

## Traps in one line each (all "what you'd get if")
A 3/5: c = -1/24, so Q(4) = -1, 5P(4) = 3 · B 4/5: the pattern at k = 4 · D 6/5: 5P(4) = 1 + 5 instead of 1 + 4 · E 5/4: (k+1)/k at k = 4.

## Thumb
Chip "AMC 10 Practice", hook **"Next in Line?"** ("Line?" red). Figure: the four labelled green dots, the dashed curve only up to x = 3, a big purple "?" in the x = 4 column. No purple curve, no 4/5, no 1.
Title hook pattern: bare puzzle (the parent's rules out its trap, so not reused). No word shared with the title.

## As built
Scenes follow the plan; deviations: the intro is one line ("Three over four, then four over five? Careful, that's a trap!"); question and asked share one panel
(card + all five choices from the first frame, rows and chips lit as read); sol1-table shows 1/2, 2/3, 3/4 times 12 beside the table; results join their equation on the
spoken word; sol2-q row 2 is one cancelled fraction; traps are a 2x2 grid, order B, E, A, D, with a mini axis on B; variant-sol ends with `P(5) = 4/6 = 2/3` on one line.
