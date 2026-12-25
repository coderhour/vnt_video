# Builder brief: 2026-12-25-six-absolute-values-region

Question `amc_practice_amc10_mixed_template:c1-620` (AMC 10-style, level 4):
What is the area of the region of points \((x, y)\) with \(\big||x| - |y|\big| + \big||x| + |y| - 6\big| \le 2\)?
Choices A 2 | B 4 | C 8 | D 12 | E 16. Answer **E, 16**.
Core trick: |p| + |q| = max(|p + q|, |p − q|) turns the sum of absolute values into one square per quadrant, times 4.
Variant (twist: the four copies merge): \(\big||x| - |y|\big| + \big||x| + |y| - 2\big| \le 6\) → **64**, the square |x| ≤ 4, |y| ≤ 4.
`verify.py` asserts every number below. L0 = first line of a scene.
Hook pattern: **surprise** (as assigned): the region is centered on the origin, but the origin isn't in it. Paid off in `asked` L1–L2.
Title: "6 Absolute Values, 1 Region: Its Area? | AMC 10 Geometry". **Thumb hook: "What Shape?"**
Other pairs considered: "Centered at Zero, but Zero Is Out | AMC 10 Algebra" + "Where Is It?" (runner-up); "Unwrap These 6 Absolute Values | AMC 10 Algebra" + "What's Inside?"; "Bars Inside Bars: Find the Area | AMC 10 Geometry" + "How Big?"; "Can You Shade This Region? | AMC 10 Absolute Value" + "Which Points?". The chosen one beat the runner-up because it has the search words (absolute value, region, area) and a number you can check in the problem.
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- No square, wall, strip or shaded area before the line that derives it: x = 4 at `sol1-right` L3, y = 4 at `sol1-walls` L1, x = 2 at L3, y = 2 at L4, closed square at `sol1-total` L0, all four at `sol1-total` L1. The intro and question show empty axes only.
- Never show 16 as a total, or highlight E, before `sol1-total` L2. The plain choices row on the question card is fine.
- Variant: no square, no 64 and no ±4 edges before `variant-answer`; the merged square only at its L3, 64 only at L4.
- The voice says "the size of x" for |x|; the screen always shows |x|. At `asked` L0 show the link: `|x| = size of x`, `|-3| = 3`, `|3| = 3`.
- Colours: first piece `||x|-|y||` purple `#7b61ff`, second piece `||x|+|y|-6|` green `#0cc281`, everywhere; region fill light green with a dark outline; traps red `#ef4343`.
- All maths ≥ 48 px, stage above y = 860, rows end before x = 1880. Captions run up to ~105 characters: check for 3-line captions and split if needed.

## Figures (maths coordinates, y up, equal scale on both axes)
- **Full plane**: screen = (450 + 62x, 440 − 62y), axes −6 … 6 (x from 78 to 822, y from 68 to 812), small arrowheads, unlabelled ticks at every integer, label only ±6 until `sol1-total` L1, then ±2 and ±4 too (labelling 2 and 4 earlier gives the edges away). In `variant-answer` label ±4 only from L3. Origin dot at (450, 440). Squares: |x| and |y| from 2 to 4, e.g. top right (574, 316) to (698, 192). Equation panel: x 900–1860.
- **Quarter (zoom)**: screen = (130 + 112x, 790 − 112y), x and y from 0 to 6 (right end 802, top 118). Line x = y from (0,0) to (6,6), purple dashed; line x + y = 6 from (0,6) to (6,0), green dashed; they cross at (3,3) → (466, 454). They really are perpendicular, no need to say so. Tick labels: 6 from the start, 3 at `sol1-center` L1, 2 and 4 only as their walls land. Wedges in this window: right = (3,3), (6,6), (6,0); top = (3,3), (6,6), (0,6); left = (3,3), (0,6), (0,0); bottom = (3,3), (0,0), (6,0). The right and top wedges go on past the window: fade their outer edge, don't outline it.
- Inside each wedge the region is a triangle with its tip at (3,3): right (3,3), (4,4), (4,2); top (3,3), (4,4), (2,4); left (3,3), (2,4), (2,2); bottom (3,3), (2,2), (4,2). Fill each one as its wall lands.

