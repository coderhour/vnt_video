# Builder brief: 2026-12-25-swing-line-smallest-triangle

Question `amc_practice_amc10_mixed_template:c1-572` (AMC 10, level 4)
Prompt: A line through \(P = (3, 1)\) meets the line \(y = x\) at a point \(A\) in the first quadrant and meets the positive \(x\)-axis at \(B\). What is the smallest possible area of triangle \(OAB\), where \(O\) is the origin?
Choices: **A 4 (correct)**, B 6, C 8, D 9, E 12. Variant: P = (5, 2) → **12**.
Core trick: a line through a fixed point inside an angle cuts off the smallest triangle when that point is the midpoint of the cut.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below. Line refs are `scene[line]`, 0-based.
Hook pattern: **which is bigger / guess first** (as assigned). The guess is paid off in sol1-test[4]: the two lines TIE, and a line in between beats both.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Related, not a duplicate: `2026-12-22-tilt-line-through-3-4` (smallest a + b of the intercepts, similar triangles). Its pinwheel square helper can be reused in sol2-square.

Title: "Steep or Shallow Cut? Smallest Triangle | AMC 10 Geometry". **Thumb hook: "Which Line Wins?"**
Pairs considered (title hook → thumb hook):
1. "Steep or Shallow Cut? Smallest Triangle" → "Which Line Wins?" (chosen)
2. "Swing the Line: How Small Can It Get?" → "Find the Best Tilt"
3. "One Dot, One Line, Smallest Triangle?" → "Steep or Shallow?"
4. "It Looks Easy: Cut the Smallest Triangle" → "Where to Cut?"
5. "Can You Beat Both of These Lines?" → "Tilt It Better"
Why 1 beats 2: it asks for a guess at once and keeps the search words "smallest triangle" in the title.

## Figure (maths coordinates, y up, equal scales on both axes)
- One reusable `Wedge(b)` component driven by b = x-coordinate of B: A = (t, t) with t = b / (b − 2) (from (h − 1)(b − 2) = 2). Valid for b > 2. Draw B, A, the line (a little past both ends) and the shaded triangle OAB from that formula.
- O(0, 0), P(3, 1). x-axis drawn from −0.3 to 6.7, line y = x drawn from O to (3.6, 3.6). About 130 px per unit, figure on the left (O near px (110, 760)), rows on a right panel from x ≈ 1050.
- Three lines: steep b = 3: A(3, 3), B(3, 0). Shallow b = 6: A(1.5, 1.5), B(6, 0). Best b = 4: A(2, 2), B(4, 0).
- At the best line OA and AB happen to be perpendicular, only because y = x is a 45° line. Do NOT draw a right-angle mark at A or suggest that it matters (in the variant the best line is not perpendicular).
- Variant figure: P(5, 2), about 110 px per unit, x-axis to 7.2, y = x to (5.4, 5.4). Best A(4, 4), B(6, 0); steep A(5, 5), B(5, 0). t = 2b / (b − 3).
- Labels: O below-left, A above-left of its point, B below the axis, P right of its dot with a white halo, "y = x" at the far end of the slanted line.
- Colours: steep line blue `#3b82f6`, shallow line orange `#f59e0b`, best line green `#0cc281`; gained piece light green, lost piece purple `#7b61ff` hatched. Red `#ef4343` only for traps; correct answer `#21c45d`.

## Global rules
- Before sol1-test: no coordinates of A or B, no area numbers, no ticks for equal halves. The two hook lines may show, never the best line.
- 4 as an answer: only un-highlighted in the choice row before sol1-middle[4]; choice A turns green only at sol1-swing-left[3].
- In question / asked the swinging line must not pause at b = 4.
- 4½ only from sol1-test[1]. In the variant no (4, 4), (6, 0), 12 or 12½ before their variant-a lines.
- Every spoken number is on screen at that moment, KaTeX with `\dfrac`, ≥ 48 px. Rows end before x ≈ 1880; stage above y ≈ 860.

