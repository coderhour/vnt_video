# Builder brief: 2026-12-31-turn-it-into-a-picture (AMC 10 Core Strategies #2: Turn it into a picture)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line
(a reworded line needs its key in `captions` changed too). The `last-answer` / `challenge` scenes are added by
`challenges.py` (never by hand). Structure, captions, SignOff, Thumb and PauseCard usage: copy `2026-11-24-parity`.

Voice: the project default. `caption_digits` is on; `captions` overrides the lines with coordinates or formulas.
76 lines, ≈ 8 min. Line numbers below are 0-based within each scene. Maths coordinates are y-up;
"origin (X, Y), u px" means screen = (X + u·x, Y − u·y). Keep the bottom caption area free.

## Colours (fixed for the whole video, figure AND KaTeX)

- **x** (across) = purple `#7b61ff`, **y** (up) = amber `#f59e0b`: axis names, tick labels, letters x and y in equations.
- **The main graph / region / path** (demo distances, ex1 region, ex2 zigzag, ex3 circle) = blue `#3b82f6`, 5 px; region fill 20 %.
- **The second graph** (ex2 line y = x/2, ex1 line x + y = 6, trap 1 diamond) = dark `#333333`, 4 px.
- **The thing you read off** (crossing points, the final length, the kept area) = accent `#0cc281`. Only that, plus correct answers.
- Cut off / wrong = red `#ef4343`. Grid lines light grey, 1 px, one per unit.

## Signature motion: equation → picture

The equation card slides up to a corner and its coloured parts *fly out* and become the drawing (|x − 1| becomes a segment,
x/2 becomes the line, the rule becomes the circle). Use it at `demo` 1, `ex1` 3 and 6, `ex2-solve` 1 and 5, `ex3-solve` 7.
Second motion, **the fold**: part of a graph below the x-axis swings up about the axis (scaleY 1 → −1 about y = 0,
~25 frames), leaving a faint dashed ghost below. Fold only the pieces below zero.

Draw every graph from its exact points below (polylines, `<circle>`), never freehand curves.

## Figures

**Z, the zigzag** (`intro`, `ex2*`, trap 2, Thumb): origin (560, 640), u = 100, x from −4 to 7, y from −2.2 to 4.
- Final zigzag y = | ||x| − 2| − 1 |: (−4, 1) (−3, 0) (−2, 1) (−1, 0) (0, 1) (1, 0) (2, 1) (3, 0) (7, 4).
- Stage 1, |x|: V (−4, 4) (0, 0) (4, 4). Stage 2a, |x| − 2: (−4, 2) (−2, 0) (0, −2) (2, 0) (6, 4).
  Stage 2b, after fold 1: (−4, 2) (−2, 0) (0, 2) (2, 0) (6, 4). Stage 3a, down 1: (−4, 1) (−3, 0) (−2, −1) (0, 1) (2, −1) (3, 0) (7, 4).
  Stage 3b, after fold 2 = the final zigzag.
- Line y = x/2: from (−4, −2) through (0, 0) to (7, 3.5).
- Meeting points: (2/3, 1/3) crossing, (2, 1) touch at the corner, (6, 3) crossing.

**S, the trimmed square** (`ex1`): origin (520, 490), u = 75.
- Square (±4, ±4). Line x + y = 6 drawn from (1.2, 4.8) to (4.8, 1.2) only. It meets the sides at (4, 2) and (2, 4).
- Top right corner triangle: (4, 4) (4, 2) (2, 4), legs 2 and 2. The others are its mirror images.
- Region that stays (octagon): (4, −2) (4, 2) (2, 4) (−2, 4) (−4, 2) (−4, −2) (−2, −4) (2, −4).

**Q, the square and the circle** (`ex3*`): origin (480, 338), u = 52.
- A (0, 0) bottom left, B (4, 0) bottom right, C (4, 4) top right, D (0, 4) top left.
- Circle: center M (0, −4), directly below A; radius 4√2 ≈ 5.657 (294.2 px). It passes through B (4, 0) and (−4, 0).
- Top of the circle (0, −4 + 4√2) ≈ (0, 1.657): closest to D, inside the square on side AD.
- Farthest point F (0, −4 − 4√2) ≈ (0, −9.657), straight below D, A and M (screen y ≈ 840).

## Scenes (what must be on screen, on which line)

- **intro** (lines 0–1 ≤ 8 s): frame 0 = the equation `\Big|\big||x|-2\big|-1\Big| = \dfrac{x}{2}`, big, with "How many solutions?".
  Line 1: the equation shrinks to the top and figure Z (final zigzag only, NO line y = x/2, so the count stays secret) draws itself; NO dots on the meeting points
  and no count. Line 2 "Hi, I'm Vantee." Line 3: title card "Turn it into a picture", subtitle "count it or measure it".
