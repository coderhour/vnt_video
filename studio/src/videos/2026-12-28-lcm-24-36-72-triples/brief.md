# Build brief: 2026-12-28-lcm-24-36-72-triples

Question `amc_practice_amc10_number_theory_template:c1-177` (AMC 10, level 4). Badge "AMC 10-style · Level 4". The bank has no figure.
Prompt (verbatim): "How many ordered triples \((a, b, c)\) of positive integers satisfy \(\operatorname{lcm}(a, b) = 24\), \(\operatorname{lcm}(b, c) = 36\), and \(\operatorname{lcm}(a, c) = 72\)?"
Choices: A \(15\), B \(16\), C \(18\), D \(20\), E \(24\). **Answer A = 15.** Variant: lcm(a, b) = 108, lcm(b, c) = 72, lcm(a, c) = 216 → **25**.
Parent: `2026-12-25-lcm-60-90-180-triples` (copy its Composition). App only: no mp4.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). Captions are overridden in `narration.json`: if you reword a line, reword its `captions` key too.

## What differs from the parent
- Clues 24, 36, 72, so only TWO primes: the parent's `sol1-fives` scene is gone, and so is everything orange, every 5 and every third badge.
- Twos: a is locked with THREE 2s (multiple of 8, not 4). b and c reach two 2s in FIVE ways, not three (new lines `sol1-twos` L5-L7).
- Threes: same as the parent (c locked with two 3s, three ways).
- The grid is 2 x 3, not 4 x 4, and has no zero box. New line L1: every (a, c) box already meets the 72 clue.
- The third clue is written lcm(a, c), as in this prompt (the parent wrote lcm(c, a)).
- All traps, the variant (two locks: c by the twos, a by the threes) and the sign-off are new.

## Global rules
- Twos green `#0cc281`, threes purple `#7b61ff`. Good `#21c45d`, bad `#ef4343`. Maths >= 48 px, stage above y ~ 860, rows end before x ~ 1880.
- Not on screen too early:
  - a, b and c look alike (same size, colour, "?") until `sol1-twos` L2: no lock, no hint. "a = multiple of 8" not before L3.
  - 15 as the answer, or A highlighted, not before `sol1-answer` L1 (L0 ends on `5 × 3 = ?`). The plain choice row is fine.
  - Badge "2s: 5 ways" not before `sol1-twos` L7 (L6 shows "3 ways" so far). Grid total 15 not before `sol2-grid` L6.
  - Variant: no factorisation or lock before `variant-a`; 25 not before L6 (L5 ends on `5 × 5 = ?`).

## Main figure: the clue triangle (left half)
A diagram, not to scale; no length or angle means anything.
- Round nodes, radius 75: **a** (480, 230), **b** (220, 690), **c** (740, 690), joined by three straight edges.
- LCM pills at the edge midpoints: ab **24** (350, 460), bc **36** (480, 690), ac **72** (610, 460), 130 x 70.
- In prime scenes a pill shows that prime's chips. Three chips don't fit in 130, so use 200 x 70 with chips of radius 26, step 60 (spans: ab 250-450, bc 380-580, ac 510-710; no overlap).
  The clue number stays as a 48 px label beside it: 24 at (195, 460), 36 at (480, 765), 72 at (765, 460).
- Chip slots beside the nodes (radius 28, step 70): a (590, 190), (660, 190), (730, 190); b (150, 800), (220, 800), (290, 800); c (670, 800), (740, 800), (810, 800).
- Lock = a small padlock on the node's edge. Chips land one whole chip at a time. A pill turns green with ✓ when its clue is met.
- Right panel x 960-1860: equations and way lists. Ways are written (a, b, c), header row `a b c`.

## Scenes
- **intro**: from frame 0 the triangle, nodes "?" with small letters, pills 24, 36, 72. L1 tag "multiple of 8 = ?", the three nodes pulse in turn, equally.
- **question**: full card (text, three equations, choice row) from L0, small triangle beside it. L0 marks "ordered triples", "positive integers". L1 marks lcm(a, b) = 24, then lcm(b, c) = 36. L2 lcm(a, c) = 72. L3 lights each choice as read. L4 nothing new.
- **asked**: question and choices stay. L0 a side example that isn't about a, b, c: lcm(4, 6) = 12, multiples 4, 8, 12 and 6, 12. L1 three empty tick boxes, goal "How many (a, b, c)?".
- **try1**: `<Countdown seconds={5}>`, question, choices and triangle visible.
- **sol1-split**: L1 `24 = 2³ · 3` with chips 2 2 2 3; `36 = 2² · 3²` with chips 2 2 3 3. L2 `72 = 2³ · 3²` with chips 2 2 2 3 3; columns headed 2s and 3s. L3 small example "2 2 2" next to "2 2": the LCM keeps "2 2 2".
- **sol1-twos**: pills ab `2 2 2`, bc `2 2`, ac `2 2 2`.
  - L0 the bc pill glows, tag "picky". L1 b and c get two dashed slots each ("at most two"); a third chip tried on b bounces off in red.
  - L2 the ab pill glows, b crossed as the source, three chips land on a, the padlock snaps shut (aha beat), ab ✓. L3 `2 × 2 × 2 = 8`, tag on a "multiple of 8", echo the intro guess. L4 the ac pill ✓.
  - L5 one chip on b and one on c: the bc pill shows a single `2` in red, ✗; then both chips leave.
  - L6 b takes two chips, c steps 0, 1, 2: rows (3, 2, 0), (3, 2, 1), (3, 2, 2), "3 ways". Tag the last row "tie".
  - L7 c takes two chips, b steps 0, 1: rows (3, 0, 2), (3, 1, 2), "+ 2". Then badge "2s: 5 ways".
