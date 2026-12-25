# Builder brief: 2026-12-25-tilted-oval-49

Question `amc_practice_amc10_algebra_template:c6-092` (AMC 10, level 4).
Prompt: How many ordered pairs of integers \((x,y)\) satisfy \(x^2+xy+y^2=49\)?
Choices: A 6, B 12, C 14, **D 18** (correct), E 24. Variant (= 27): **6**.
Core trick: 4 × the equation is (2x + y)² + 3y² = 196, so 196 − 3y² must be a perfect square. Second way: with z = −(x + y), three numbers add to 0 and their squares add to 98.
Hook pattern: **guess first** (as assigned: "can one of them be 8?", 64 against 49), paid off at sol1-count L2–L3. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. Replace its `CHAPTERS` line with the chapter lines from tts.py.
`verify.py` asserts every number below. 60 lines, numbered L0, L1… inside each scene. `caption_digits: true`; `captions` is keyed by the exact line text, so if a line is reworded, move its key.
Nearest video, not a duplicate: `2026-12-22-hidden-square-lock` (x² − 4xy + 5y² = 425, positive pairs, no figure). Here negatives and zero count, and the second way (three numbers adding to 0) is new.
Keep it looking different: lead with the oval, not a lock.

## Fixed look
- Colours: x purple `#7b61ff`, y green `#0cc281`, z amber `#e08a00`, text `#333`, traps red `#ef4343`, correct `#21c45d`. Maths ≥ 48 px, everything above y ≈ 860, right edge ≤ 1880.
- **Oval figure** (left panel): grid of integer points −9…9 both ways, 40 px per unit, origin at screen (500, 480), y up, equal scales (so x 140–860, y 120–840). Axes x and y, tick labels only at ±5.
  Draw the curve from the formula: x = u − v, y = u + v gives 3u² + v² = 49, so u = (7/√3) cos t, v = 7 sin t. It leans along the line y = −x (long way, tips (7, −7) and (−7, 7)) and reaches ±14/√3 ≈ ±8.08 in x and in y.
  It is a tilted oval, not a circle: never draw it upright.
- The 18 points: (7,0) (−7,0) (0,7) (0,−7) (7,−7) (−7,7) | (8,−3) (8,−5) (−3,8) (−5,8) (3,−8) (5,−8) (−8,3) (−8,5) | (5,3) (3,5) (−5,−3) (−3,−5).
- **Scan table** (right panel, x 960–1860): rows y = 0…9, about 68 px each, columns `y`, `196 − 3y²`, verdict.
  0: 196 = 14² ✓ | 1: 193 ✗ | 2: 184 ✗ | 3: 169 = 13² ✓ | 4: 148 ✗ | 5: 121 = 11² ✓ | 6: 88 ✗ | 7: 49 = 7² ✓ | 8: 4 = 2² ✓ | 9: −47, "below 0, stop".

## Global rules
- No dots on the oval before sol1-pairs, and never all 18 before sol1-count L1. No "18", no lit choice D, no count of pairs before sol1-count L1.
- Never show that 8 works (no (8, −3), no x = −8, no line x = 8 on the oval) before sol1-pairs L1; in the intro the 8 is only a question.
- Table rows appear only on their own line; no "5 hits" counter. Trios appear only on their lines. Nothing of the variant's 6 before variant-sol L4.
- Brackets always on screen: the voice's "two x plus y, squared" is (2x + y)².
- The scan line steps from one whole y to the next (a jump, no labelled in-between position).

## Scenes
**intro** (L0–1): frame 0 has the big equation `x² + xy + y² = 49` above the bare tilted oval (no dots). L1: tiles `8² = 64` (red) and `49` side by side, `64 > 49`, then `x = 8 ?` with a "?".

**question** (L0–3): full question card with the figure from L0. L1: highlight "ordered pairs of integers". L2: sweep the equation. L3: choice row A–E, neutral, each lit as read.

**asked** (L0–1): L0: number line −3…3 with 0 and the negatives lit. L1: cards `(7, 0)`: `49 + 0 + 0 = 49` and `(0, 7)`: `0 + 0 + 49 = 49`, with "≠" between the cards.

**try1** (pause, hold 5): question + choices, `<Countdown seconds={5}>`.

**sol1-square** (chapter "Solution 1: Scan every y"; oval left, small; rows right, one per line)
- L0: chip "fix y, find x"; one horizontal line across the oval at a generic height (between grid rows, unlabelled).
- L1: `x² + xy → (x + y/2)²…` with y/2 (`\dfrac`) circled in red, then `× 4`: `4x² + 4xy + 4y² = 196` (4 × 49 = 196 as a side note).
- L2: `(2x + y)² = 4x² + 4xy + y²`; a 2 × 2 area square with sides 2x and y: 4x², 2xy, 2xy, y².
- L3: `4y²` splits into four y² tiles: one slides into the square, three stay out as `3y²`.
- L4: `(2x + y)² + 3y² = 196`, boxed.

**sol1-scan** (oval left, table right)
- L0: 3y² travels across: `(2x + y)² = 196 − 3y²`, the left side tagged "a perfect square".
- L1: `(−y)² = y²`; the oval's lower half dims. L2–L7: the scan line jumps to each y as it is named and its table row lands. On a hit the row turns green and the scan line glows green;
  on a miss it is grey. L7: y = 8 hits near the very top of the oval; y = 9 passes above it and misses it completely.