## Scenes
1. **intro** (≤ 8 s). Frame 0: the wedge, dot P (no coordinates), steep and shallow lines. [0] shade the steep triangle blue, then the shallow one orange, one at a time (no overlap mesh). [1] steep line pulses on "steep", shallow on "shallow"; "?" on both.
2. **question**. Question card with the full prompt up from [0], figure below or beside it. [0] P gets "(3, 1)", y = x glows, A pops with one sample line (b = 5, unlabelled numbers). [1] x-axis glows, B pops. [2] triangle OAB shades, O pulses. [3] choice row A 4, B 6, C 8, D 9, E 12, each on its word. [4] nothing new.
3. **asked**. [0] a nail head on P; the line swings smoothly between b = 2.8 and b = 6 (at 2.8 A is (3.5, 3.5), just inside the drawn y = x). [1] A and B slide, triangle reshapes; pill "smallest area = ?".
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`, figure and choices visible.
5. **sol1-test** ("Solution 1: Swing the line"). [0] steep line; A label "(3, 3)" (up from x = 3 you meet y = x at height 3), B "(3, 0)". [1] base 3, height 3; row `\tfrac12 \cdot 3 \cdot 3 = 4\tfrac12`. [2] shallow line; step arrows from B(6, 0): 3 left, 1 up to P. [3] arrows go on: 1½ left, ½ up, to A; dashed height "1½". [4] row `\tfrac12 \cdot 6 \cdot 1\tfrac12 = 4\tfrac12`; "TIE" pill between the two rows.
6. **sol1-middle**. [0] green line in between; equal tick marks on AP and PB. [1] height bars: B 0, P 1, A 2. [2] A label (2, 2). [3] step arrows A → P one right, one down, then P → B the same; B label (4, 0). [4] triangle shades green; row `\tfrac12 \cdot 4 \cdot 2 = 4`, with 4 < 4½.
7. **sol1-swing-right** (the key visual, the one strong motion beat). Keep the green line as a dashed ghost with A(2, 2), B(4, 0). [0] the line swings to b = 3 (new A′(3, 3), B′(3, 0)). [1] gained piece P, A, A′ light green on "gain"; lost piece P, B, B′ purple on "lose". [2] a purple copy starts turning 180° about P (rotate rigidly, no scaling). [3] it lands: B on A, B′ on (3, 2). [4] its flat top edge from (2, 2) to (3, 2) glows; then y = x above it glows. [5] the uncovered green part (corner A′) pulses, "spare"; pill "area grew".
8. **sol1-swing-left**. [0] swing from the ghost to b = 6: lost P, A, A′ with A′(1.5, 1.5), gained P, B, B′ with B′(6, 0). [1] half turn about P: A lands on B(4, 0), A′ on (4.5, 0.5), which lies on the edge PB′; the spare part pulses. [2] line sweeps right then left across the range, the green ghost stays. [3] line settles at b = 4, Answer badge 4, choice A green, chime at the END.
9. **sol2-pieces** ("Solution 2: One area, two ways"). Use a sample line that is not the best one, e.g. b = 5 (h = 5/3, m = 5/2), no numbers on it. [0] height of A labelled h (dashed); OB split into two halves, each m. [1] row `\text{area} = h \cdot m`. [2] draw OP; two tints. [3] bottom triangle OPB: base 2m, height 1; row `\tfrac12 \cdot 2m \cdot 1 = m`. [4] horizontal segment from P to (1, 1), labelled 2. [5] top triangle OPA splits into the parts below and above that segment; vertical bars 1 and h − 1 stack to h. [6] row `\tfrac12 \cdot 2 \cdot h = h`. [7] row `h + m = h \cdot m`.
10. **sol2-square**. [0] "area = T"; a square, side bracket `h + m = T`. [1] four h × m rectangles in a pinwheel around a square hole (side = difference of h and m; draw h ≠ m so the hole shows). [2] each rectangle labelled T; rows `T \cdot T = 4T + \text{hole}`, `T \cdot T \ge 4T`. [3] `T \ge 4` (T is positive). [4] h and m slide until equal, the hole closes; `h = m = 2`; small wedge with A(2, 2), B(4, 0). Chime at the end. [5] card "Pick this when: one area, two ways".
11. **traps** ("Common traps"). One card per line. [0] steep and shallow triangles with 4½ each, green one with 4 between them. [1] B: `4 + 2 = 6`, struck in red. [2] C: `4 \cdot 2 = 8`, missing ½ in red. [3] D: steep triangle, `3 \cdot 3 = 9`, missing ½ in red. [4] E: `4 \cdot 3 = 12`; the horizontal distance 3 from O to under P in red, real height 2 in green.
12. **variant-q** ("Your turn: a variant"). New figure. [0] P(5, 2). [1] y = x and x-axis glow; a sample line at b = 7.
13. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, variant figure visible.
14. **variant-a**. [0] tick marks AP = PB, height bars 2 and 4, A(4, 4). [1] arrows one right, two down, twice; B(6, 0). [2] `\tfrac12 \cdot 6 \cdot 4 = 12`, Answer badge, chime at the END. [3] steep line, A(5, 5), B(5, 0), `\tfrac12 \cdot 5 \cdot 5 = 12\tfrac12 > 12`.
15. **recap** ("Recap"). [0] main figure, best line with ticks. [1] small swing both ways, gained piece larger than lost piece. [2] SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Which Line Wins?"** at 96 px ("Wins?" in red). The wedge big, dot P, steep line blue and shallow line orange, both thick. No best line, no tick marks, no numbers, no choices.

## Description
Replace the line "CHAPTERS" in `videos/<slug>/meta.json` with the chapter lines from tts.py.