- **sol1-threes**: purple, pills ab `3`, bc `3 3`, ac `3 3`. L0 ab glows "picky", a and b get one dashed slot each. L1 bc glows, two chips land on c, padlock on c, bc and ac ✓.
  L2 rows (1, 0, 2), (0, 1, 2), (1, 1, 2) (last one tagged "tie"), badge "3s: 3 ways" beside "2s: 5 ways".
- **sol1-answer**: L0 the two badges with × between, `5 × 3 = ?`. L1 `5 × 3 = 15`, chip **A · 15**, light confetti, chime at the END. L2 triangle with a = 8, b = 12, c = 9 (chips 2 2 2; 2 2 3; 3 3): lcm(8, 12) = 24 ✓, lcm(12, 9) = 36 ✓, lcm(8, 9) = 72 ✓.
- **sol2-lists**: one row per letter. L1 a: 8, 24 ("divides 24, multiple of 8"). L2 c: 9, 18, 36 ("divides 36, multiple of 9 = 3 × 3"). L3 b: "divides 24 and 36 → divides 12": 1, 2, 3, 4, 6, 12 (6 divisors).
- **sol2-grid**: cells 200 x 150, top-left corner (280, 300), so x 280-880, y 300-600. Column labels c = 9, 18, 36 above (y ~ 255), row labels a = 8, 24 on the left (x ~ 200), row totals at x ~ 980, right panel x 1200-1860 with the six divisors of 12.

  | a \ c | 9 | 18 | 36 | row |
  |---|---|---|---|---|
  | 8 | 1 (12) | 1 (12) | 3 (3, 6, 12) | 5 |
  | 24 | 2 (4, 12) | 2 (4, 12) | 6 (all) | 10 |

  - L0 empty grid. L1 `2³` on both row labels, `3²` on the three column labels, chip "72 ✓" over the grid. L2 box (24, 36) = 6, all six divisors lit.
  - L3 box (8, 36) = 3; panel "8 has no 3": 3, 6, 12 stay, 1, 2, 4 fade. L4 boxes (24, 9) and (24, 18) = 2; panel "9 and 18 have fewer than two 2s": 4, 12 stay.
  - L5 boxes (8, 9) and (8, 18) = 1; only 12 stays. L6 row totals 5 and 10, `5 + 10 = 15`, chime at the END. L7 tip card "Short lists → grid. Long lists → prime by prime."
- **traps**: choice row on top, A green. One card per choice, strike the wrong idea, never the arithmetic.
  - L0 card C: `6 × 3 = 18`. L1 why 6: "b has two: c = 0, 1, 2" and "c has two: b = 0, 1, 2" give `2 × 3 = 6`; the pair (2, 2) lights up in both lists, one copy struck.
  - L2 card E: `6 × 4 = 24`; threes list (1, 0), (1, 1), (0, 1), (1, 1) for (a, b), the second (1, 1) struck.
  - L3 card D: `5 × 4 = 20`; threes list (1, 0), (0, 1), (1, 1) and (0, 0), the last struck, ab pill "no 3" ✗.
  - L4 card B: `4 × 4 = 16`; twos list without (2, 2) (a red gap "tie missing"), threes list with (0, 0) struck.
- **variant-q**: triangle with ab 108, bc 72; L1 adds ac 216 and "How many (a, b, c)?". **try2**: `<Countdown seconds={5}>`, the variant card visible.
- **variant-a**: L0 `108 = 2² · 3³`, `72 = 2³ · 3²`. L1 `216 = 2³ · 3³`. L2 twos on the pills (ab `2 2`, bc `2 2 2`, ac `2 2 2`), ab "picky", three chips and a padlock on c.
  L3 (a, b) = (2, 0), (2, 1), (2, 2), (0, 2), (1, 2), badge "2s: 5 ways". L4 threes (ab `3 3 3`, bc `3 3`, ac `3 3 3`), bc "picky", three chips and a padlock on a. L5 the same five rows for (b, c), badge "3s: 5 ways", `5 × 5 = ?`. L6 `= 25`, chime at the END. No choice letter.
- **recap**: L0 triangle with pills "more", "fewer" (bc), "more"; padlock on a, the node opposite the "fewer" edge. L1 the two free nodes with "b", "c", "tie: count once", then `5 × 3`. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
B 16 = 4 × 4: tie forgotten for the twos, nobody has a 3 let in · C 18 = 6 × 3: tie counted twice for the twos · D 20 = 5 × 4: nobody has a 3 let in (the bank's note) · E 24 = 6 × 4: tie counted twice for both primes.

## Title and Thumb
Title "LCMs 24, 36, 72: How Many Triples? | AMC 10 Number Theory".
`ThumbFrame` chip "AMC 10 Practice", hook **"Crack the Corners"** ("Corners" red). Figure on the right, big: the clue triangle with "?" nodes (small a, b, c) and pills 24, 36, 72. No padlock, no prime chips, no choice row, no 15.

## As built (differences from the plan above)
- Prime chips beside the nodes use 3 slots each; clue numbers sit beside the pills at x 160 / 480 / 800 (small labels 48 px).
- Grid: row labels `8 2³`, `24 2³`, column labels `9 3²` etc.; boxes show counts only, the six divisors of 12 in the right panel light up per case.
- Variant: ways tables show only the two free columns, (a, b) for the 2s and (b, c) for the 3s; the `5 × 5` sum sits at x 1320.
- Pause 1 shows a small triangle top right; trap cards C / E / D / B hold the tuple lists in the card body.
- After review: `asked` shows the question's clues, choices and triangle; both pauses show the small triangle; recap keeps the more / fewer / more pills and the padlock on a; trap B tag reads "no 2s tie".