**sol1-pairs**
- L0: scan line at y = 3; `2x + 3 = 13` and `2x + 3 = −13`. L1: `2x = 10, x = 5` and `2x = −16, x = −8`; dots pop at (5, 3) and (−8, 3) with labels.
- L2: `13 − 3 = 10` and `−13 − 3 = −16`, both tagged "even"; then small chips for the hits: 0 & 14 (both even), 3 & 13, 5 & 11, 7 & 7 (both odd), 8 & 2 (both even).

**sol1-count** (hold 1.5)
- L0: list `0, ±3, ±5, ±7, ±8` with a counter to 9; green lines across the oval at those nine heights (below the axis = the upper lines after a half-turn).
- L1: two dots land on each line, then `9 × 2 = 18` in `Answer`; chip D goes green; chime at the END of L1.
- L2: ring the dot (8, −3); `x = 8, y = −3, xy = −24`. L3: `64 − 24 + 9 = 49` with the −24 as a tile pulling a balance down.

**sol2-third** (chapter "Solution 2: A third number")
- L0: three slots x, y, z; `x + y + z = 0`. L1: `z = −(x + y)`, `z² = x² + 2xy + y²`.
- L2: stack `x²`, `y²`, `x² + 2xy + y²` and add: `x² + y² + z² = 2x² + 2xy + 2y² = 2(x² + xy + y²)`. L3: `= 2 × 49 = 98`, boxed.

**sol2-trios** (header chip: `add to 0 · squares add to 98`; "size" = distance from 0)
- L0: size bars: one long bar matched by two short bars end to end, `biggest = small + small`, unlabelled lengths.
- L1: `10² = 100 > 98`, 10 crossed out. L2: a 6 × 6 square with p² and q² sitting in opposite corners (p + q = 6; draw p = 4, q = 2, label only p and q), so `p² + q² ≤ 36` and `36 + 36 = 72 < 98`; 6 and below crossed out.
- L3: `98 − 49 = 49 = 0² + 7²`, `0 + 7 = 7 ✓`. L4: `98 − 64 = 34 = 5² + 3²`, `5 + 3 = 8 ✓`. L5: `98 − 81 = 17 = 4² + 1²`, `4 + 1 = 5 ≠ 9 ✗`.

**sol2-count** (hold 0.5)
- L0: bars from 0: the 8 goes one way, the 5 and 3 go the other way and bring it back to 0. L1: `8, −5, −3` → flip arrow → `−8, 5, 3`.
- L2: `7, −7, 0` → flip arrow → `−7, 7, 0`, tag "same trio". L3: slots x, y, z with 3, 2, 1 choices, `3 × 2 × 1 = 6`.
- L4: `3 trios × 6 = 18`; on a small oval the three trios light their six dots each in three colours (the three groups in the 18-point list are NOT the trios: trio 8, −5, −3 gives
  (8,−5) (8,−3) (−5,8) (−3,8) (−5,−3) (−3,−5); its flip gives the opposite points). L5: method cards "Scan y" / "Third number", the second lit.

**traps** (chapter "Common traps"; choice row on top, one red card per line)
- L0, A: `7, −7, 0 → 6 pairs`, the 8-trios greyed "not found". L1, B: `6 + 6 = 12`, missing card `−8, 5, 3`.
- L2, C: `y = 0, ±3, ±5, ±7 → 7 × 2 = 14`, the rows y = ±8 outlined, "+ 4 missed". L3, E: `4 × 6 = 24` with `7, −7, 0` and `−7, 7, 0` linked by "=".

**variant** (chapter "Your turn: a variant"): question card `x² + xy + y² = 27`, the 27 highlighted. **try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.

**variant-sol** (hold 1.5; no oval needed, or its smaller copy with 3u² + v² = 27 and only the dots named so far)
- L0: `4 × 27 = 108`, `(2x + y)² = 108 − 3y²`. L1: table 0: 108, 1: 105, 2: 96, **3: 81 = 9²**, 4: 60, 5: 33, **6: 0 = 0²**.
- L2: `2x + 3 = 9 → x = 3`, `2x + 3 = −9 → x = −6`; pairs (3, 3), (−6, 3). L3: `2x + 6 = 0 → x = −3`; pair (−3, 6), tag "only one x".
- L4: flips (−3, −3), (6, −3), (3, −6); `3 × 2 = 6` in `Answer`, chime at the end of the line.
- L5: `6, −3, −3`: 36 + 9 + 9 = 54 = 2 × 27; its 3 orders listed (the two −3s match), then the flip `−6, 3, 3` with its 3 orders: `3 + 3 = 6`.

**recap** (chapter "Recap", hold 2): L0: `196 − 3y² = ▢²` over the finished oval with its 18 dots. L1: chips `0`, `−`, `flip`. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: **"64 Is Too Big?"** ("Too Big" in red). Figure: the tilted oval on its grid, big, curve in purple, no dots, "49" inside it, and a red `8²` tile leaning on its right edge with a "?".
Never dots, 18, or a choice row.

## Title choice (5 pairs considered)
1. "x² + xy + y² = 49: Can x Be 8? | AMC 10 Algebra" / "64 Is Too Big?" ← chosen
2. "Integer Points on a Tilted Oval | AMC 10 Algebra" / "Which Dots Hit?"
3. "How Many Integer Pairs Make 49? | AMC 10 Algebra" / "Don't Stop at 7"
4. "Three Numbers Hide in This Equation | AMC 10 Algebra" / "Who's the Third?"
5. "x² + xy + y² = 49: Count Every Pair | AMC 10 Algebra" / "Think it's 14?"
#1 beat #5: it asks something a viewer can guess at once, and it is the spoken hook.
Query test: "x^2 + xy + y^2 = 49 integer solutions", "AMC 10 integer solutions quadratic equation", "perfect square test two variables": all in the title or description line 1–3.
