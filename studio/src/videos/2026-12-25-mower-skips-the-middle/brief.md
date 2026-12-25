# Builder brief: 2026-12-25-mower-skips-the-middle

Question: `amc_practice_amc10_mixed_template:c1-621` (AMC 10, level 4)
Prompt: What is the area of the region of points \((x, y)\) with \(|x| + |y| \le 6\) and \(|x| + |y| \le 2|x - y|\)?
Core trick: diamond |x|+|y| <= 6 with a wedge around y = x cut out by an absolute-value inequality; remove the right fraction (1/4).

Choices A 18, B 27, C 36, D 48, **E 54** (correct). Variant: |x|+|y| ≤ 8 and |x|+|y| ≤ 4|x + y| → **112**. `verify.py` asserts everything below.
Hook pattern: **real-world setup** (as assigned): a robot mower on a diamond-shaped lawn. Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />` in recap.

Title: "Don't Toss Half This Diamond! | AMC 10 Absolute Value". Thumb hook: **"36 left?"** ("36" in red).
Pairs considered: (1) the chosen one; (2) "Think This Diamond Keeps 36? | AMC 10 Geometry" + "Which slices go?"; (3) "The Mower That Skips the Middle | AMC 10 Geometry" + "How much stays?"; (4) "One Diamond, Two Absolute Value Rules | AMC 10 Geometry" + "What survives?"; (5) "Just Walk the Rim of This Diamond | AMC 10 Geometry" + "Skip the inside?". (1) beats (2): it names the same trap (throwing out two whole quarters) and also carries the search words "absolute value".

## Figure (math coordinates, y up)
Main: screen = (480 + 55x, 440 − 55y). Diamond corners (6,0), (0,6), (−6,0), (0,−6) → (810,440), (480,110), (150,440), (480,770). Thin axes with small arrowheads, tick labels 6 and −6 just outside the corners.
Wedge W1 (top right): (0,0), (4.5,1.5), (1.5,4.5) → screen (480,440), (727.5,357.5), (562.5,192.5). Wedge W2 (bottom left): its negatives → (232.5,522.5), (397.5,687.5).
Edges of the wedges: lines x = 3y and y = 3x. The wedge is 1/2 of its quarter by rim length and area, but NOT by angle (53.1° of 90°): never mark an angle.
Variant: screen = (480 + 41x, 440 − 41y). Corners at ±8 → 152…808 and 112…768. Skipped wedges: (0,0), (−3,5), (−5,3) and (0,0), (3,−5), (5,−3).
Panel for equations: x ≈ 930–1880. Compute points from the formulas; do not type rounded values.

Colours: lawn / mowed green #0cc281 (light fill, stronger for "stays"); skipped wedge #ef4343 at about 25% with a red outline; the rule |x − y| and test points purple #7b61ff; grey axes. Correct answer #21c45d. Labels ≥ 48 px with white halos, `\dfrac` in KaTeX.

## Global rules: never show X before line Y
- No wedge, no line x = 3y or y = 3x, before sol1-cut. In intro/question/asked/try1 the lawn is one even light green with "?" on it; the mower never leaves the TOP LEFT quarter (which is always allowed) and never leaves the lawn.
- 72 not before sol1-lawn L4 (lines count from 0). 9 not before sol1-total L2. 54 outside the choice chips, and the lit E chip, not before sol1-total L4. In solution 2, "3/4" not before sol2-total L2.
- The rim walk's readout may only show x − y (or x + y in the variant). No running area counter anywhere.
- Variant: no wedge, 128, 16 or 112 before variant-sol says them.
- The lawn is a drawing aid: no metres or square feet. Captions own y > 860. Every spoken number is on screen at that moment.
- Decimals on screen only as fractions: \dfrac{3}{2}, \dfrac{9}{2}.

## Scenes (lines from 0)
**intro** Diamond lawn from frame 0, small top-view mower driving slowly in the top left quarter. L1: "?" pops at the lawn's center; the mower pauses.
**question** Mower fades, axes and tick labels appear. Full prompt card + five choice chips all at once on L0. L1: highlight "|x| + |y| ≤ 6" in the prompt, diamond outline traces. L2: highlight "|x| + |y| ≤ 2|x − y|". L3: name line, nothing new.
**asked** L0: a point at (2, 3) with two arrows from the origin: across 2, then up 3 ("|x|" and "|y|" labels). L1: rule 1 card gets "draws the lawn", rule 2 card "which spots to skip?".
**try1** `<Countdown seconds={5}>`, plain diamond, prompt and choices visible.

**sol1-lawn** L0: only axes; the top right quarter glows. L1: segment (6,0)–(0,6) draws with "x + y = 6". L2: it mirrors into the other quarters (reflections one at a time), diamond closes. L3: top right triangle fills, legs labelled 6 and 6, panel "½ · 6 · 6 = ½ · 36 = 18". L4: 18 in each quarter, "4 · 18 = 72".
**sol1-easy** L0: top left quarter glows, signs "x < 0, y > 0". L1: dot at (−2, 3); panel "|x| + |y| = 2 + 3 = 5". L2: number line in the panel with −2, 0, 3; bracket "gap 5"; "|x − y| = |−2 − 3| = 5". L3: on the number line, 0 splits the gap into 2 and 3; "opposite signs: |x − y| = |x| + |y|". L4: "sum ≤ 2 · sum ✓", with "5 ≤ 2 · 5" under it; top left, then bottom right, fill strong green with a check. Small line for the bottom right: "x > 0, y < 0: same reason".
**sol1-cut** L0: top right glows; dashed line y = x; dot at (2, 2) with "2 + 2 ≤ 2 · |2 − 2|" → "4 ≤ 0 ✗". L1: shade the half with x > y; "x + y ≤ 2(x − y) = 2x − 2y". L2: rows one by one: "x + 3y ≤ 2x", then "3y ≤ x". L3: line x = 3y draws from the center to the rim; "x = 3y, x + y = 6", "4y = 6, y = 3/2". L4: "x = 9/2", point (9/2, 3/2) labelled; then the mirror line y = 3x and the point (3/2, 9/2).
**sol1-total** L0: W1 fills red (strong motion beat 1; keep it quick). L1: x-ruler 0 to 6 under the top right side (drop thin verticals from the rim points to the x-axis); the piece from 3/2 to 9/2 glows. L2: "(9/2 − 3/2) / 6 = 3/6 = ½", dashed height from the center to the midpoint (3,3) of the side, then "½ · 18 = 9" inside the wedge. L3: W1 turns a half turn about the center into W2 as a rigid rotation (never a tween of its corners), "9" there; small panel "(x, y) → (−x, −y)". L4: "9 + 9 = 18", "72 − 18 = 54", chip E lights, chime at the END of the line. Main beat.

**sol2-rays** Clean diamond, no wedges. L0: point (1, 2) and its double (2, 4), on one ray from the center. L1: small table: "(1,2): 3 ≤ 2 · 1 ✗", "(2,4): 6 ≤ 2 · 2 ✗"; then a second pair, (1, 0) and (2, 0): "1 ≤ 2 · 1 ✓", "2 ≤ 2 · 2 ✓". Panel: "2|x| + 2|y| ≤ 2 · 2|x − y|" with both extra 2s glowing. L2: slide the point freely along its ray; the whole ray (center to rim) turns red for (1,2) and green for (1,0). L3: the rim goes thick, the inside fades.
**sol2-walk** L0: "6 ≤ 2|x − y|", then "|x − y| ≥ 3". L1: a dot walks at constant speed from (6,0) to (0,6), readout "x − y = 6 … −6"; matching slider on a number line. L2: the slider part between 3 and −3 and the rim part from (9/2, 3/2) to (3/2, 9/2) go red; "6 of 12 = ½". L3: the opposite side gets the same red part. L4: the other two sides go green; "x − y = −6" on the top left, "x − y = 6" on the bottom right.
**sol2-total** L0: the two red half sides slide off to the panel and join: "½ + ½ = 1 side of 4". L1: four equal dashed heights from the center to the four sides; the rim pieces extend to the center as triangles (wedges fill). L2: "¾ · 72 = 54", chime at the end. L3: tip card "same rule after stretching → check only the rim".

**traps** Figure left, one card per choice on the right:
- A: "9 + 9 = 18", the wedges glow red, "skipped, not mowed".
- B (L1–L2): "|x| + |y| ≤ 2(x − y)" with the missing bars in red; on L2 everything above y = x fades, remaining part (18 bottom right + 4½ + 4½) stays; "54 ÷ 2 = 27". Show the 4½s as \dfrac{9}{2}.
- C: both quarters struck red, "72 − 18 − 18 = 36"; then only the wedges stay red.
- D (L4): "72 − ⅓ · 72 = 72 − 24 = 48", red "⅓?", next to "¼". Then, still on L4, the x-ruler returns under the top right side as the way to measure it.
**variant** Card: "|x| + |y| ≤ 8 and |x| + |y| ≤ 4|x + y|. Area = ?" L0: diamond with ticks ±8. L1: the plus sign in |x + y| glows, then "?".
**try2** countdown (5), figure and card visible.
**variant-sol** L0: "½ · 8 · 8 = 32", "4 · 32 = 128". L1: "8 ≤ 4|x + y|", "|x + y| ≥ 2". L2: those two sides green, "x + y = 8" and "x + y = −8". L3: dot walks from (0,8) to (−8,0), readout "x + y = 8 … −8"; red from (−3,5) to (−5,3); "4 of 16 = ¼". L4: wedge fills, "¼ · 32 = 8", then the opposite wedge, "8 + 8 = 16". L5: "128 − 16 = 112", pill, chime at the end.
**recap** Main diamond. L0: dot walks the rim once, red parts light. L1: the red parts extend to the center as wedges. L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "36 left?" with "36" in red. The main diamond, big, on the right: the lawn green, both wedges red, bold outline, thin axes, a big "?" on the top left part. No numbers on the figure, no inequalities, no answer.
