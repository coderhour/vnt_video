# Builder brief: 2026-12-25-after-three-four-five

Question: `amc_practice_amc10_mixed_template:c1-817` (AMC 10-style, level 4). **Answer C = 4.** Choices A 2, B 3, C 4, D 5, E 6.
Prompt: The legs of a right triangle are consecutive positive integers, and its hypotenuse is also an integer less than 1000. How many such triangles are there?
Core trick: consecutive-leg Pythagorean triples: the two gaps p and p + 1 are a perfect square x² and a doubled square 2y², and each pair (x, y) leads to the next, (x + 2y, x + y).
The four triangles: 3-4-5, 20-21-29, 119-120-169, 696-697-985 (next: hypotenuse 5741).
Variant: for how many positive integers p < 2000 is 1 + 2 + … + p a perfect square? **5** (p = 1, 8, 49, 288, 1681; next 9800).
Hook pattern: guess first ("dozens, or just a few?"). Sign-off: "Keep exploring!". Chip "AMC 10-style". App-first: `mp4: pending`, no mp4 render.
`caption_digits: true`, with a few `captions` overrides keyed by the exact line text: if a line is reworded, move its override too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py. Re-run `verify.py` after any reword.

## Main figure: overlapping squares (one component, maths coordinates, y UP)
Drawn with the proportions 20 : 21 : 29, but **labelled only with letters** (these numbers would give away the second triangle). Scale 20 px per unit, so the big square is 580 px; keep it above y = 860.
- Big square (grey outline): (0,0) to (29,29).
- Short leg's square (green, translucent): (0,0) to (20,20), bottom-left corner.
- Long leg's square (violet, translucent): (8,8) to (29,29), top-right corner.
- Overlap (deeper colour): (8,8) to (20,20), side k.
- Empty corners (amber hatch): top-left x 0–8, y 20–29 (p wide, p + 1 tall); bottom-right x 20–29, y 0–8 (p + 1 wide, p tall).
- Along the bottom edge the big side splits into p (0–8), k (8–20), p + 1 (20–29). That is the source of "hypotenuse = p + k + (p + 1)" and "short leg = p + k".
Test figure for 3-4-5: same component with a = 3, b = 4, c = 5: green (0,0)–(3,3), violet (1,1)–(5,5), overlap (1,1)–(3,3), corners 1 × 2 and 2 × 1. Show unit grid lines on it.
Small triangle for intro / question: legs 3 and 4, hypotenuse 5, right angle marked. The question's generic triangle is labelled "n", "n + 1", "integer < 1000" and is not drawn to any particular triple.
Colours all through: p green-grey/amber corners, k deep overlap colour, perfect squares x² green, doubled squares 2y² violet, traps red.

## Never show early
- 4 as the answer: no green choice mark and no "4 triangles" before `sol1-build` L6. The hit counter may reach 4 at `sol1-hunt` L7.
- 20-21-29, 119-120-169, 696-697-985: each only on its own line in `sol1-build`. The main figure never carries its numbers.
- The pair 49, 50 and the pair 288, 289 not marked as hits before their `sol1-hunt` lines (8, 9 is shown as an example in `sol1-neighbors` L6).
- 5741 not before `sol2-why` L4. In `sol2-ladder` the row (41, 29) stays hidden until `sol2-why` L3.
- Variant: 1681 as a value of p, 9800 and the count 5 only on their own lines in `variant-sol` (1681 and 1682 do appear earlier as x² and 2y² in `sol2-why` L3–L4). Pause cards show no working.

## Scenes (L1 = first line)
**intro**: 3-4-5 triangle on screen from frame 0, legs 3 and 4 labelled. L1 legs pulse, tag "neighbors". L2 "Dozens?" and "Just a few?" as two big cards.

**question**: full prompt card and choice row from L1; generic triangle beside it. L1 legs "n", "n + 1". L2 hypotenuse "integer < 1000". L3 "How many" marked.

**asked**: L1 small name moment, no wordmark. L2 3 and 4 as neighbor ticks on a number line, "1 apart"; goal chip "all of them, hypotenuse < 1000".

**try1**: `<Countdown seconds={5}>`, question and choices visible.

**sol1-squares** (main figure): L1 a triangle whose sides are labelled short leg, long leg, hypotenuse; the empty big square draws on the hypotenuse length. L2 green square slides into the bottom-left corner, violet into the top-right. L3 row "short² + long² = big²". L4 the overlap pulses, then the two empty corners. L5 row "overlap = corner + corner"; the overlap ("counted twice") and the corners ("missed") are linked.

**sol1-gaps**: L1 "p" on the short side of both corners. L2 "p + 1" on the long side, with a tiny note "gap to long leg = p, gap to short leg = p + 1". L3 "k" on the overlap, row `k² = 2 · p(p + 1)`. L4 swap to the 3-4-5 test figure (unit grid): corners 1 × 2, overlap 2 × 2. L5 "4 = 2 + 2 ✓".

**sol1-neighbors**: rows on the right, main figure small on the left. L1 `k² = 2 · p(p + 1)` → "k is even" → `k = 2m`. L2 `4m² = 2p(p + 1)`, then `2m² = p(p + 1)` (keep both rows). L3 two tiles "p" and "p + 1", between them "no shared prime". Tiny reason: "a shared factor would also divide their difference, 1". L4 example `m² = 6² = 2·2·3·3`: the 3s move together to one tile; the 2s move together to the other. L5 the extra 2 joins the 2s on the even tile; tiles become "x²" and "2y²", caption tag "in either order". L6 the tiles read 9 = 3² and 8 = 2 · 2² (order on screen 8, 9). 8 · 9 = 72 = 2 · 6², matching L4's example.

