# Builder brief: 2026-12-22-diamond-dots-real-or-fake

Question `amc_practice_amc10_algebra_template:c6-073` (AMC 10, level 4). Answer **33 (choice C)**.
Prompt: How many ordered pairs of integers (x, y) satisfy |x − 2y| + |2x − y| ≤ 6?
Choices on screen: A 25, B 29, C 33, D 37, E 85. Variant |x − 3y| + |3x − y| ≤ 8 → **23**.
Contract: `narration.json` (60 lines, `caption_digits: true`, formula / coordinate captions in `captions`) + `verify.py`
(run it: `python3 studio/src/videos/2026-12-22-diamond-dots-real-or-fake/verify.py`). Don't change maths or meaning.
App-first: `meta.json` has `"mp4": "pending"` (no full render). Description has a `CHAPTERS` placeholder line: replace it
with the chapter lines `tts.py` prints.
Hook pattern: **surprise** ((3, 3) passes, the closer point (2, −2) fails). Sign-off: "See you at the next one!"
(`<SignOff text="See you at the next one!" />` on the last recap line).

## Global rules
- Two coordinate planes are used, both maths-style (y / v up). Keep them visually distinct: the **x-y grid** (teal axes,
  labels x, y) and the **u-v grid** (purple `#7b61ff` axes, labels u, v). Always label the axes.
- Never show 33 (as a number, or as a highlighted set of exactly the solution dots that a viewer can count) before
  sol1-count line 3 ("Seven plus six plus seven…"). The answer chip "33 · C" lands on sol1-count line 4 (chime at line end).
- Don't draw the solution region (slanted rectangle) in the x-y plane before sol2-strips line 5 ("On the grid, that's a
  slanted rectangle"). The intro and question scenes show only the two test points, not the region.
- Every "score" = |x − 2y| + |2x − y| written out with its two parts, e.g. `|3 − 6| + |6 − 3| = 3 + 3 = 6`.
- Math ≥ 48 px; use `\dfrac` for the 1/3 and the (2v − u)/3 fractions.

## Scenes
**intro** (chapter "The question", from frame 0): x-y dot grid, x and y from −5 to 5 (unit ~60 px), origin marked.
Inequality `|x − 2y| + |2x − y| ≤ 6` big at the top. Line 0: point (3, 3) gets a green dot + ✓ and its score row
`|3 − 6| + |6 − 3| = 3 + 3 = 6 ✓`; then (2, −2) gets a red dot + ✗ and `|2 + 4| + |4 + 2| = 6 + 6 = 12 ✗`. Draw faint
dashed segments from the origin to both points so "closer to the middle" is visible ((2, −2) is √8 away, (3, 3) is √18).
Line 1: "?" pulses over the grid. No region.

**question**: full question card: prompt text, the inequality (KaTeX, big) on line 1, the five choice chips on line 2
(`Choices`), keep the small grid with the two test points at the side. Line 3 = shared name line.

**asked**: line 0: chip "x, y = …, −2, −1, 0, 1, 2, …". Line 1: x-y dot grid; highlight one dot, e.g. (1, 0) with its score
`|1 − 0| + |2 − 0| = 3` (≤ 6, passes; verify mentally: 1 + 2 = 3). Line 2: `≤ 6` with "6 counts!" underline (Mark).

**try1** (pause, hold 5, `<Countdown seconds={5}>`): question + choices visible.

**sol1-rename** (chapter "Solution 1: New letters"): line 1: two labels slide out of the inequality: `u = x − 2y`,
`v = 2x − y` (purple). Line 2: inequality morphs to `|u| + |v| ≤ 6`.

**sol1-diamond**: u-v grid, u and v from −6 to 6 (unit ~42 px so 13 rows fit above y ≈ 860; or put the grid left and
the rows on the right). Line 0: draw the diamond outline with corners (6,0), (0,6), (−6,0), (0,−6). Line 1: fill dots row by
row (v = 6 down to v = −6) with a running row-count column `1, 3, 5, 7, 9, 11, 13, 11, 9, 7, 5, 3, 1` (sweep, not pop-all).
Line 2: total `= 85` chip.

**sol1-fake**: line 1: right panel `x = \dfrac{2v − u}{3}`, `y = \dfrac{v − 2u}{3}`. Line 2: dot (u, v) = (1, 0) circled red;
rows `x = \dfrac{0 − 1}{3} = −\dfrac13`, `y = \dfrac{0 − 2}{3} = −\dfrac23` and a red "FAKE" tag on the dot.

