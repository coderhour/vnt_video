# Builder brief: 2026-12-28-cubes-gap-49-times

Question `amc_practice_amc10_algebra_template:c2-058` (AMC 10, level 4). Badge "AMC 10-style · Level 4".
Prompt (verbatim): "How many ordered pairs \((x,y)\) of integers with \(x\ne y\) satisfy \(x^3-y^3=49(x-y)\)?"
Choices: A 9, B 12, C 14, **D 18** (correct, index 3), E 24. Variant (`x³ − y³ = 12(x − y)`, x ≠ y): **4**.
Parent: `2026-12-25-tilted-oval-49` (x² + xy + y² = 49). Reuse its Composition: oval, scan table, trio bars, slots.
`narration.json` and `verify.py` are the contract. 58 lines, 0-indexed inside each scene (L0 = first line). `captions` is keyed by the exact line text.
App only: `meta.json` has `"mp4": "pending"`, do not render video.mp4. Replace its `CHAPTERS` line with the chapter lines from tts.py.

## What differs from the parent
- The equation has cubes and the condition x ≠ y. New scene `sol1-factor` turns it into the parent's equation.
- `intro` (1 line), `asked` (1 line) and the hook payoff are about 8³ = 512 and 539, not 64 and 49.
- `sol1-count` starts with the check "could x equal y?".
- `sol1-square` has 4 lines (parent L3 and L4 merged). `sol2-trios` has 5 (parent L1 and L2 merged). `sol2-count` has 5 (parent L0 to L2 became two lines).
- Choice A is **9**, not 6, with a new story. Choice C (14) has a new story: the pairs with a zero. B and E are the parent's.
- Variant 12, not 27: its twist is a pair thrown out because x = y. Sign-off text differs.
- LEFTOVERS to remove from the copied code: choice 6, "64 > 49", `64 − 24 + 9`, `xy = −24`, `y = 0, ±3, ±5, ±7 → 14`, 27 / 108 / 81, trio 6, −3, −3, "Keep exploring!".

## Fixed look
- Colours: x purple `#7b61ff`, y green `#0cc281`, z amber `#e08a00`, text `#333`, traps red `#ef4343`, correct `#21c45d`. Maths ≥ 48 px, all above y ≈ 860, right edge ≤ 1880.
- **Oval** (left panel, as parent): integer grid −9…9, 40 px per unit, origin at screen (500, 480), y up, tick labels only at ±5.
  x = u − v, y = u + v, u = (7/√3) cos t, v = 7 sin t. It is `x² + xy + y² = 49`, so it first appears at sol1-factor L3, never in the question scenes.
- The oval meets the line y = x at about (4.04, 4.04), just past the grid point (4, 4). **(4, 4) is not a solution** (3 × 16 = 48): never put a dot there and don't zoom in on it.
- The 18 points: (7,0) (−7,0) (0,7) (0,−7) (7,−7) (−7,7) | (8,−3) (8,−5) (−3,8) (−5,8) (3,−8) (5,−8) (−8,3) (−8,5) | (5,3) (3,5) (−5,−3) (−3,−5).
- **Scan table** (right panel, x 960–1860, rows about 68 px): 0: 196 = 14² ✓ | 1: 193 ✗ | 2: 184 ✗ | 3: 169 = 13² ✓ | 4: 148 ✗ | 5: 121 = 11² ✓ | 6: 88 ✗ | 7: 49 = 7² ✓ | 8: 4 = 2² ✓ | 9: −47, "below 0, stop".

## Not on screen too early
- No factoring, no x² + xy + y² and no oval before sol1-factor.
- No dots before sol1-pairs L1, never all 18 before sol1-count L2. No 18, no lit D, no pair count before sol1-count L2.
- Never show that 8 works (no (8, −3), no x = −8) before sol1-pairs L1. 539 only at sol1-count L3.
- Table rows and trios appear only on their own line. Variant: the 4 pairs one by one, the count 4 only at variant-sol L4.
- Brackets always on screen: the voice's "two x plus y, squared" is (2x + y)².

