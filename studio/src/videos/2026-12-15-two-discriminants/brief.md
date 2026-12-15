# Builder brief: 2026-12-15-two-discriminants

Question `amc_practice_amc10_algebra_template:c2-033` (AMC 10, level 5). Answer **B, 262**. Variant answer **86**.
`verify.py` asserts every number below. 60 lines. Hook pattern: which is bigger / guess first (both-negative corner vs
both-positive corner; answer 100 vs 24, revealed in `pos` / `total`).
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (stills only to check frames).
Not a duplicate of `2026-12-15-swapped-quadratics-root` (same two swapped quadratics, but that one is a shared-root /
subtract-the-equations problem; this one is discriminant counting). Keep the visuals distinct: this video lives on the dot grid.

Title: "Two Real Roots, Twice: How Many Pairs? | AMC 10 Quadratics" (58 chars). Thumb hook: **"Which Corner Wins?"**
Pairs considered:
1. "Two Real Roots, Twice: How Many Pairs? | AMC 10 Quadratics" + "Which Corner Wins?"  <- chosen
2. "Swap b and c: Still Two Real Roots? | AMC 10 Quadratics" + "Which Corner Wins?" (too close to the sibling "Swap Two Numbers, Share a Root?")
3. "441 Pairs, Two Quadratics: Which Work? | AMC 10 Algebra" + "Think It's 272?"
4. "Both Negative or Both Positive? | AMC 10 Algebra" + "Count the Grid" (no search words for the actual topic)
5. "x²+bx+c and x²+cx+b: Two Roots Each | AMC 10 Algebra" + "Think It's 344?" (formula titles read badly in a feed)
Why 1 beat 2: same promise, but it doesn't collide with the sibling's "Swap" title and carries "real roots" + "quadratics"
for the queries "AMC 10 two real roots count pairs" / "both quadratics two distinct real roots"; thumb shares no word with it.

## Global rules
- Main figure everywhere: the **(b, c) dot grid**, 21 × 21 dots, b across (left = −10, right = 10), c up (bottom = −10,
  top = 10; maths y-up, so screen y = 460 − 36·c). Suggested: centre (0,0) at screen (520, 460), spacing 36 px → grid spans
  x 160..880, y 100..820 (above the caption zone). Axes b and c drawn through (0,0), labels "b" right end, "c" top, ticks
  −10, −5, 5, 10 at ≥ 48 px only if they fit; otherwise label only ±10. Right panel x 960..1880 for rules, tables, sums.
- Colour per region (keep for the whole video): both negative = purple `#7b61ff` (bottom-left), zero lines = teal/primary
  `#0cc281`, mixed corners = amber, both positive = green `#21c45d` (top-right). Working dots fill solid; failing dots grey
  outline; in Solution 2 misses turn red `#ef4343`.
- Never show **262** or highlight choice B before `total` line 3 ("That's two hundred sixty-two"). Never show the region
  counts 100 / 24 before they are said (100 at `neg` line 2, 24 at `pos` line 6). The intro grid must not light up working dots.
- Never show 86 before `variant-ans` line 3.
- Curves: c = b²/4 (opens up, through (0,0), (±2,1), (±4,4), (±6,9), leaves the grid at b ≈ ±6.3) and its mirror b = c²/4
  (opens right). Dots EXACTLY on a curve are misses (rule needs "greater than"): (0,0), (±2,1), (±4,4), (±6,9) on the first;
  mirrors on the second. Draw dots on top of the curve so it is visible they sit on it, and colour them as misses.
- Spoken "b squared is greater than four c" ↔ on screen `b^2 > 4c`; "k squared over four" ↔ `\dfrac{k^2}{4}`;
  "nine fourths" ↔ `\dfrac{9}{4}`; "six and a quarter" ↔ `\dfrac{25}{4} = 6\tfrac14` (never 6.25 spoken).

## Scenes
- **intro** (L0–1): from frame 0: both equations top-right (`x^2+bx+c=0`, `x^2+cx+b=0`) and the empty dot grid. L0: tint the
  bottom-left (both negative) 10×10 block purple and the top-right 10×10 block green, a big "?" on each, label chips
  "both negative" / "both positive". L1: "Guess now" pill. No counts, no working dots.
- **question** (L0 name line; L1–6): full question card (prompt text + both equations) with the grid shrunk to the left;
  choices row A 242, B 262, C 272, D 302, E 344 appears on L5–6 (KaTeX ≥ 48 px). Card fully up by ~8 s.
- **asked** (L0–1): L0 "21 values each" under each axis, `21 × 21 = 441`. L1 two small chips: "(−1, 2) ≠ (2, −1)" (order
  matters) and "two DIFFERENT real roots, both equations".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **setup** (L0–3): right panel. L0 "discriminant > 0". L1 `b^2 - 4c > 0`. L2 morph to **Rule 1: `b^2 > 4c`**. L3 **Rule 2:
  `c^2 > 4b`** (swap letters animated: b↔c). Keep both rules pinned in the top-right corner for all of Solution 1.
- **neg** (L0–1): L0 highlight the bottom-left block; next to Rule 1 show "4c < 0 ≤ b²", Rule 2 "4b < 0 ≤ c²" (green checks).
  L1 fill all 100 dots purple, row by row (one sweep, not pop-all), counter `10 × 10 = 100`.
- **zero** (L0–2): L0 highlight the b = 0 column (the vertical axis): `0 > 4c ⇒ c < 0`; dots below 0 fill teal, dots above 0
  grey. L1 Rule 2 `c^2 > 0 ✓` → "10". L2 c = 0 row (the horizontal axis): its left half fills teal, "+10"; then point at
  (0,0): ring it red, "0 > 0? ✗". Running sum `100 + 20`.