- **signals**: three cards, trigger phrase highlighted (Mark sweep). Line 0: "**|x| + |y|** is at most…" with a small distance
  segment and a small V. Line 1: "**How many solutions**…" with two small curves crossing. Line 2: "**two random numbers**" and
  "point P **moves** so that…". Line 3: under card 3, a dot slides across, then up, and becomes (x, y); two small icons, a
  shaded region and a curve. Small label "Core Formula: Geometric probability" beside "two random numbers".
- **steps**: four numbered rows: ① Translate ② Draw the key points ③ Read off the answer ④ Check close calls with numbers.
- **demo**: line 0: `|x-1| + |x-5| = 4`, "How many whole numbers x?". Line 1: number line 0 to 7 (x from 300 to 1620, 188.6 px per unit) with
  dots at 1 and 5; a marker x at 2; segments from the marker to 1 and to 5, labelled `|x-1|` and `|x-5|`. Line 2: brace 1–5
  labelled 4. Line 3: the marker glides from 1 to 5; the two segments always tile the brace, "total 4" stays. Line 4: marker at 6:
  segments 5 and 1 stacked, `5 + 1 = 6`, red. Line 5: 1, 2, 3, 4, 5 light up green one by one; "5 whole numbers".
- **safe**: line 0: a small graph, a dot slides on it: "true" green; off it: "false" grey. Line 1: two graphs, the meeting dot
  gets two green ticks. Line 2: magnifying glass on a thick pencil line near a corner: "touch? cross? miss?" → "use numbers".
- **ex1**: lines 0–1: the three conditions as cards, "Area = ?". Line 3: the strip −4 ≤ x ≤ 4 (between vertical lines), then the
  strip −4 ≤ y ≤ 4; their overlap stays. Line 4: square, sides 8 and 8, `8 × 8 = 64`. Line 5: top right quarter glows; `|x| + |y| \le 6`
  becomes `x + y \le 6`. Line 6: the line draws; dots and labels (4, 2) and (2, 4). Line 7: the corner triangle turns red, legs 2 and 2,
  `½ · 2 · 2 = 2`. Line 8: it mirrors into the other three corners; `4 · 2 = 8`. Line 9: the red corners drop away; `64 − 8 = 56`, strong beat.
- **ex2 / try2**: the equation, built on the words: `|x|`, `|x|-2`, `\big||x|-2\big|`, then `-1`, outer bars, `= x/2`.
  "How many real numbers x?" Choices A 2, B 3, C 4, D 6, E 8. PauseCard, `<Countdown seconds={5}>`; no graph on the pause card.
- **ex2-solve** (figure Z, right column = short facts): line 0: `y = left side`, `y = right side`. Line 1: stage 1, label (0, 0). Line 2: slide to 2a,
  then fold to 2b. Line 3: 3a, then fold to 3b. Line 4: corners (0, 1) (1, 0) (2, 1) (3, 0) pop with labels as said; the last ray extends
  off to the right with an arrow. Line 5: the line y = x/2; the half left of 0 gets a light red tint "line < 0 ≤ zigzag".
  Line 6: heights at the ends: at x = 0 `1 > 0`, at x = 1 `0 < ½`; green dot at (2/3, 1/3), counter 1. No coordinates for the dot (not said).
  Line 7: zoom ×4 into (2, 1): `x = 2: line 2/2 = 1, corner 1`, "equal"; green dot, counter 2. Line 8: in the zoom, the zigzag falls away under the
  line on both sides; tag "touch = 1 solution". Zoom out. Line 9: slopes "1 vs ½" as step triangles after x = 3; dot at (6, 3) with `6 - 3 = 3`,
  `6/2 = 3`, counter 3. Line 10: three dots pulse, choice B green (strong beat + chime).
  What makes the count certain (show as a small footer on line 9): straight pieces, compared at their ends: the sketch isn't deciding.
- **ex2-check**: line 0: A 2 = "touch missed"; C 4 = zoom at (2, 1) with the line drawn a hair lower (slope 0.45), two crossings, red.
  Line 1: D "2 × 3 = 6", E "2 × 4 = 8"; a ghost line y = −x/2 on the left, red X, "the line isn't a V".
- **ex3 / try3**: the square only, corners labelled, a moving dot P with dashed PA, PB, PC. Rule `PA^2 + PB^2 = PC^2`, "greatest PD = ?".
  P must sit on the true path whenever the rule is shown as true: take only points
  (4√2·cos t, −4 + 4√2·sin t), t from 20° to 75°. Do NOT draw the circle or a trail. Choices A `8-4\sqrt2`, B `4\sqrt2`, C `8`, D `8+4\sqrt2`, E `40`.
