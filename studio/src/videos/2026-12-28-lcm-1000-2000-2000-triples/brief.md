# Build brief: 2026-12-28-lcm-1000-2000-2000-triples

Question `amc_practice_amc10_mixed_template:c2-007` (AMC 10, level 4). Badge "AMC 10-style · Level 4". The bank has no figure.
Prompt (verbatim): "How many ordered triples \((a,b,c)\) of positive integers satisfy \(\operatorname{lcm}(a,b)=1000\), \(\operatorname{lcm}(b,c)=2000\), and \(\operatorname{lcm}(c,a)=2000\)?"
Choices: A \(49\), B \(63\), C \(70\), D \(77\), E \(100\). **Answer C = 70** (index 2). Variant: lcm(a, b) = 500, lcm(b, c) = 100, lcm(c, a) = 500 → **35**.
Parent: `2026-12-28-lcm-24-36-72-triples` (copy its Composition: triangle, padlock, ways tables). App only: no mp4.
For the 5s, also take `Strip` / `lowStrip` from `2026-12-01-lcm-72-triples` (all three clues equal, same pattern 1 + 3 × 3).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). Captions are overridden in `narration.json`: if you reword a line, reword its `captions` key too.

## What differs from the parent
- Clues 1000, 2000, 2000; primes 2 and **5** (no 3s anywhere). The third clue is written lcm(c, a), as in this prompt.
- Twos: the picky clue is ab, so **c** is locked (parent: a), with FOUR 2s (multiple of 16, not 8). a and b reach three 2s in SEVEN ways.
- Fives: all three clues match, so NOBODY is locked: ten ways. New scene `sol1-fives` instead of the parent's `sol1-threes`.
- Solution 2 is new: no grid; start with c, two cases (`sol2-c`, `sol2-cases`). Drop the parent's `Lists`, `Grid`.
- The answer is choice **C**, not A. All traps and the variant are new (variant: a locked by the 5s, the 2s match).