## Scenes
**intro** (L0): frame 0 has the big `x³ − y³ = 49(x − y)`. A block cube with edge 8 and `8³ = 512`, then `x = 8 ?`.

**question** (L0–3): full card from L0. L1 highlights "ordered pairs", "integers" and `x ≠ y`. L2 sweeps the equation. L3 choices A–E, neutral, each lit as read.

**asked** (L0): number line −3…3, 0 and the negatives lit; then cards `(7, 0)`: `343 − 0 = 49 × 7` and `(0, 7)`: `0 − 343 = 49 × (−7)`, "≠" between the cards.

**try1** (pause, hold 5): question + choices, `<Countdown seconds={5}>`.

**sol1-factor** (chapter "Solution 1: Scan every y"; full width, one row per line)
- L0: `x³ − y³` with two empty brackets `( )( )`.
- L1: `x³ − y³ = (x − y)(x² + xy + y²)`; below it `x³ + x²y + xy²` and `− x²y − xy² − y³` in two aligned rows, the x²y and xy² pairs strike out, x³ and −y³ stay.
- L2: `(x − y)(x² + xy + y²) = 49(x − y)`; tag `x ≠ y, so x − y ≠ 0`; strike (x − y) on BOTH sides together.
- L3: `x² + xy + y² = 49`, boxed; the bare oval draws itself on the left.

**sol1-square** (oval left, rows right)
- L0: chip "fix y, find x"; one horizontal line across the oval, between grid rows, unlabelled.
- L1: `x² + xy` with y/2 circled in red, then `× 4`: `4x² + 4xy + 4y² = 196`.
- L2: `(2x + y)² = 4x² + 4xy + y²`; area square with sides 2x and y: 4x², 2xy, 2xy, y².
- L3: `4y²` as four y² tiles: one slides into the square, three stay as `3y²`; then `(2x + y)² + 3y² = 196`, boxed.

**sol1-scan** (as parent) L0: `(2x + y)² = 196 − 3y²`, left side tagged "a perfect square". L1: `(−y)² = y²`, lower half dims. L2–L7: the line jumps to each y as named, its row lands, green on a hit, grey on a miss; y = 9 passes above the oval.

**sol1-pairs** (as parent) L0: `2x + 3 = 13`, `2x + 3 = −13`. L1: `2x = 10, x = 5` and `2x = −16, x = −8`; dots (5, 3) and (−8, 3). L2: `13 − 3 = 10`, `−13 − 3 = −16`, both "even"; chips 0 & 14, 3 & 13, 5 & 11, 7 & 7, 8 & 2.

**sol1-count** (hold 1.5)
- L0: `x = y → x² + x² + x² = 3x² = 49`, crossed out; `3 × 16 = 48`, `3 × 25 = 75` as side notes. No line y = x on the oval.
- L1: list `0, ±3, ±5, ±7, ±8`, counter to 9, nine green lines on the oval.
- L2: two dots land on each line, `9 × 2 = 18` in `Answer`, chip D green, chime at the END of the line.
- L3: ring (8, −3); `8³ − (−3)³ = 512 + 27 = 539` and `49 × (8 − (−3)) = 49 × 11 = 539`.

**sol2-third** (chapter "Solution 2: A third number"; keep `x² + xy + y² = 49` pinned on top, it is "our equation")
- L0: slots x, y, z; `x + y + z = 0`. L1: `z = −(x + y)`, `z² = x² + 2xy + y²`. L2: `x² + y² + z² = 2x² + 2xy + 2y² = 2(x² + xy + y²)`. L3: `= 2 × 49 = 98`, boxed.

