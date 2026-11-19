# Build brief: 2026-11-19-pick-shoelace

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). App-first video (`"mp4": "pending"` in meta.json). Model videos for the code shape: `2026-11-12-slope-distance-midpoint`
(coordinate plane, staircase rows), `2026-11-01-lattice-triangle-10` (dot grids, Pick), `2026-11-19-am-gm` (newest brief/narration
conventions). No `question_id`: `meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-pick-shoelace"`. Badge (Explainer
`badge` prop): `AMC 10 Core Formula`.

`narration.json` (74 lines, ≈ 1,215 words, ≈ 7:20) and `verify.py` are the contract: do not change maths or meaning (reword only
for TTS, and list every reworded line). `"caption_digits": true` plus a `"captions"` map for every line with coordinates, letters,
fractions or ×/−; keep it in sync if you reword. Line numbers below are 1-based within each scene (`L1` = the scene's first line;
`at(scene, i)` is 0-based, so L1 = `at(scene, 0)`). The challenge scenes (last video's challenge / your challenge) are NOT in
`narration.json`: `challenges.py` adds them later, just before `summary`. Don't build them by hand.

Chapters: "The formula" = intro + hello (≈ 11 s; `hello` has `hold: 0.8` as insurance; `tts.py`'s chapter list must show ≥ 10 s,
else raise that hold). `says-shoelace`, `edges`, `proof-pick`, `*-solve`, `*-wrong`, `tips` deliberately
have no chapter. Likely TTS trouble spots (only reword if `--check` flags them): "Pick's" (heard "picks" is fine, "pics" isn't),
the letter "I" as a variable ("that's I", "I equals A": if it blurs, try "that's capital I" and keep the caption), "a b over two",
"c d over two", "a d minus b c" (letters said one by one), "n, one; and one, n", "seven hundred three".

## Colours (one per quantity, whole video, figure AND KaTeX)
- **I** (dots strictly inside) = primary green `C.primary` #0cc281: filled dots r = 13 px, and the letter `I` in every formula.
- **B** (dots on the edge, corners included) = violet `C.violet` #7b61ff: filled dots r = 13 px, letter `B` in every formula.
- **A** (area) = blue `C.blue` #3c83f6: the shape's pale fill `rgba(60,131,246,0.12)` with a 4 px blue outline, letter `A` in formulas.
- Plain grid dots: `#c9ced8`, r = 7 px. Axes: slate `C.muted` 3 px.
- Shoelace **down** diagonals (↘, added) = amber `C.amber` #f59f0a: arrows and the down products / down sum.
- Shoelace **up** diagonals (↗, subtracted) = rose `#db2777`: arrows and the up products / up sum.
- Proof corner triangles (only while they move): T1 `#e0f2fe`/#0284c7, T2 `#fce7f3`/#db2777 outline lighter `#f9a8d4`, T3 `#f1f5f9`/#64748b.
  (Pieces, not variables. Do not use green/violet/blue fills for them.)
- Traps / wrong rows = red `C.red`; correct answers = success-green chip `C.green`.
- Formula cards (≥ 96 px):
  - Pick: `{\color{#3c83f6}A} = {\color{#0cc281}I} + \dfrac{{\color{#7b61ff}B}}{2} - 1`
  - Shoelace: `{\color{#3c83f6}A} = \dfrac{1}{2}\left|\,\textstyle\sum ({\color{#f59f0a}x_i y_{i+1}} - {\color{#db2777}x_{i+1} y_i})\right|`
    (keep the subscripts ≥ 48 px rendered; if too small, render the card at 110 px).

## The shoelace column (used in says-shoelace, ex1, ex2, ex3, traps; build ONE component)
A two-column table of corners `x | y`, one row per corner, in order, with the FIRST corner repeated as a last row (in muted ink,
with a small "repeat" tag). Row height ≥ 64 px, digits ≥ 56 px. Between each row and the next: an amber arrow from x (upper-left)
down to y (lower-right) and a rose arrow from x (lower-left) up to y (upper-right). The two arrows of a row pair cross like a lace.
Products appear in two side columns: amber "down" column to the right of the table, rose "up" column to the left (or right, after
the amber one; pick one and keep it). Sums under each column, then the row `\text{down} - \text{up} = …`, then `\tfrac12(…)`.
Arrow i lights up exactly when its product is said; never show a product before its word.

## Figure H: the hook quadrilateral (intro, hello, says-pick, says-shoelace, edges, summary, Thumb)
Corners in order (counterclockwise): (0,1), (4,0), (5,3), (2,5). Dot grid x 0…6, y 0…6.
Scale 100 px per unit, maths y up: pixel = (260 + 100x, 800 − 100y). So corners → (260,700), (660,800), (760,500), (460,300).
Grid spans x 260…860, y 200…800. Right panel (x ≥ 960) is for formulas / the column.
- Inside dots (13, I): (1,1) (1,2) (2,1) (2,2) (2,3) (2,4) (3,1) (3,2) (3,3) (3,4) (4,1) (4,2) (4,3) (verify.py prints this list).
- Edge dots (5, B): the 4 corners + (1,3) (on the side from (0,1) to (2,5)).
- intro L1 (frame 0): grid + filled shape outline visible at frame 0 (outline draw-on may run 0…15 frames). On "Thirteen dots inside"
  the 13 inside dots turn green one after another in reading order (a fast ripple, ~1.5 frames apart) with a counter `13` (green,
  64 px) beside the figure; on "five on the edge" the 5 edge dots turn violet with counter `5`; on "fourteen and a half" a blue chip
  `\text{area} = 14\tfrac12` pops (moderate beat, it's the hook surprise). No formula yet.
- hello L1: figure stays, dimmed to 60 %. L2: two small cards fly in on the right: "dots → area" and "corners → area".
- says-pick L1: title pill "Pick's theorem"; the corners pulse (grid points). L2: on "strictly inside: that's I" the green dots pulse +
  label `I = 13` (green) appears near the counter; on "on the edge, corners included: that's B" the violet dots pulse + `B = 5`.
  L3: the Pick formula card builds term by term on the right (A, =, I, +, B/2, −1, each on its word).
  L4: row under it `13 + 2\tfrac12 - 1 = 14\tfrac12` (each number on its word; `2\tfrac12` with a small `= \tfrac{5}{2}` under it), green check.
  L5: condition chips (≥ 48 px): "straight sides", "no crossing", "no holes", plus "corners on grid points" (from L1).
- says-shoelace: the figure stays left; corners get coordinate labels (48 px) `(0,1)`, `(4,0)`, `(5,3)`, `(2,5)`, placed outside the
  shape. L1: title pill "Shoelace formula". L2: the column builds (rows in order, each corner pulses as its row appears; arrows along
  the outline show the walking direction), then the repeat row `(0,1)`. L3: amber arrows + products `0, 12, 25, 2` (0·0, 4·3, 5·5, 2·1)
  one per word, sum `39`. L4: rose arrows + products `4, 0, 6, 0` (4·1, 5·0, 2·3, 0·5), sum `10`.
  L5: rows `39 - 10 = 29`, `\tfrac12 \cdot 29 = 14\tfrac12`, then the blue area chip from the hook flies in next to it: "Same area!" ✓.
  L6: the shoelace formula card (general form, above) replaces the column; chips "in order (either way)" and `|\ldots|` "drop a minus".
- edges L1: the side (0,1)→(2,5) glows violet; a staircase shows its run `2` (right, amber-free: use ink) and rise `4` (up).
  On "hops between dots in equal steps" two hop arcs jump (0,1)→(1,3)→(2,5).
  L2: row `\gcd(2, 4) = 2` hops; the middle dot (1,3) pulses: "1 dot in between".
  L3: each side lights in turn with its hop count `1`, `1`, `1`, `2` (sides in walking order: (0,1)→(4,0), (4,0)→(5,3), (5,3)→(2,5),
  (2,5)→(0,1)); row `1 + 1 + 1 + 2 = 5 = B` (violet B). Tag: "each hop ends on one edge dot".

## Figure S: the shoelace proof (proof-shoelace) — THE key visual, build it exactly
Triangle O = (0,0), P = (5,1), Q = (2,4). Box [0,5] × [0,4]. Scale 110 px, pixel = (200 + 110x, 780 − 110y):
O → (200,780), P → (750,670), Q → (420,340), box corners (200,780) (750,780) (750,340) (200,340). Axes from O, x to pixel 820,
y up to 280. Equation rows on the right, x ≥ 900, ≥ 56 px, one idea per row, each row must end before x ≈ 1880.
Labels are LETTERS only (a, b, c, d), never 5, 1, 2, 4.
- L1: axes + O label; triangle OPQ draws (blue outline, pale blue fill).
- L2: labels `P(a, b)` and `Q(c, d)` (48 px) on their words. Then the box draws (ink, dashed 3 px) on "Draw the box": brace OUTSIDE
  the box under the bottom edge, (0,0)–(a,0) = `a`; brace outside the left edge, (0,0)–(0,d) = `d`; brace outside the right edge,
  (a,0)–(a,b) = `b`; brace outside the top edge, (0,d)–(c,d) = `c`. Braces sit ≥ 60 px outside the box so sliding pieces never
  cover them (or fade the braces to 30 % while pieces move).
- L3: the three corner triangles tint (T1, T2, T3 colours), one at a time (~20 frames each), then each slides OUT of the box by
  ~50 px (T1 down, T2 left, T3 up-right), keeping its tint and outline. The main triangle stays.
  - T1 (bottom): O, (a,0), P — legs a (bottom) and b (right).
  - T2 (left): O, (0,d), Q — legs d (left) and c (top).
  - T3 (top-right): P, (a,d), Q — legs (c,d)–(a,d) = a − c (top) and (a,b)–(a,d) = d − b (right).
- L4: rows (each on its words): `\text{box} = ad`, `T_1 = \dfrac{ab}{2}`, `T_2 = \dfrac{cd}{2}` (T1 and T2 flash as named).
- L5: T3 flashes; its leg labels `a - c`, `d - b` appear on it; row `T_3 = \dfrac{(a-c)(d-b)}{2}`, then its own row
  `(a-c)(d-b) = ad - ab - cd + bc` (the expansion, each term on its word).
- L6: the big row `ad - \dfrac{ab}{2} - \dfrac{cd}{2} - \dfrac{ad - ab - cd + bc}{2}`, then the cancelling: `ab/2` pairs with `+ab/2`,
  `cd/2` with `+cd/2` (strike each pair with a matching \cancel, every cancelled term struck), `ad - ad/2 = ad/2`; result row
  `= \dfrac{ad - bc}{2}` boxed blue. The three pieces fade away; the triangle stays.
- L7: on "a times d" an amber arrow joins `a` to `d` in a mini 2-row column `a | b` over `c | d`; on "minus c times b" a rose arrow joins
  `c` to `b`. Tag "a shoelace pair!". Short whoosh + pop.
- L8: switch to Figure F (fan). Pentagon (3,−1), (4,3), (−1,4), (−3,0), (−1,−3), counterclockwise, around O.
  Scale 80 px, pixel = (500 + 80x, 520 − 80y): corners → (740,600), (820,280), (420,200), (260,520), (420,760); O → (500,520).
  Five slices O-P1-P2, … light up ONE AT A TIME (~30 frames each, own pale tint), and a matching row appears on the right:
  `\tfrac12(x_1y_2 - x_2y_1)`, `\tfrac12(x_2y_3 - x_3y_2)`, … (symbols only, no numbers). Then a brace: "sum = the shoelace formula".
- L9: the origin slides LEFT while the pentagon stays put: the shape is now the pentagon shifted +5 in x,
  (8,−1), (9,3), (4,4), (2,0), (4,−3), with O outside on the left; pixel = (100 + 80x, 520 − 80y), so the corners keep their pixels
  and O moves from (500,520) to (100,520). Redraw the five slices from the new O, one at a time: the three slices on edges
  (8,−1)→(9,3), (9,3)→(4,4), (4,−3)→(8,−1) in pale blue with `+`; the two on the edges FACING O, (4,4)→(2,0) and (2,0)→(4,−3), in
  red-dashed outline with `−`: "counts negative". The red slices exactly cover the blue overhang outside the shape (the region between
  O and the near edges); that overhang flashes and fades, tag "the extra cancels". (verify.py: pairs 33, 24, −8, −6, 20, sum 63, the
  same as before; numbers NOT on screen.) Hold 1 s.

## Figure R: Pick's proof (proof-pick)
- L1: a 5 × 3 rectangle on a dot grid: corners (0,0) (5,0) (5,3) (0,3). Scale 110, pixel = (260 + 110x, 760 − 110y) → x 260…810,
  y 430…760. On "eight dots inside" the 4 × 2 inside dots turn green (counter `8`); on "sixteen on the edge" the 16 edge dots turn
  violet (counter `16`).
- L2: row `8 + \dfrac{16}{2} - 1 = 15` (each on its word), then `5 \times 3 = 15` ✓. Then on "same algebra works for any rectangle":
  rows `(w-1)(h-1) + \dfrac{2w + 2h}{2} - 1`, `= wh - w - h + 1 + w + h - 1`, `= wh` ✓ (small, 48 px, under the numbers).
- L3: switch to the glue figure: L = [0,3] × [0,2] and R = [3,5] × [0,2], scale 120, pixel = (260 + 120x, 760 − 120y). They start
  60 px apart (L at its spot, R shifted right), each with its own outline and its own dot colours. Under each: `6` and `4`
  (its Pick count: `2 + \tfrac{10}{2} - 1 = 6`, `1 + \tfrac{8}{2} - 1 = 4`, small). On "glue" R slides left until the edges meet
  at x = 3. The seam dot (3,1) is drawn as TWO violet half-dots (left half from L, right half from R); on "Now it's one inside dot"
  the two halves merge into one full GREEN dot. Tag "½ + ½ = 1".
- L4: the end dots (3,0) and (3,2): each is two half-dots; on "lose a half each" one half of each fades (tag "−½ each"). The two
  `-1` chips (one under each shape) merge into one `-1` (tag "+1 back"). Then the union count `4 + \tfrac{14}{2} - 1 = 10` and
  `6 + 4 = 10` ✓ pop. Rule pill: "glue → counts add" (also "cut → counts subtract").
- L5: a 6 × 4 rectangle [0,6] × [0,4] (scale 100, pixel = (260 + 100x, 780 − 100y)); its diagonal from (0,4) to (6,0) draws
  (it passes the dot (3,2), drawn violet). The two halves tint (left-bottom one blue-pale, top-right one amber-pale); the top-right
  half lifts, turns half a turn (180°) and drops exactly onto the other half (matching!), then returns. Rows (words, no numbers):
  `\text{half} + \text{half} = \text{rectangle}`, `\Rightarrow \text{each half} = \tfrac12\,\text{rectangle}` ✓ "right triangles ✓".
- L6: two mini panels side by side: (left) Figure S's triangle in its box with the three corner pieces (it's also "a box with corner
  pieces cut off"); (right) Figure H split by its diagonal (0,1)–(5,3) into two triangles. Tags "cut ✓", "glue ✓".
- L7: tie-back card "Pick = gluing and cutting rectangles" (≥ 72 px). Hold 1 s.

## Example 1: the triangle (ex1, ex1-solve; bank c1-282 d1, shown WITHOUT choices)
Figure: triangle (1,1), (7,3), (3,6), scale 85, pixel = (220 + 85x, 800 − 85y) → (305,715), (815,545), (475,290). Axes 0…8, 0…7
with faint grid lines (no dots yet). Corner labels `(1,1)`, `(7,3)`, `(3,6)` (48 px). Column on the right (x ≥ 960).
- ex1 L1: header "Example 1"; question card "Area of the triangle with corners (1, 1), (7, 3), (3, 6)?"; the triangle draws.
- ex1-solve L1: tag "corners → shoelace"; the column builds: (1,1), (7,3), (3,6), repeat (1,1).
- L2: amber products `3, 42, 3` (1·3, 7·6, 3·1) on their words, sum `48`.
- L3: rose products `7, 9, 6` (7·1, 3·3, 1·6), sum `22`.
- L4: rows `48 - 22 = 26`, `\tfrac12 \cdot 26 = 13`; answer chip `13` green on "thirteen!", chime at END of the line.
- L5: the dot grid fades in (dots at every whole point x 0…8, y 0…7). The 12 inside dots turn green (counter `12`); the 4 edge dots turn
  violet (3 corners + (4,2) on the long bottom side, which gets a small pulse "midpoint"); row `12 + \dfrac{4}{2} - 1 = 13` ✓.

## Example 2: dots inside (ex2, try2, ex2-solve, ex2-wrong; bank c1-438 d3, choices 29, 30, 31, 32, 35 → (B) 30)
**No dot grid in this example, ever** (30 dots would be countable during the pause). Axes only, no grid lines.
Triangle (0,0), (9,3), (3,8), scale 60, pixel = (240 + 60x, 800 − 60y) → (240,800), (780,620), (420,320). Corner labels in 48 px.
- ex2 L1: header "Example 2 · AMC 10-style"; question card with the three corners; the triangle draws on the corners' words.
  L2: question "How many grid points lie strictly inside?". L3: choice chips (A) 29 (B) 30 (C) 31 (D) 32 (E) 35, each on its word.
- try2: pause card; figure + question + choices only. `<Countdown seconds={5}>`.
- ex2-solve L1: row `{\color{#0cc281}I} = {\color{#3c83f6}A} - \dfrac{{\color{#7b61ff}B}}{2} + 1` (the Pick card rearranged: the `-1`
  visibly hops across the `=` and becomes `+1`, and `B/2` hops across and becomes `- B/2`).
- L2: mini column (0,0), (9,3), (3,8), repeat (0,0); amber `0, 72, 0` with `9 × 8 = 72` highlighted on its word; rose `0, 9, 0`
  with `3 × 3 = 9`; tag "the rest are 0".
- L3: rows `72 - 9 = 63`, `A = \dfrac{63}{2}` (blue).
- L4: the side (0,0)→(9,3) glows; run `9`, rise `3`, `\gcd(9,3) = 3` hops; the two dots (3,1) and (6,2) appear on it in violet
  (pixels (420,740), (600,680)); the other two sides flash `1` hop each; row `B = 3 + 1 + 1 = 5` (violet).
- L5: rows `I = \dfrac{63}{2} - \dfrac{5}{2} + 1`, `= \dfrac{58}{2} + 1 = 29 + 1 = 30`. Answer chip (B) 30 green on "thirty!",
  chime at END of the line.
- ex2-wrong L1: (A) 29 grey + red row `\dfrac{63}{2} - \dfrac{5}{2} = 29` "no +1"; (C) 31 grey + red row
  `\dfrac{63}{2} - \dfrac{3}{2} + 1 = 31` "corners only".
- L2: (D) 32 and (E) 35 grey with tag `> A = 31\tfrac12`; row `\dfrac{B}{2} - 1 > 0` (B ≥ 3) `\Rightarrow I < A`.

## Example 3: find n (ex3, try3, ex3-solve, ex3-wrong; bank c1-949 d4, choices 19, 20, 21, 28, 38 → (B) 20)
**Pre-pause figure is generic and off-scale**: drawn with n = 5 but labelled with letters only. Triangle (0,0), (5,1), (1,5), scale
100, pixel = (240 + 100x, 800 − 100y) → (240,800), (740,700), (340,300). No grid dots, no grid lines. Labels `(0,0)`, `(n,1)`, `(1,n)`.
Never print 20, 19, 190-as-answer, or n = 5.
- ex3 L1: header "Example 3 · challenge"; triangle + corner labels on their words. L2: tag `n > 1` (whole number) and the
  question "Exactly 190 grid points strictly inside" (190 in green, the I colour). L3: "What is n?" + chips (A) 19 (B) 20 (C) 21
  (D) 28 (E) 38.
- try3: pause card; figure + question + choices only.
- ex3-solve L1: mini column (0,0), (n,1), (1,n), repeat (0,0): amber `n \cdot n`, rose `1 \cdot 1` (other products 0, tagged);
  row `A = \dfrac{n^2 - 1}{2}` (blue).
- L2: side (0,0)→(n,1) glows, run `n`, rise `1`, `\gcd(n,1) = 1` → "1 hop". L3: side (1,n)→(0,0) glows, "1 hop".
- L4: the long side (n,1)→(1,n) glows; staircase `n - 1` left, `n - 1` up; `\gcd(n-1, n-1) = n - 1` hops; draw hop arcs along it
  (4 arcs on the n = 5 drawing are fine, but no count label other than `n - 1`).
- L5: row `B = 1 + 1 + (n - 1) = n + 1` (violet).
- L6: row `I = \dfrac{n^2 - 1}{2} - \dfrac{n + 1}{2} + 1`.
- L7: in-between rows on screen (the voice skips the middle one): `= \dfrac{n^2 - n - 2}{2} + 1`, `= \dfrac{n^2 - n}{2}`,
  `= \dfrac{n(n-1)}{2}`.
- L8: rows `\dfrac{n(n-1)}{2} = 190`, `n(n-1) = 380`, `380 = 20 \times 19`, `n = 20`. Answer chip (B) 20 green on "So n is twenty",
  strong motion beat (the chip scales in with a burst, the triangle re-labels `(20,1)`, `(1,20)`), chime at END of the line.
- ex3-wrong L1: (A) 19 grey + red row `\dfrac{n(n+1)}{2} = 190 \Rightarrow n = 19` with tag "wrong neighbour".
- L2: (C) 21, (D) 28, (E) 38 grey; small table `21 → 210`, `28 → 378`, `38 → 703` (each vs 190, red ≠).

## Traps (hold 0.5)
- L1–L2, Figure Q (bank c1-287's quadrilateral): (0,0), (8,2), (6,8), (1,6), scale 60, pixel = (200 + 60x, 800 − 60y) →
  (200,800), (680,680), (560,320), (260,440). L1: drawn in order, pale blue fill, chip `A = 40`.
  L2: a second copy (right, same scale, shifted x + 700) walks the swapped order (0,0) → (8,2) → (1,6) → (6,8) → back: the path
  draws as a red bow-tie (the two crossing segments flash at the crossing). Red chip `A = 9` ✗ (no working rows: 56, 38, 18 are never said);
  pill "go around in order!".
- L3: red row `48 - 22 = 26` ✗ (no ½) next to green `\tfrac12 \cdot 26 = 13` ✓ (Example 1's numbers).
- L4: dot grid x 0…3, y 0…3, scale 120, pixel = (260 + 120x, 760 − 120y). Square with corners (½,½), (2½,½), (2½,2½), (½,2½)
  → pixels (320,700), (560,700), (560,460), (320,460), blue outline, OFF the dots. The 4 inside dots (1,1), (1,2), (2,1), (2,2) turn
  green. Chips `A = 2 \times 2 = 4`, `I = 4`.
- L5: the edges glow, `B = 0` (no violet dots anywhere); red row `4 + \dfrac{0}{2} - 1 = 3 \ne 4` ✗.
- tips L1: pill "Pro tip"; row `A = I + \dfrac{B}{2} - 1` with a brace "whole number, or a half" and a red chip `\tfrac13` ✗ "check again".

## Summary (the screenshot frame; hold 2)
- L1: Pick card big (left) + Figure H mini with green/violet dots; chip "corners on grid points".
- L2: shoelace card (right) + a mini lace column (two crossed arrows, amber/rose); chip "corners in order".
- L3: three mini reminders on their words: "Triangle: area 13", "Dots inside: 30", "Find n: n = 20".
- L4: `<SignOff start={at(scene, 3, 0.6)} text="Happy dot counting!" />`.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Count Dots, Get Area?` (96 px; check the 560 px column), figure: Figure H big with
the 13 green inside dots and 5 violet edge dots, pale blue fill. The Pick formula `A = I + \frac{B}{2} - 1` may sit small under it.
Never an example's answer (no 13, 30, 20) and no `14½`.

## Meta
`videos/2026-11-19-pick-shoelace/meta.json` is written (title, description without chapters, tags, `mp4: pending`). Insert the
chapter list from `tts.py` into the description after the third paragraph (before the "Vantee is not affiliated" footer). No
`pinned_comment` and no `short` block yet (`challenges.py` writes the pinned comment and short data later).
Copy the two sfx files and `FREESOUND-CREDITS.md` into `public/2026-11-19-pick-shoelace/sfx/` as usual.
