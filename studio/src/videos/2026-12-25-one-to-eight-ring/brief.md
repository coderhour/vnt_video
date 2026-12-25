# Builder brief: 2026-12-25-one-to-eight-ring

Question id: `amc_practice_amc10_mock_test_template:c2-061` (AMC 10, level 4, no bank figure)
Prompt: The numbers \(1,2,\dots,8\) are placed around a circle in some order. What is the largest possible value of the sum of the products of neighboring numbers (eight products in all)?
Choices: A 176, B 189, C 190, **D 191 (correct)**, E 192.
Core trick: big next to big; squeezing k between neighbors x and y changes the sum by k² − (x−k)(y−k), so grow the ring 8, 7, 6 downwards.
Solution 1: grow the ring, 146 → 169 → 183 → 190 → 192 → 191. Each step is the best possible for any ring of the bigger numbers, so this is a full proof.
Solution 2: total = 204 − ½ Σ gap²; the eight gaps add to at least 14, so Σ gap² ≥ 26 and the total ≤ 191.
Variant: 1 to 7 → **129**.

Hook pattern: **trap-first** (assigned): plain order gives 176. Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />` (line 3 of `recap`).
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py.
`verify.py` asserts every number and figure coordinate here (`-v` prints all captions). `captions` overrides are keyed by the exact line: if a line is reworded, move its key too.

## The ring figure (one helper, used everywhere)
Screen pixels, y down. Center (470, 440), R = 250. For a ring of n numbers, number i (from 0, clockwise, the first at the top) sits at angle t = 360°·i/n:
x = 470 + 250 sin t, y = 440 − 250 cos t. Number circles have radius 46, digits 56 px bold.
- Neighbors are joined by straight edges (a polygon). Never draw any other chord: an edge MEANS a product.
- The product label sits outside its edge's midpoint: angle t + 180°/n, distance 250·cos(180°/n) + 62 from the center, 48 px, in a box at most 72 × 52. No label touches a circle for n = 3 to 8.
- The running total stands in the middle of the ring, about 80 px ("?" when unknown). For n = 3 the triangle is tight there: use about 64 px.
- When a newcomer enters, its edge breaks at the middle, the old numbers slide ALONG the circle to their new even spacing, and the newcomer pops into its spot. Hide product labels while numbers move.

Rings, clockwise from the top:
| n | ring | total |
|---|---|---|
| plain | 1 2 3 4 5 6 7 8 | 176 (2, 6, 12, 20, 30, 42, 56, and 8 for 8×1) |
| 3 | 8 7 6 | 146 (56, 42, 48) |
| 4 | 8 7 5 6 | 169 (56, 35, 30, 48) |
| 5 | 8 7 5 4 6 | 183 |
| 6 | 8 7 5 3 4 6 | 190 |
| 7 | 8 7 5 3 2 4 6 | 192 |
| 8 | 8 7 5 3 1 2 4 6 | 191 (56, 35, 15, 3, 2, 8, 24, 48) |

Colors: numbers neutral (white fill, dark digit), the newcomer purple #7b61ff, gains green, the lost product grey and struck. Red #ef4343 only for traps. Working panel on the right, x ≈ 980–1860, y 150–840. All maths ≥ 48 px.

## Never show X before line Y (lines count from 1 in each scene)
- 191 as an answer, or choice D highlighted: not before `sol1-fill` line 7. Before that it is only one of the five plain choices.
- No good ring order (7 or 6 next to 8) before `sol1-start` line 3. The intro, question and try1 show the plain ring or empty circles only.
- 169, 183, 190, 192: each only when its line in `sol1-fill` says it. The running total must jump, not count through values.
- "k² − 2" or "newcomer² − 2": not before `sol1-why` line 7.
- 204: not before `sol2-ring` line 2. 14, 26, 13: only on lines 4, 6 and 6 of `sol2-ring`.
- 129 and the filled variant ring: only in `variant-sol`; the total 129 only on its line 4. No choices exist for the variant.

## Scenes
- **intro**: plain ring from frame 0 with its eight edges. Line 1: the product labels light up quickly around the ring, "176" lands in the middle. Line 2: 176 shakes and turns red with "biggest?" struck through beside it.
- **question**: the full question card on the right, complete from the start. Left: a ring of eight EMPTY circles, "?" in the middle. Line 1: number chips 1–8 wait in a row on the right, under the card. Line 2: edges glow one after another ("neighbor × neighbor"). Line 3: "largest sum = ?". Line 4: the choices row A–E, all plain.
- **asked**: the plain ring again, no total. Line 2: one circle glows with its two edges, then the edge joining 8 back to 1 glows and "8 products" appears. Line 3: two goal pills: "biggest total" and "why nothing beats it".
- **try1**: question and choices stay, ring of empty circles; `<Countdown seconds={5}>`.
- **sol1-start**: line 1: strategy pill "Grow the ring: big → small". Line 2: a small example ring in any mixed order that is NOT the best one (use 4 1 7 3 8 2 5 6, no total and no products shown) loses 1, 2, 3, 4, 5 in turn and closes up each time. Line 3: what is left is redrawn as 8 7 6. Line 4: labels 56, 42, 48, then the row "56 + 42 + 48 = 146" and 146 in the middle.
- **sol1-squeeze**: ring 8 7 6. Line 1: a purple 5 hovers under the bottom edge (between 7 and 6). Line 2: that edge breaks; row "lose 7 × 6 = 42". Line 3: the 5 drops in, two green edges; row "gain 7 × 5 + 5 × 6 = 35 + 30 = 65". Line 4: row "65 − 42 = +23". Line 5: a three-row table, "between 7 and 6: +23 ✓", "between 8 and 6: 40 + 30 − 48 = +22", "between 8 and 7: 40 + 35 − 56 = +19". The table shows its own working; the ring itself stays 8 7 5 6.
- **sol1-why** (the aha; the one strong motion beat): the ring fades out or shrinks to a corner; the rectangle takes the stage. Scale 80 px per unit: 7 wide × 6 high = 560 × 480, at x 200–760, y 230–710, with a light unit grid; "7" along the bottom, "6" on the left side.
  - Line 1: pills "+23 ✓ (7 and 6)", "+22", "+19".
  - Line 2: the rectangle outline draws, "7 × 6 lost". Then a green strip 7 wide × 5 high fills the BOTTOM (x 200–760, y 310–710), tag "7 × 5". Then a purple strip 5 wide × 6 high fills the LEFT (x 200–600, y 230–710), tag "5 × 6".
  - Line 3: the uncovered corner at the TOP RIGHT blinks: 2 wide × 1 high (x 600–760, y 230–310). Then the overlap, 5 × 5 at the BOTTOM LEFT (x 200–600, y 310–710), pulses with "covered twice".
  - Line 4: right panel: "change = 5 × 5 − 2 × 1", then "= 25 − 2 = 23".
  - Line 5: the corner's sides get labels "7 − 5 = 2" (above it) and "6 − 5 = 1" (to its right).
  - Line 6: number line 5, 6, 7, 8 on the right: 6 is 1 away, 7 is 2 away, 8 is 3 away; the first two glow. Small row "smallest corner = 2 × 1 = 2".
  - Line 7: rule card "best change = newcomer² − 2".
- **sol1-fill**: ring on the left, a ledger on the right that gains one row per newcomer (columns: newcomer, newcomer² − 2, total).
  - Line 1: ring 8 7 5 6, ledger starts "start: 146", "5: 25 − 2 = +23 → 169". The 5–6 edge glows and the 4 waits there.
  - Line 2: the 4 drops in; "4: 16 − 2 = +14 → 183".
  - Line 3: on the ring, 5 beside 6 and then 4 beside 5 flash as pairs; the 5–4 edge glows as "next spot".
  - Line 4: the 3 drops in; "3: 9 − 2 = +7 → 190".
  - Line 5: the 2 drops in; "2: 4 − 2 = +2 → 192".
  - Line 6: the 1 drops in; "1: 1 − 2 = −1", the −1 in red.
  - Line 7: total 191, answer badge D, all eight product labels around the ring as a check: "56 + 35 + 15 + 3 + 2 + 8 + 24 + 48 = 191". Chime at the end of the line.
- **sol2-pair**: two circles 8 and 6 joined by an edge. Line 1: a bracket "gap" between them, no number yet. Line 2: "8² = 64", "6² = 36", "(64 + 36) ÷ 2 = 50". Line 3: "gap = 2", "2² ÷ 2 = 2", "50 − 2 = 48 = 8 × 6 ✓". Line 4: "(a − b)² = a² + b² − 2ab", then below it "ab = (a² + b²)/2 − (a − b)²/2" (use \dfrac).
- **sol2-ring**: finished ring 8 7 5 3 1 2 4 6 on the left.
  - Line 1: one circle glows and sends "½ of its square" along each of its two edges; "½ + ½ = 1 whole square".
  - Line 2: "1 + 4 + 9 + 16 + 25 + 36 + 49 + 64 = 204".
  - Line 3: "total = 204 − ½ × (all gap² added)".
  - Line 4: a dot walks 1 → 3 → 5 → 7 → 8 down the left side of the panel's little staircase and back 8 → 6 → 4 → 2 → 1; "at least 7 up + at least 7 down = at least 14". Small note "longer trips only cost more".
  - Line 5: compare "1² + 3² = 10" with "2² + 2² = 8" (same sum of 4). Then the eight gaps on the ring's edges, replacing the product labels: 1, 2, 2, 2, 1, 2, 2, 2.
  - Line 6: "6 × 4 + 2 × 1 = 26", "26 ÷ 2 = 13".
  - Line 7: "204 − 13 = 191 ✓", soft chime. Line 8: pill "Double-check an order: count the gaps".
- **traps** (ring on the left, one red card per line on the right):
  - A: plain ring; the edge 8–1 red with "8 × 1 = 8". Card "2 + 6 + 12 + 20 + 30 + 42 + 56 + 8 = 176".
  - B: best ring with the 1–2 edge missing. Card "191 − 1 × 2 = 189".
  - C: ring 8 7 5 3 2 1 4 6, the 2 and 1 marked as swapped. Card "56 + 35 + 15 + 6 + 2 + 4 + 24 + 48 = 190".
  - E: ring 8 7 5 3 2 4 6 (n = 7), the 1 waiting outside. Card "56 + 35 + 15 + 6 + 8 + 24 + 48 = 192", tag "7 numbers, not 8".
- **variant / try2**: a ring of seven EMPTY circles, chips 1–7, question text "Numbers 1 to 7 around a circle. Largest sum of the 7 neighbor products?" Countdown 5 in try2.
- **variant-sol**: ring grows 7 6 5 → 7 6 4 5 → 7 6 4 3 5 → 7 6 4 2 3 5 → 7 6 4 2 1 3 5 (clockwise from the top), with the same ledger: 107, "+14 → 121", "+7 → 128", "+2 → 130", "−1 → 129". Line 3 covers two newcomers, 3 then 2. Line 4: badge 129, chime at line end; small check "42 + 24 + 8 + 2 + 3 + 15 + 35 = 129".
- **recap**: line 1: finished ring of eight, circle size growing with the number (radius 34 to 58) so big sits beside big. Line 2: replay the growth fast, rule card "newcomer² − 2". Line 3: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice". Hook: **"Plain order? Nope!"** ("Nope!" in red #ef4343). Figure: the plain ring 1 to 8 in order, big, with its edges, the 8–1 edge thick red and a "?" in the middle. No product labels, no 176, no 191, no choices.

Title / thumb pairs considered:
1. "1 to 8 in a Circle: It's Not 176! | AMC 10 Algebra" / "Plain order? Nope!" (chosen)
2. "Who Sits Beside the 8? | AMC 10 Algebra Problem" / "Not the 1!"
3. "Eight Numbers, Eight Products: How Big? | AMC 10 Algebra" / "Think it's 192?"
4. "Squeeze In the 5: Which Spot? | AMC 10 Algebra" / "Lose 42, gain?"
5. "Biggest Circle of Products? | AMC 10 Algebra" / "1 to 8, mixed up"
Pair 1 beats pair 2: the whole puzzle and its real trap (choice A) read alone in 33 characters, and the thumb adds why it fails. The search words "largest sum", "products of neighboring numbers" and "rearrangement inequality" sit in the description.