**sol2-trios** (chip `add to 0 · squares add to 98`; "size" = distance from 0)
- L0: one long bar matched by two short bars, `biggest = small + small`, no lengths.
- L1: `10² = 100 > 98`, 10 crossed. Then a 6 × 6 square (area 36) with p² and q² in opposite corners, p + q = 6 (draw p = 4, q = 2, label only p and q): `p² + q² ≤ 36`, so `36 + 36 = 72 < 98`; 6 and below crossed.
- L2: `98 − 49 = 49 = 0² + 7²`, `0 + 7 = 7 ✓`. L3: `98 − 64 = 34 = 5² + 3²`, `5 + 3 = 8 ✓`. L4: `98 − 81 = 17 = 4² + 1²`, `4 + 1 = 5 ≠ 9 ✗`.

**sol2-count** (hold 0.5)
- L0: the 8 bar goes one way, 5 and 3 bring it back to 0; card `8, −5, −3`. L1: flip arrow → `−8, 5, 3`; then `7, −7, 0` → flip arrow → `−7, 7, 0`, tag "same trio".
- L2: slots x, y, z with 3, 2, 1 choices, `3 × 2 × 1 = 6`. L3: `3 trios × 6 = 18`; small oval, the trios light six dots each in three colours: 8, −5, −3 gives (8,−5) (8,−3) (−5,8) (−3,8) (−5,−3) (−3,−5), its flip gives the opposite points.
- L4: method cards "Scan y" / "Third number", the second lit.

**traps** (chapter "Common traps"; choice row on top, one red card per line)
- L0, A: `(7, 0)` and `(0, 7)` in one bubble, `18 ÷ 2 = 9`. L1, B: `6 + 6 = 12`, missing card `−8, 5, 3`.
- L2, C: `(7, 0) (−7, 0) (0, 7) (0, −7)` greyed, `18 − 4 = 14`. L3, E: `4 × 6 = 24`, `7, −7, 0` and `−7, 7, 0` linked by "=".

**variant** (chapter "Your turn: a variant"): card `x³ − y³ = 12(x − y)`, `x ≠ y`, the 12 highlighted. **try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.

**variant-sol** (hold 1.5; no oval)
- L0: `x² + xy + y² = 12`, `4 × 12 = 48`, `(2x + y)² = 48 − 3y²`. L1: 0: 48 | 1: 45 | **2: 36 = 6²** | 3: 21 | **4: 0 = 0²**.
- L2: `2x + 2 = 6 → x = 2`, `2x + 2 = −6 → x = −4`; pair (2, 2) struck in red, tag "x = y", pair (−4, 2) kept.
- L3: `2x + 4 = 0 → x = −2`; pair (−2, 4). L4: flips (4, −2) and (2, −4); `2 × 2 = 4` in `Answer`, chime at the end of the line.

**recap** (chapter "Recap", hold 2): L0: `(x − y)` struck on both sides with the tag `x ≠ y`. L1: `196 − 3y² = ▢²` over the finished oval with its 18 dots.
L2: `<SignOff start={at('recap', 2, 0.1)} text="Try the variant again!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: **"512 Fits Here?"** ("Here?" red). Figure: a big block cube, edges marked 8, beside the bare equation `x³ − y³ = 49(x − y)`.
Never the factored form, the oval, dots, 18 or a choice row.

## Title choice
1. "x³ − y³ = 49(x − y): Does 8 Work? | AMC 10 Algebra" / "512 Fits Here?" ← chosen: a guess anyone can make, and it is the spoken hook
2. "Cubes on Both Sides? How Many Pairs? | AMC 10 Algebra" / "Find Them All" (runner-up; only one side has cubes)
Query test: "x^3 - y^3 = 49(x - y) integer solutions", "AMC 10 difference of cubes", "integer solutions ordered pairs": in the title or description lines 1–3.

## As built
- All reveals keyed to words.json (`wf`/`sq`). Question choices show dimmed from frame 0 and light up as read. sol1-count L0 is crossed out by a red line + X, then cleared at L1.
- sol1-factor shows the product as a 2-row term table (x· / −y·) with the four middle terms struck. sol2-count: the 3·2·1 slots and the flip rows sit right/left, the small oval and the method cards bottom right.
- Thumb: block cube (edges 8) + bare cubed equation, hook "512 Fits Here?".