- **mixed** (L0–8): corner b < 0, c > 0 (top-left). L0 Rule 2 gets a check "c² > 0 > 4b". L1 relabel b = −k, Rule 1 becomes
  `k^2 > 4c`. L2 `c < \dfrac{k^2}{4}`. Then a table on the right: columns k = 1..10, limit k²/4, count:
  k=1: 1/4 → 0; k=2: 1 → 0; k=3: 9/4 → 2; k=4: 4 → 3; k=5: 25/4 → 6; k=6: 9 → 8; k=7..10: 49/4, 16, 81/4, 25 → 10 each.
  On the grid, column b = −k fills its working dots (c from 1 up to below the limit) as each row of the table is said:
  L3 k=1,2 (no dots), L4 k=3 (c=1,2) and k=4 (c=1,2,3), L5 k=5 (c=1..6) and k=6 (c=1..8), L6 k=7..10 all ten.
  The filled shape is a staircase hugging the parabola c = b²/4 (draw that curve faintly here, it pays off in Solution 2).
  L7 sum row `2 + 3 + 6 + 8 + 40 = 59` (40 = 4 × 10, show it). L8 mirror: the filled staircase flips across the diagonal
  b = c into the bottom-right corner, "+59".
- **pos** (L0–5): top-right corner. On the right panel use words, not letters: L0 "small² > 4 × big". L1 chain
  "4 × big ≥ 4 × small ⇒ small² > 4 × small". L2 "small ≥ 5": grey out rows/columns 1–4 in the corner (they can never work).
  L3 "big² ≥ small² > 4 × big ≥ 4 × small ✓" for the bigger number's rule. L4–5 table small | big | ordered pairs:
  5 | 5, 6 | 3; 6 | 6, 7, 8 | 5; 7 | 7–10 | 7; 8 | 8–10 | 5; 9 | 9, 10 | 3; 10 | 10 | 1. Fill the 24 grid dots (a thin
  arrowhead along the diagonal: (5,5),(5,6),(6,5),(6,6),(6,7),(7,6),(6,8),(8,6),(7,7)…(10,10)) as the rows are said.
  "3 ordered pairs" for small 5 = (5,5), (5,6), (6,5): show them. L5 total chip "24".
- **total** (L0–2): L0 side-by-side chips purple "both negative 100" vs green "both positive 24" (the hook answer; a small
  bounce on 100). L1 sum row `100 + 20 + 59 + 59 + 24`. L2 `= 262`, choice B turns green with chime at the END of the line.
- **sol2** (L0–7): fresh grid, all dots grey. L0 `441 − misses`. L1 draw c = b²/4 solid; dots on or above it turn red
  (include the on-curve dots, ring one of them, e.g. (4,4), with "16 = 16, not >"). L2 column counts appear above/below
  each column: centre column 11, then 10, 10, 8, 7, 4, 2 on each side (b = ±1..±6), 0 beyond. L3 `11 + 2 × 41 = 93`
  (show `10+10+8+7+4+2 = 41`). L4 draw the mirror curve b = c²/4, its 93 misses red; L4 second half: the 7 dots inside both
  bowls glow (overlap near the origin): (0,0), (1,1), (2,2), (3,3), (4,4), (1,2), (2,1). L5 `93 + 93 − 7 = 179`.
  L6 `441 − 179 = 262` (OK to show 262 now). L7 two small cards: "sign cases: fast by hand" / "curves: double check".
- **traps** (L0–5): one red trap card per choice, each with its sum:
  A 242: `262 − 20 = 242` (the two teal zero rows dim). C 272: `262 + 10 = 272`, the 10 extra dots where a discriminant is
  exactly 0, drawn ringed on the grid: (−6,9), (−4,4), (−2,1), (0,0), (1,−2), (4,−4), (4,4), (6,9), (9,−6), (9,6); example
  `(4,4): 4^2 - 4\cdot4 = 0` → one repeated root. E 344: `100 + 20 + 100 + 100 + 24 = 344`; counterexample
  `(−1, 10): 1 > 40 ✗`. D 302: `302 − 262 = 40`, "every region counted" (show the five region chips 100, 20, 59, 59, 24 with
  checks).
- **variant** (L0): grid shrinks to 13 × 13 (−6..6), question text "b, c from −6 to 6". **try2**: pause card, Countdown 5.
- **variant-ans** (L0–2): L0 purple block `6 × 6 = 36`, zero rows `6 + 6 = 12`. L1 table k=1..6: 0, 0, 2, 3, 6, 6 → `17`,
  "× 2". L2 positive corner: dots (5,5), (5,6), (6,5), (6,6) → 4; `36 + 12 + 34 + 4 = 86` (answer chip, chime at line end).
- **recap** (L0–1): L0 card with the two rules `b^2 > 4c`, `c^2 > 4b` and "split by signs" over the coloured grid thumbnail.
  L1 "some cases come free; count the rest" then `<SignOff start={at(scene, 1, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`)
Chip "AMC 10 Practice"; hook at 96 px: **"Which Corner Wins?"** (the word "Wins?" may be in secondary purple). Figure: the
21 × 21 dot grid big on the right, bottom-left 10×10 block tinted purple and top-right 10×10 block tinted green, each with a
big "?" (no counts, no working dots lit, no 262). Small KaTeX pair `x^2+bx+c` / `x^2+cx+b` under the hook is OK (≤ 2 rows).
Check at scale 0.25.