## Global rules
- Twos green `#0cc281`, fives purple `#7b61ff` (the parent's threes colour). Good `#21c45d`, bad `#ef4343`, "all three" gold `#f59e0b`. Maths >= 48 px, stage above y ~ 860, rows end before x ~ 1880.
- Not on screen too early:
  - a, b and c look alike (same size, colour, "?") until `sol1-twos` L2: no lock, no hint. "c = multiple of 16" not before L3.
  - 70 as the answer, or C highlighted, not before `sol1-answer` L1 (L0 ends on `7 × 10 = ?`). The plain choice row is fine.
  - Badge "2s: 7 ways" not before `sol1-twos` L6 (L5 shows "4 ways" so far). Badge "5s: 10 ways" not before `sol1-fives` L4.
  - `sol2-cases`: 49 not before L2, 21 not before L4, 70 not before L5.
  - Variant: no factorisation or lock before `variant-a`; 35 not before L6 (L5 ends on `1 + 6`).

## Main figure: the clue triangle (left half)
A diagram, not to scale; no length or angle means anything.
- Round nodes, radius 75: **a** (480, 230), **b** (220, 690), **c** (740, 690), joined by three straight edges.
- LCM pills 130 x 70 at the edge midpoints: ab **1000** (350, 460), bc **2000** (480, 690), ca **2000** (610, 460). Four digits at 48 px are ~110 wide: let the pill grow to 150.
- In prime scenes the pill shows that prime's power (`2³`, `2⁴`, `5³`), not loose chips: four chips don't fit. The clue number stays as a 48 px label beside it: ab at (180, 460), bc at (480, 765), ca at (785, 460).
- Chip slots beside the nodes (radius 28, step 70): a (590, 190), (660, 190), (730, 190); b (150, 800), (220, 800), (290, 800); c **four** slots (635, 800), (705, 800), (775, 800), (845, 800).
- Lock = the parent's padlock on the node's edge. Chips land one whole chip at a time. A pill turns green with ✓ when its clue is met.
- Right panel x 960-1860: equations and way lists. Ways are written (a, b, c), header row `a b c`.

## Scenes
- **intro**: from frame 0 the triangle, nodes "?" with small letters, pills 1000, 2000, 2000. L1 tag "multiple of 16 = ?", the three nodes pulse in turn, equally.
- **question**: full card (text, three equations, choice row) from L0, small triangle beside it. L0 marks "ordered triples", "positive integers". L1 marks lcm(a, b) = 1000. L2 marks lcm(b, c) = 2000, then lcm(c, a) = 2000. L3 lights each choice as read, all five the same. L4 nothing new.
- **asked**: question, choices and triangle stay. L0 a side example that isn't about a, b, c: lcm(4, 6) = 12, multiples 4, 8, 12 and 6, 12. L1 three empty tick boxes, goal "How many (a, b, c)?".
- **try1**: `<Countdown seconds={5}>`, question, choices and triangle visible.
- **sol1-split**: L1 `1000 = 10 × 10 × 10`, each 10 opens into a green 2 and a purple 5, then regroup: `2·2·2 · 5·5·5 = 2³ · 5³`. L2 `2000 = 2 × 1000`, one more green 2 joins: `2·2·2·2 · 5·5·5 = 2⁴ · 5³`; columns headed 2s and 5s. L3 small example "2 2 2" next to "2 2": the LCM keeps "2 2 2".
- **sol1-twos**: pills ab `2³`, bc `2⁴`, ca `2⁴`.
  - L0 the ab pill glows, tag "picky". L1 a and b get three dashed slots each ("at most three"); a fourth chip tried on b bounces off in red.
  - L2 the bc and ca pills glow, a and b crossed as the source, four chips land on c, the padlock snaps shut on c (aha beat). L3 `2 × 2 × 2 × 2 = 16`, tag on c "multiple of 16", echo the intro guess.
  - L4 bc and ca ✓; ab still open: "needs three 2s in a or b".
  - L5 a takes three chips, b steps 0, 1, 2, 3: rows (3, 0, 4), (3, 1, 4), (3, 2, 4), (3, 3, 4), "4 ways".
  - L6 b takes three chips, a steps 0, 1, 2: rows (0, 3, 4), (1, 3, 4), (2, 3, 4), "+ 3". Then badge "2s: 7 ways". Seven rows, step 70, y 260-680.
- **sol1-fives**: purple, all three pills `5³`. No padlock on any node in this scene.
  - L0 the three pills glow together, tag "all the same". L1 a and b show two chips each: the ab pill reads `5²` in red, ✗; then they leave.
  - L2 rule chip "at most one falls short"; three chips on every node, all pills ✓, strip (3, 3, 3) in gold at (960, 230) with "1 way".
  - L3 three columns of strips "a short", "b short", "c short" at x 960, 1250, 1540 (strip 264 wide), y 380, 470, 560, the short cell 0, 1, 2: (0,3,3) (1,3,3) (2,3,3) | (3,0,3) (3,1,3) (3,2,3) | (3,3,0) (3,3,1) (3,3,2). `3 × 3 = 9`.
  - L4 `1 + 9 = 10`, badge "5s: 10 ways" beside "2s: 7 ways".
- **sol1-answer**: L0 the two badges with × between, `7 × 10 = ?`. L1 `7 × 10 = 70`, chip **C · 70**, light confetti, chime at the END.
  L2 triangle with a = 125, b = 1000, c = 16 (chips 5 5 5; 2 2 2 5 5 5; 2 2 2 2): lcm(125, 1000) = 1000 ✓, lcm(1000, 16) = 2000 ✓, lcm(16, 125) = 2000 ✓. Write factors as text beside the nodes (`5³`, `2³ · 5³`, `2⁴`): six chips don't fit.
- **sol2-c**: L0 three rows a, b, c, the c row lit "shortest list" (a and b have 16 possible values each: don't list them). L1 "divides 2000, multiple of 16". L2 `2000 = 16 × 125`, then `16 × 1, 16 × 5, 16 × 25, 16 × 125` → chips **16, 80, 400, 2000**.
- **sol2-cases**: two columns, case 1 left (x 100-920), case 2 right (x 1000-1820); the four c chips on top, the current ones lit.
  - L0 "c = 2000 = 2⁴ · 5³": lcm(b, c) = 2000 ✓, lcm(c, a) = 2000 ✓. L1 "left to do: lcm(a, b) = 1000", `2s: 7 ways`. L2 `5s: 7 ways` with the seven (a, b) pairs (3,0) (3,1) (3,2) (3,3) (0,3) (1,3) (2,3), then `7 × 7 = 49`.
  - L3 c = 16, 80, 400 = 2⁴, 2⁴ · 5, 2⁴ · 5² (tag "fewer than three 5s"); `5³` lands on BOTH a and b. L4 `2s: 7 ways`, then `3 × 7 = 21`.
  - L5 `49 + 21 = 70`, chime at the END. L6 tip card "One short list → start there. Long lists → prime by prime."
- **traps**: choice row on top, C green. One card per choice, strike the wrong idea, never the arithmetic.
  - L0 card A: `7 × 7 = 49`, a padlock on c with "5³", struck. L1 the three missed strips (3,3,0), (3,3,1), (3,3,2) light up: `7 + 3 = 10`.
  - L2 card B: `7 × 9 = 63`, the strip (3, 3, 3) in a red gap "left out". L3 card D: `7 × 11 = 77`, "10 + 1 bad case". L4 the bad strip (0, 0, 0) struck, pills `5³` ✗ ✗ ✗.
  - L5 card E: `10 × 10 = 100`, 2s pills `2³ 2⁴ 2⁴` "don't match" next to 5s pills `5³ 5³ 5³` "match".
- **variant-q**: triangle with ab 500, bc 100; L1 adds ca 500 and "How many (a, b, c)?". **try2**: `<Countdown seconds={5}>`, the variant card visible.
- **variant-a**: L0 `500 = 2² · 5³`, `100 = 2² · 5²`. L1 5s on the pills (ab `5³`, bc `5²`, ca `5³`), bc "picky", two dashed slots on b and c, three chips and a padlock on a. L2 the bc pill open, "needs two 5s in b or c".
  L3 (b, c) = (2, 0), (2, 1), (2, 2), (0, 2), (1, 2), badge "5s: 5 ways". L4 2s on the pills, all `2²`, "at most one falls short". L5 strip (2, 2, 2) "1", then (0,2,2) (1,2,2) | (2,0,2) (2,1,2) | (2,2,0) (2,2,1), `3 × 2 = 6`, `1 + 6`. L6 `= 7`, then `5 × 7 = 35`, chime at the END. No choice letter.
- **recap**: L0 triangle with pills "fewer" (ab), "more", "more"; padlock on c, the node opposite the "fewer" edge. L1 pills "same, same, same", no lock, tag "at most one short", then `7 × 10`. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
A 49 = 7 × 7: the 5s counted like the 2s, as if c were locked (the bank's note) · B 63 = 7 × 9: all-three-full left out (the bank's note) · D 77 = 7 × 11: one impossible pattern let in, e.g. nobody has a 5 · E 100 = 10 × 10: the 2s counted as if all three clues matched.

## Title and Thumb
Title "LCM 1000, 2000, 2000: Count Triples | AMC 10 Number Theory".
`ThumbFrame` chip "AMC 10 Practice", hook **"Who Are They?"** ("They?" red). Figure on the right, big: the clue triangle with "?" nodes (small a, b, c) and pills 1000, 2000, 2000. No padlock, no prime powers, no choice row, no 70.
