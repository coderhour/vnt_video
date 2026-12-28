# Build brief: 2026-12-28-lcm-12-18-36-triples

Question `amc_practice_amc10_mixed_template:c1-378` (AMC 10, level 4). Badge "AMC 10-style · Level 4". The bank has no figure.
Prompt (verbatim): "How many ordered triples \((a, b, c)\) of positive integers satisfy \(\operatorname{lcm}(a, b) = 12\), \(\operatorname{lcm}(b, c) = 18\), and \(\operatorname{lcm}(a, c) = 36\)?"
Choices: A \(3\), B \(6\), C \(9\), D \(12\), E \(27\). **Answer C = 9.** Variant: lcm(a, b) = 300, lcm(b, c) = 450, lcm(a, c) = 180 → **27**.
Parent: `2026-12-28-lcm-24-36-72-triples` (copy its Composition). Also useful: `2026-12-25-lcm-60-90-180-triples` (the same "one 2: three ways" step, and orange chips for 5s). App only: no mp4.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). Captions are overridden in `narration.json`: if you reword a line, reword its `captions` key too.

## What differs from the parent
- Clues 12, 18, 36. a is locked with TWO 2s (multiple of 4, not 8).
- Twos: b and c need just ONE 2, so THREE ways, not five. `sol1-twos` has 6 lines (the parent had 8): no "one in each is not enough" beat, no "tie".
- Threes: same as the parent (c locked with two 3s, three ways).
- The grid is 2 x 2 (a = 4, 12; c = 9, 18), b divides 6 (four values). No row totals.
- Answer is choice C; all four trap stories are new or moved to other letters. The green choice in the traps scene is C, not A.
- The variant has THREE primes and locks each number once. Recap L1 and the sign-off are new.
- The side example in `asked` is lcm(4, 10) = 20. NOT the parent's lcm(4, 6) = 12: that is a real clue here.

## Global rules
- Twos green `#0cc281`, threes purple `#7b61ff`, fives (variant only) orange `#f59e0b`. Good `#21c45d`, bad `#ef4343`. Maths >= 48 px, stage above y ~ 860, rows end before x ~ 1880.
- Not on screen too early:
  - a, b and c look alike (same size, colour, "?") until `sol1-twos` L2: no lock, no hint. "a = multiple of 4" not before L3.
  - 9 as the answer, or C highlighted, not before `sol1-answer` L1 (L0 ends on `3 × 3 = ?`). The plain choice row is fine. No "9" tag on c in `sol1-threes`.
  - Badge "2s: 3 ways" not before `sol1-twos` L5, "3s: 3 ways" not before `sol1-threes` L2. Grid total 9 not before `sol2-grid` L6.
  - Variant: no factorisation or lock before `variant-a`; 27 not before L6 (L5 ends on `3 × 3 × 3 = ?`).

## Main figure: the clue triangle (left half)
A diagram, not to scale; no length or angle means anything.
- Round nodes, radius 75: **a** (480, 230), **b** (220, 690), **c** (740, 690), joined by three straight edges.
- LCM pills at the edge midpoints: ab **12** (350, 460), bc **18** (480, 690), ac **36** (610, 460), 130 x 70. In prime scenes a pill shows that prime's chips (at most two: radius 26, step 60, 112 wide, so they fit),
  and the clue number stays as a 48 px label beside it: 12 at (195, 460), 18 at (480, 765), 36 at (765, 460). In the variant move the three-digit labels out to x ~ 160 / 800.
- Chip slots beside the nodes (radius 28, step 70): a (590, 190), (660, 190); b (185, 800), (255, 800); c (705, 800), (775, 800).
- Lock = a small padlock on the node's edge. Chips land one whole chip at a time. A pill turns green with ✓ only when its clue is met.
- Right panel x 960-1860: equations and way lists. Ways are written (a, b, c), header row `a b c`.

## Scenes
- **intro**: from frame 0 the triangle, nodes "?" with small letters, pills 12, 18, 36. L1 tag "multiple of 4 = ?", the three nodes pulse in turn, equally.
- **question**: full card (text, three equations, choice row) from L0, small triangle beside it. L0 marks "ordered triples", "positive integers". L1 marks lcm(a, b) = 12, then lcm(b, c) = 18. L2 lcm(a, c) = 36. L3 lights each choice as read. L4 nothing new.
- **asked**: clues, choices and triangle stay. L0 the side example lcm(4, 10) = 20, multiples 4, 8, 12, 16, 20 and 10, 20, clearly apart from a, b, c. L1 three empty tick boxes, goal "How many (a, b, c)?".
- **try1**: `<Countdown seconds={5}>`, question, choices and triangle visible.
- **sol1-split**: L1 `12 = 2² · 3` with chips 2 2 3; `18 = 2 · 3²` with chips 2 3 3. L2 `36 = 2² · 3²` with chips 2 2 3 3; columns headed 2s and 3s. L3 small example "2 2" next to "2": the LCM keeps "2 2". Pills stay neutral here (green means "met").
- **sol1-twos**: pills ab `2 2`, bc `2`, ac `2 2`.
  - L0 the bc pill glows, tag "picky". L1 b and c get one dashed slot each ("at most one"); a second chip tried on b bounces off in red.
  - L2 the ab pill glows, b crossed as the source (the cross leaves with this line), two chips land on a, the padlock snaps shut (aha beat), ab ✓. L3 `2 × 2 = 4`, tag on a "multiple of 4", echo the intro guess. L4 the ac pill ✓.
  - L5 rows (2, 1, 0), (2, 0, 1), (2, 1, 1), one after another, each shown by chips on b / c; bc ✓. Then badge "2s: 3 ways".