- **ex3-solve** (figure Q left, algebra rows right, one row per line, all stay): line 0: grid fades in. Line 1: coordinates pop at each corner as said, then P (x, y).
  Line 2: right triangle from A to P, legs x and y; row `x^2+y^2 \;+\; (x-4)^2+y^2 \;=\; (x-4)^2+(y-4)^2`. Line 3: both `(x-4)^2` strike out.
  Line 4: `x^2 + 2y^2 = y^2 - 8y + 16`, then `x^2 + y^2 = -8y + 16`. Line 5: `x^2 + y^2 + 8y + 16 = 32` (show `+16` on both sides: `16 + 16 = 32`).
  Line 6: `x^2 + (y+4)^2 = 32`; dot at (0, −4), segment from it to P. Line 7: the circle draws, center label (0, −4), radius `\sqrt{32} = 4\sqrt2`
  (show `32 = 16 \cdot 2`). It passes through B. Line 8: from D a ray straight down through A and the center to F.
  Line 9: D to center labelled 8 (`4 + 4`), center to F labelled `4\sqrt2`; `PD = 8 + 4\sqrt2`, choice D green (strong beat + chime).
  On-screen footer on line 8: "any other path: PD ≤ 8 + radius" (distance D to center to P), the reason the point is really farthest.
- **ex3-check**: line 0: point (0, −4 + 4√2) red, short segment from D, `8 - 4\sqrt2`. Line 1: radius red, then D–center red. Line 2: `8 + 32 = 40`
  red, `r^2 = 32`, `r \ne 32`.
- **traps** (red trap cards): Trap 1 (lines 0–2), origin (480, 490), u = 55: circle center (0, 0), radius 5; diamond (±7, 0) (0, ±7). The sides pass
  7/√2 ≈ 4.95 from the center, so at full size they look like touches: label "touch?" ×4 on line 1. Line 2: zoom into the first quarter; dots at (3, 4) and
  (4, 3), `9 + 16 = 25`, `3 + 4 = 7`; then all eight points (±3, ±4), (±4, ±3); "4" struck, "8". Footer: "a line meets a circle at most twice",
  which makes 8 certain. Line 3 = trap 2: figure Z cropped at x = 4 (two dots, "2?"), then the page widens to show (6, 3).
  Lines 4–5 = trap 3: diamond (±2, 0) (0, ±2), u = 110: area `½ · 4 · 4 = 8`; then its 13 grid points pop in rows 1, 3, 5, 3, 1.
  Lines 6–7: "exact values?" → a wobbly parabola crossing the axis at unlabelled places, arrow to the label "Core Formula: Vieta's formulas".
- **tips**: line 0: one quarter of figure S (first quarter) drawn, then mirrored left, then down. Line 1: a tilted square off the grid slides and
  turns until one corner is on (0, 0) and its sides are on the axes.
- **summary** (screenshot frame): title "Turn it into a picture"; SIGNALS (absolute values · how many solutions? · two things that change);
  STEPS (translate · draw key points · read it off · check close calls); on line 2 three thumbnails: figure S "56", figure Z "3", figure Q "8 + 4√2".
  Memory hook "What does it look like?". Then `SignOff` with text "Keep sketching!" on the last line.

Every number the voice says is on screen at that moment; don't add numbers beyond the ones listed here.

## As built (where the scenes differ from the plan above)

- Every curve comes from `graphs.ts`; `verify.py` checks it against the equations.
- ex3 / try3: map u = 96, P moves on t = 59°–85° only (stays inside the square).
- ex3-solve opens close up (u = 130) and pulls back to u = 50 when the center is named. Footer: "Any other route: PD ≤ (D to center) + radius" (8 isn't said yet).
- Trap 1: u = 41, zoom 90. Trap 3: u = 118. Exact values: a plotted parabola with "?" at its two roots.
- Thumb: the graph stops at x = 3.6, so the solutions can't be counted from it.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 10 Strategy", hook "Just Draw It!", figure Z big (zigzag blue, line dark) with the triple-bar equation. No dots on the
meeting points, no count, never 3.

## Short (`short/`, follow math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! How many whole numbers x make this true?" with `|x-1| + |x-5| = 4` and the number line from
frame 0 → `steps` (15–18 s): the demo (bars become distances, the marker glides between 1 and 5, total stays 4, breaks at 6; five
numbers light up) → `use` (~8 s): Example 1 (square 64, four corners of 2 fall off, 56 on the spoken word) → `reveal` (written by
`challenges.py`: the Example 3 question; the answer is in the full video). Last frame = frame 0's figure. meta `short` is filled in.
After writing `short/narration.json`, run `challenges.py --tts 2026-12-31-turn-it-into-a-picture` so it fills the reveal.

## Render

`render.sh 2026-12-31-turn-it-into-a-picture <poster s>` then `render.sh 2026-12-31-turn-it-into-a-picture - short`, blocking on the markers.
Report: lines reworded, length, any issue you couldn't fix.

## Neutral content (applies to every scene and the short)

The video itself never names a contest: badge `badge="Core Strategy"`, labels "Core Formula: <name>", short chip "Core Strategy".
AMC 10 stays only in the packaging: title, description, tags, playlist and the thumbnail chip.