## Scenes
**intro**: full plane with empty axes from frame 0, the inequality large in the right panel. L0 a soft ring pulses around the origin, label `(0, 0)`. L1 the origin dot gets a red ✗, tag "not in!"; a "?" floats in each quarter (same size, all four, so no hint of a shape).
**question**: full card by ~8 s: "What is the area of the region of points (x, y) with" + the inequality + choices row. L0 Mark "area". L1 the first piece turns purple. L2 the second piece turns green. L3 `≤ 2` pulses. L4 name line, no wordmark.
**asked**: inequality on top. L0 `|3| = 3`, `|-3| = 3`, tag "size". L1 at (0,0): purple `|0 - 0| = 0`, green `|0 + 0 - 6| = |-6| = 6`. L2 `0 + 6 = 6 > 2`, red ✗ on the origin; goal chip "total area of all points that are in".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-mirror** (chapter "Solution 1: Drop the bars"): full plane. L0 a sample dot P at (4.5, 1) and its mirror at (−4.5, 1), rows `|x| = |-x|`, "same total". Do not say or mark whether P is in. L1 add the mirrors at (4.5, −1) and (−4.5, −1), with fold lines on both axes. L2 the top right quarter lights up, `x ≥ 0, y ≥ 0`, the rest dims; then zoom to the quarter figure. L3 `||x|-|y|| + ||x|+|y|-6| ≤ 2` morphs to `|x - y| + |x + y - 6| ≤ 2`.
**sol1-center**: quarter figure. L0 draw the purple line on "x equals y" and the green line on "x plus y equals six". L1 dot at (3,3), label `(3, 3)`, `0 + 0 = 0 ≤ 2 ✓`. L2 the wedges tint one by one with labels right, top, left, bottom as they are said.
**sol1-right**: right wedge lit. L0 `x ≥ y → |x - y| = x - y`. L1 `x + y ≥ 6 → |x + y - 6| = x + y - 6`. L2 `(x - y) + (x + y - 6)`, −y and +y struck out together, `= 2x - 6`. L3 `2x - 6 ≤ 2`, then `2x ≤ 8`, then `x ≤ 4`; the wall x = 4 drops in from (4,2) to (4,4) and the right triangle fills.
**sol1-walls**: the lit wedge moves with the voice; one compact row set per wedge.
 L0 top: `|x - y| = y - x`. L1 `(y - x) + (x + y - 6) = 2y - 6 ≤ 2`, `y ≤ 4`, wall (2,4)–(4,4), fill. L2 left: `(y - x) + (6 - x - y)`. L3 `= 6 - 2x ≤ 2`, in-between row `4 ≤ 2x`, `x ≥ 2`, wall (2,2)–(2,4), fill. L4 bottom: `(x - y) + (6 - x - y) = 6 - 2y ≤ 2`, `y ≥ 2`, wall (2,2)–(4,2), fill.
**sol1-total**: L0 the four triangles merge into one square, side labels 2 and 2, `2 × 2 = 4`. L1 zoom out to the full plane; the square mirrors left, then both mirror down, ghost folds on the axes. L2 `4 × 4 = 16`, badge "E  16", chime at the END of the line.

**sol2-rule** (chapter "Solution 2: Sum or difference"): a table with columns `p, q`, `|p| + |q|`, `|p + q|`, `|p - q|`.
 L0 heading "a fact about sizes", `5, 3`. L1 `8`, `8`, `2`; highlight 8 = 8. L2 second row `5, -3`, `8`. L3 `2`, `8`; the highlight swaps column (`5 + (-3) = 2`, `5 - (-3) = 8`). Under the table: "same signs → sum is bigger; opposite signs → difference is bigger". L4 rule card `|p| + |q| = the bigger of |p + q| and |p - q|`.
**sol2-use**: right panel; full plane on the left, empty until L5.
 L0 `p = |x| - |y|`, `q = |x| + |y| - 6`, then `p + q = 2|x| - 6`, with −|y| and +|y| struck out. L1 `p - q = |x| - |y| - |x| - |y| + 6 = 6 - 2|y|`, with both |x| struck out. L2 `|2|x| - 6| ≤ 2` and `|6 - 2|y|| ≤ 2` with the tag "bigger ≤ 2 → both ≤ 2". L3 `4 ≤ 2|x| ≤ 8` with a mini number line, 6 in the middle and 2 each way. L4 `2 ≤ |x| ≤ 4`, then `2 ≤ |y| ≤ 4`. L5 vertical strips x from −4 to −2 and 2 to 4 (purple tint), then horizontal strips y from −4 to −2 and 2 to 4 (green tint), each labelled 2. L6 only the four crossings stay, outlined, each `2 × 2 = 4`; `4 × 4 = 16`. L7 card "adding or subtracting the insides cancels a letter → use this way".
**traps** (chapter "Common traps"): full plane with the four squares, choices A–D as red cards.
 L0 A: one side of one square in red, `side = 2`. L1 B: only the top right square lit, `2 × 2 = 4`. L2 C: the two top squares lit, `2 × 4 = 8`. L3 D: three squares lit, bottom left dashed, `3 × 4 = 12`. L4 dot at (−3, −3): `|3 - 3| + |3 + 3 - 6| = 0 ≤ 2 ✓`, the fourth square lights.
**variant** (chapter "Your turn"): card "Area of the region?" `||x|-|y|| + ||x|+|y|-2| ≤ 6`, with the 2 and the 6 marked as changed. L1 `|x| ≥ 0` chip. No choices, no axes.
**try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 `p + q = 2|x| - 2`, `|2|x| - 2| ≤ 6`. L1 `-4 ≤ 2|x| ≤ 8`, `-2 ≤ |x| ≤ 4`. L2 the −2 is struck out and becomes 0: `0 ≤ |x| ≤ 4`, then `-4 ≤ x ≤ 4`. L3 `p - q = 2 - 2|y|`, `-4 ≤ y ≤ 4`; four 4 × 4 squares, one per quarter, slide in and join into the square from (−4,−4) to (4,4), origin inside. L4 sides labelled 8, `8 × 8 = 64`, chime at line end. Optional small red note: "4 × (6 × 6) = 144 counts sizes below zero".
**recap** (chapter "Recap"): L0 `|p| + |q|` with arrows to `|p + q|` and `|p - q|`. L1 the bigger one glows; beside it the two pictures side by side, four apart (16) and four joined (64). L2 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "What" / "Shape?" at 96 px ("Shape?" in red `#ef4343`). Figure (right side, ~620 × 560): `||x|-|y|| + ||x|+|y|-6| ≤ 2` broken into two lines (first piece purple, second piece green, ≥ 56 px) above bold empty axes with a big "?" sitting on the origin. No squares, no strips, no dashed lines, no answer, no choices.