- **sol1-threes**: purple, pills ab `3`, bc `3 3`, ac `3 3`. L0 ab glows "picky", a and b get one dashed slot each. L1 bc glows, b crossed for this line only, two chips land on c, padlock on c, bc and ac ✓.
  L2 rows (1, 0, 2), (0, 1, 2), (1, 1, 2), ab ✓, badge "3s: 3 ways" beside "2s: 3 ways".
- **sol1-answer**: L0 the two badges with × between, `3 × 3 = ?`. L1 `3 × 3 = 9`, chip **C · 9**, light confetti, chime at the END. L2 triangle with a = 4, b = 6, c = 9 (chips 2 2; 2 3; 3 3): lcm(4, 6) = 12 ✓, lcm(6, 9) = 18 ✓, lcm(4, 9) = 36 ✓.
- **sol2-lists**: one row per letter, title and letters from L0. L1 a: 4, 12 ("divides 12, multiple of 4"). L2 c: 9, 18 ("divides 18, multiple of 9 = 3 × 3"). L3 b: "divides 12 and 18 → divides 6": 1, 2, 3, 6.
- **sol2-grid**: cells 220 x 170, top-left corner (320, 300), so x 320-760, y 300-640. Column labels c = 9, 18 above (y ~ 255), row labels a = 4, 12 on the left (x ~ 220), right panel x 1000-1860 with the four divisors of 6.

  | a \ c | 9 | 18 |
  |---|---|---|
  | 4 | 1 (6) | 2 (3, 6) |
  | 12 | 2 (2, 6) | 4 (all) |

  - L0 empty grid. L1 `2²` on both row labels, `3²` on both column labels, chip "36 ✓" over the grid. L2 box (12, 18) = 4, all four divisors lit.
  - L3 box (4, 18) = 2; panel "4 has no 3": 3, 6 stay, 1, 2 grey out. L4 box (12, 9) = 2; panel "9 has no 2": 2, 6 stay. L5 box (4, 9) = 1; only 6 stays.
  - L6 `1 + 2 + 2 + 4 = 9`, chime at the END. L7 tip card "Short lists → grid. Long lists → prime by prime."
- **traps**: choice row on top, C green. One card per choice, strike the wrong idea, never the arithmetic.
  - L0 card A: badge "2s: 3 ways" and an empty badge "3s: ?" beside it.
  - L1 card B: `3 × 2 = 6`; threes list for (a, b): (1, 0), (0, 1) and a red gap "from both". L2 (1, 1) drops into the gap, ab pill `3` ✓.
  - L3 card D: `3 × 4 = 12`; threes list (1, 0), (0, 1), (1, 1) and (0, 0), the last struck, ab pill "no 3" ✗.
  - L4 card E: `3 × 3 × 3 = 27`, labels under the factors "2s", "3s", "36 clue?". L5 padlocks on a (2 2) and c (3 3), ac pill 36 ✓, the third factor struck.
- **variant-q**: triangle with ab 300, bc 450; L1 adds ac 180 and "How many (a, b, c)?". **try2**: `<Countdown seconds={5}>`, the variant card and triangle visible.
- **variant-a**: L0 `300 = 2² · 3 · 5²`. L1 `450 = 2 · 3² · 5²`. L2 `180 = 2² · 3² · 5`.
  - L3 twos on the pills (ab `2 2`, bc `2`, ac `2 2`), bc "picky", two chips and a padlock on a, (b, c) = (1, 0), (0, 1), (1, 1), badge "2s: 3 ways".
  - L4 threes (ab `3`, bc `3 3`, ac `3 3`), ab "picky", padlock on c, the same rows for (a, b), badge "3s: 3 ways".
  - L5 fives (ab `5 5`, bc `5 5`, ac `5`), ac "picky", padlock on b, the same rows for (a, c), badge "5s: 3 ways", then `3 × 3 × 3 = ?`.
  - L6 three padlocks (a green, c purple, b orange), `= 27`, chime at the END. L7 the factors labelled "2s", "3s", "5s". No choice letter.
- **recap**: L0 triangle with pills "more", "fewer" (bc), "more"; padlock on a, the node opposite the "fewer" edge. L1 keep the pills and padlock; "b", "c", "both" light up in turn on "one, the other, or both", then `3 × 3`. L2 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 3: only one prime counted · B 6 = 3 × 2: "from both" forgotten for one prime (the bank's note) · D 12 = 3 × 4: nobody has a 3 let in · E 27 = 3 × 3 × 3: three extra ways for the 36 clue, which is already met.

## Title and Thumb
Title "Can You Crack These 3 LCM Clues? | AMC 10 Number Theory".
`ThumbFrame` chip "AMC 10 Practice", hook **"Fill the Corners"** ("Corners" red). Figure on the right, big: the clue triangle with "?" nodes (small a, b, c) and pills 12, 18, 36. No padlock, no prime chips, no choice row, no 9.

## As built (differences from the plan)
- `asked`: the side example and the clue rows sit at x 50 / 1010 so the longest multiples row clears the tick boxes. Traps: card order A, B (top), D, E (bottom); card A shows the badges "2s: 3 ways" and "3s: ?", E strikes the third factor with `\cancel`.
- Variant L6: padlocks are the shared orange icon, the prime is told by the tag beside each node (a "2s", c "3s", b "5s"); `3 x 3 x 3` sits at y 600 and the "2s / 3s / 5s" badges at y 730 so they clear the captions.
- After review: the grid labels carry two prime chips (not `2²` / `3²`); divisors reset to all lit for each box; variant rows start on "with two"; the product is at y 625, its badges at y 750.