**sol1-hunt**: L1 header "2y² next to x²?". L2 bottom edge of the main figure splits: `hypotenuse = p + k + (p + 1)`. L3 `k² = 2p(p + 1) > p²`, so `k > p`; `3p < hypotenuse < 1000`; `p ≤ 333`. L4 `2 · 13² = 338 ✕` with "p would be at least 337". L5–L7 table of 12 rows in two columns of 6, three cells each (2y², nearest perfect square, hit or miss); row for y = 1…12:
2 / 1 ✓, 8 / 9 ✓, 18 / 16, 32 / 36, 50 / 49 ✓, 72 / 64, 98 / 100, 128 / 121, 162 / 169, 200 / 196, 242 / 256 (225 is 17 away, 256 is 14 away), 288 / 289 ✓.
L5 all twelve 2y² values appear, then rows 1 and 2 light green. L6 rows 3 and 4 grey, row 5 green. L7 rows 6–11 grey one after another, row 12 green. Counter "hits: 1…4" steps with them.

**sol1-build**: table, one row per line: neighbors | k | legs | hypotenuse. L1 empty table, header formulas `short leg = p + k`, `long leg = short + 1`, `hypotenuse = p + k + (p + 1)`, `k² = 2p(p + 1)`.
L2 1, 2 | k² = 4, k = 2 | 3, 4 | 5. L3 8, 9 | k² = 144, k = 12 | 20, 21 | 29. L4 49, 50 | k² = 4900, k = 70 | 119, 120 | 169. L5 288, 289 | k² = 166464, k = 408 | 696, 697 | 985.
L6 "985 < 1000 ✓", `Answer` badge "C · 4", chime at line end (the strong beat).

**sol2-ladder**: table x | y | x² | 2y²: (1,1) 1, 2; (3,2) 9, 8; (7,5) 49, 50; (17,12) 289, 288. L1 rows appear. L2 arrows on row 3 → row 4: "new y = x + y", 7 + 5 = 12. L3 "new x = x + 2y", 7 + 5 + 5 = 17. The y arrows light all the way down the table after L3.

**sol2-why**: L1 three rows, kept on screen: `(x + 2y)² − 2(x + y)²`, `= x² + 4xy + 4y² − 2x² − 4xy − 2y²`, `= −(x² − 2y²)`; then the gap column of the table: −1, +1, −1, +1. L2 backward arrows up the table: "old y = x − y", "old x = 2y − x", 17, 12 → 7, 5 → 3, 2 → 1, 1; small note "for y ≥ 2, x is between y and 2y, so both stay positive". L3 new row (41, 29): 1681, 1682. L4 `k = 2xy = 2378`, `1681 + 2378 + 1682 = 5741 > 1000 ✕`; tick next to "4". L5 two small cards: "Hunt: small limit" / "Ladder: huge limit".

**traps**: one red card per choice.
L1 B: 5, 29, 169 kept, 985 left out with "985 < 1000 too!" (this story is from the bank). L2 A: only 3-4-5 and 20-21-29, "119-120-169 and 696-697-985 missing". L3 D: `0² + 1² = 1²` and a segment of length 1 labelled "flat: no triangle, and 0 is not positive"; "4 + 1 = 5". L4 E: "4 + flat one + 5741 = 6 counted", 5741 struck red.
A, D and E on screen are worded "what you'd get if…".

**variant**: card "For how many positive integers p < 2000 is 1 + 2 + 3 + … + p a perfect square?" L1 a dot staircase 1, 2, 3, … growing, top row labelled p (do not stop on 8 rows: 36 is an answer). L2 "perfect square" and "p < 2000" marked.
**try2**: `<Countdown seconds={5}>`, variant card visible.
**variant-sol**: L1 `p(p + 1)/2 = m²`, then `p(p + 1) = 2m²`. L2 the ladder's four neighbor pairs, smaller number of each circled: 1, 8, 49, 288; sums 1 = 1², 36 = 6², 1225 = 35², 41616 = 204². L3 row (41, 29): 41² = 1681, 2 · 29² = 1682; p = 1681 circled. L4 row (99, 70): 9801, 9800, "p = 9800 ✕"; badge "5", chime at line end.

**recap**: L1 four rungs of a ladder with 5, 29, 169, 985, a limit line "1000" above them, 5741 over the line. L2 backward arrows to the bottom rung, "nothing hides off the ladder ✓". L3 `<SignOff text="Keep exploring!">`.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook: "Dozens or / a Few?" at 96 px, "a Few?" in red. Figure, big on the right: the 3-4-5 triangle solid with its three labels, and behind it a larger pale right triangle with a big "?" on the hypotenuse. No other numbers.

## Title + thumb pairs considered
1. "What Comes After 3-4-5? | AMC 10 Pythagorean Triples" + "Dozens or a Few?" (chosen: a famous triangle plus an open question, and the title holds the search words)
2. "Legs 1 Apart: Not Just 3-4-5 | AMC 10 Right Triangles" + "Who's Next?" (runner-up: tells more of the rule, but asks nothing)
3. "Neighbor Legs Under 1000 | AMC 10 Number Theory" + "3, 4, 5… Then?" (needs the question read first)
4. "The Next 3-4-5 Triangle | AMC 10 Pythagorean Triples" + "How Many More?" (points at one triangle, not the count)
5. "Squares That Almost Double | AMC 10 Number Theory" + "Off by One!" (gives away the method)
Query test: "AMC 10 Pythagorean triples problem", "Pythagorean triples with consecutive legs", "right triangle consecutive integers": covered by the title and the first description lines.