**sol1-real**: line 0: `u + v = (x − 2y) + (2x − y) = 3x − 3y`. Line 1: `= 3(x − y)` → "multiple of 3". Line 2: show the
working (required, it's an "is the same" claim): `2v − u = 2(u + v) − 3u` and `v − 2u = (u + v) − 3u`, the multiples of 3
highlighted in each. Line 3: small arrow pair "(u, v) ⇄ (x, y)" = one-to-one.

**sol1-count**: line 0: on the diamond, draw the five lines u + v = −6, −3, 0, 3, 6 (each slopes down-right: v = k − u);
dots on them turn green, all other dots fade grey (these are the fakes). Note u + v = 6 and −6 lie exactly ON the
diamond's top-right and bottom-left edges. Line 1: label counts: line 0 → 7 (from (−3, 3) to (3, −3)), lines 3 and −3 → 6
each (line 3: (−1, 4) … (4, −1)). Line 2: edge lines → 7 each ((0, 6) … (6, 0)). Line 3: sum row `7 + 6 + 7 + 6 + 7 = 33`.
Line 4: Answer chip "33 · C", chime at the end of the line.

**sol2-rule** (chapter "Solution 2: The bigger-one rule"): line 1: `|A| + |B| = |A + B|` (same sign); line 2: example
table A = 5, B = 1: `|5| + |1| = 6`, `|A + B| = 6`, `|A − B| = 4`; line 3: A = 5, B = −1: `|5| + |−1| = 6`, `|A + B| = 4`,
`|A − B| = 6`; the 6 in each row glows. Line 4: boxed rule `|A| + |B| = \max(|A + B|, |A − B|)` (write "the bigger of").

**sol2-strips**: line 0: `A = x − 2y`, `B = 2x − y`, `A + B = 3x − 3y`; line 1: `A − B = −x − y`. Line 2: `bigger ≤ 6 ⇔ both ≤ 6`.
Line 3: `3|x − y| ≤ 6 → −2 ≤ x − y ≤ 2`; line 4: `−6 ≤ x + y ≤ 6`. Line 5: x-y grid (−5..5): shade the strip between the
lines x − y = −2 and x − y = 2 (teal), then the band between x + y = −6 and x + y = 6 (purple); their overlap = the
slanted rectangle with corners (4, 2), (2, 4), (−2, −4), (−4, −2) (it IS a true rectangle: the sides are perpendicular).

**sol2-count**: line 0: diagonal x = y highlighted, dots (−3, −3) … (3, 3) counted 1..7 (step, not pop). Line 1: diagonal
x − y = 1 (just below/right of the middle one): (−2, −3) … (3, 2), count 6. Line 2: remaining diagonals fill: x − y = 2:
(−2, −4) … (4, 2) = 7; x − y = −1: (−3, −2) … (2, 3) = 6; x − y = −2: (−4, −2) … (2, 4) = 7. Row `7 + 6 + 7 + 6 + 7 = 33`.
Line 3: hook callback: (3, 3) green on the middle diagonal (x − y = 0); (2, −2) red, outside, label `x − y = 4`.
Line 4: small card "two absolute values added → two strips".

**traps** (chapter "Common traps"), one red trap card per choice, each with its sum:
- line 0: E 85: mini diamond with all 85 dots, the fake (1, 0) red-circled. "85 = all dots, fakes too".
- lines 1–2: D 37: x-y rectangle with the 4 extra dots (4, 3), (3, 4), (−4, −3), (−3, −4) added in red; row
  `7 + 8 + 7 + 8 + 7 = 37`; then (4, 3) score `|4 − 6| + |8 − 3| = 2 + 5 = 7 ✗`.
- lines 3–4: B 29: rectangle with the 4 corners (4, 2), (2, 4), (−2, −4), (−4, −2) hollow; row `5 + 6 + 7 + 6 + 5 = 29`;
  then (4, 2) score `|4 − 4| + |8 − 2| = 0 + 6 = 6 ✓` with "≤ 6 includes 6".
- lines 5–6: A 25: dashed plain diamond |x| + |y| ≤ 3 (corners (±3, 0), (0, ±3), 25 dots) over the grid; (3, 3) green, outside it;
  (3, 3) score `3 + 3 = 6 ✓`.

**variant** (chapter "Your turn: a variant"): line 0: `|x − 3y| + |3x − y| ≤ 8` big; line 1: "How many integer pairs (x, y)?"
No choices. **try2**: pause, hold 5, `<Countdown seconds={5}>`, variant visible.

**variant-answer**: line 0: `A + B = 4x − 4y`, `A − B = −2x − 2y`. Line 1: `−2 ≤ x − y ≤ 2`, `−4 ≤ x + y ≤ 4` and the x-y grid
rectangle with corners (3, 1), (1, 3), (−1, −3), (−3, −1). Line 2: diagonals counted `5 + 4 + 5 + 4 + 5 = 23`, answer chip 23 (chime at line end).

**recap** (chapter "Recap"): line 0: diamond ⇄ slanted rectangle picture; line 1: "real dots only: u + v multiple of 3"; line 2: `SignOff`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (≤ 3 words, 96 px): **"Some Are Fake!"** with "Fake" in red `#ef4343`. Figure: the u-v diamond of
dots (all 85 neutral grey/teal), 3 dots crossed with a red ✗ (e.g. (1, 0), (−2, 0), (0, 4)) and 2 with a green ✓ (e.g. (0, 0), (3, 0)).
Check: (1,0): sum 1 fake; (−2,0): −2 fake; (0,4): 4 fake; (0,0): 0 real; (3,0): 3 real. Do NOT colour all the real dots (that
would let viewers count 33). The inequality `|x − 2y| + |2x − y| ≤ 6` at ≥ 64 px above or beside the diamond. No answer, no choices.
Title "Think It's 85? Count the Real Dots | AMC 10 Absolute Value" shares no word with the thumb hook.
