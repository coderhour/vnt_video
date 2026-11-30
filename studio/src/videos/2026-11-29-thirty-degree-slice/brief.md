# Build brief: 2026-11-29-thirty-degree-slice

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-539` (difficulty 5). Answer **12** (choice B,
index 1). Variant (same picture, square side 9) answer **27**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and a `captions` map gives the ∠ / √ / ½ / ABCD forms (keep it in sync if
you reword). Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080
frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Square \(ABCD\) has side length \(6\). Point \(E\) is on \(BC\) and point
\(F\) is on \(CD\), with \(\angle BAE = \angle DAF = 30^\circ\). What is the area of triangle \(AEF\)?"
Choices (in this order): A 6, B 12, C 18, D 24, E 48.

Hook pattern: **real-world setup + guess prompt** ("Ever cut a pizza slice from the corner of a square? Guess this slice's
area!"). No size claim, no method, rules out no choice. Figure on screen from frame 0.

Near neighbours (NOT the same problem): `2026-11-18-square-two-equilateral` (c1-537: same side-6 square, 30-60-90 at A)
and `2026-11-18-point-in-square-areas`. Don't copy their layouts' wording; this video's ideas are "cut off the corners"
and "30° height".

## Global rules
- Full question card (verbatim) AND the choice row (5 chips A–E) on screen by ~8 s (by question L2 at the latest),
  figure beside it. The choice row stays through try1.
- **Pre-pause (intro, question, asked, try1):** show only the square, the labels A B C D E F, the two lines AE and AF,
  the shaded triangle AEF, the two "30°" arcs (at A, between AB–AE and AD–AF) and the dimension label "6" on AB.
  NO 2√3, 4√3, 36, √3, no altitude, no corner-triangle shading, no 30-60-90 marks, no angle at EAF, no right-angle marks.
- Never show 12, a ✓ on chip B, or "36 − 24" before sol1-answer L3 (the "36 − 24" row may appear at L2 but NOT its
  result). Never show the variant's answer 27 (or 54) before variant-answer L3 / L4: 54 first on L3, 27 first on L4.
  The variant and try2 cards show only the variant question (no choices; it has none).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line (plus the unspoken working
  rows listed below, which are the in-between steps of what's said).
- Math ≥ 48 px, KaTeX rows ≥ 56 px, one idea per row, `\dfrac` for fractions, longest row ends before x ≈ 1880.
- Answer reveals (sol1-answer L3, variant-answer L4) are their own lines: chime at the END of the line, one strong motion beat.
- Colors: shaded triangle AEF primary `#0cc281` (fill ~25 % alpha); corner triangles ABE / ADF secondary `#7b61ff`
  (fill ~20 %), ECF amber; the height in `#7b61ff`; traps `#ef4343`; correct answer `#21c45d`.

## Figures
Square 480 px, A bottom-left (as in the bank). Reference placement (shift as a whole for the layout):
A(720,780) B(1200,780) C(1200,300) D(720,300). Labels outside the corners as in the bank SVG; "6" centered under AB.

**Pre-pause figure (intro → try1): OFF-SCALE.** The bank SVG is to scale (its triangle is 1/3 of the square → measures
as 12). Draw the two "30°" angles at **37°**: E(1200,418.3), F(1081.7,300). Measured against the labelled side 6 the
drawn triangle is 7.8 → nearest 6, not 12 (checked in verify.py). Keep the "30°" arc labels (radius ~70 px from A).
**Post-pause figure (sol1-plan onward): TRUE SCALE**, 30°: E(1200,502.9), F(997.1,300). Morph off-scale → true at
sol1-plan L1 (E slides down BC, F slides left along CD; ~0.8 s). Everything after uses the true-scale figure, because
"half of an equilateral triangle" and the height picture must be honest.
True-scale helpers: BE = DF = 277.1 px (2√3), CE = CF = 202.9 px. Foot of the height from F on AE:
H = A + (AF·cos30°)·(unit AE) → AE length 554.3 px, AH = 480.0 px along AE: H(1135.7,540.0); FH = 277.1 px.

## Scenes
### intro (chapter "The question" at 0:00), 1 line
Off-scale figure, big, centered; shaded triangle AEF gently pulses on "this slice's area"; a "?" inside it. A small
"Guess first!" pill on "Guess". Numbers on screen: 6, 30°.

### question, 4 lines
L1 "Hi, I'm Vantee.": figure shrinks to the right half, verbatim question card appears left. L2: highlight "side length 6",
"E on BC", "F on CD" (pulse E and F on the figure). L3: highlight "∠BAE = ∠DAF = 30°" (pulse the two arcs) and
"area of triangle AEF". L4: the five chips slide in one per value as read: 6, 12, 18, 24, 48.

### asked, 2 lines
L1: AE and AF glow, one after the other, each with its 30° arc. Numbers: 30. L2: dots on E (on BC) and F (on CD), then
the shaded triangle glows; a "Area = ?" tag. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + chips + off-scale figure still visible, calm.

### sol1-plan (chapter "Solution 1: cut off the corners"), 2 lines
L1: morph to TRUE scale (see Figures). Then the three corner triangles fill in: ABE, ADF (purple), ECF (amber), with a
row `AEF = square − ABE − ADF − ECF`. No numbers.
L2: row `6 × 6 = 36` under the square. Numbers: 6, 36.

### sol1-legs, 5 lines
Zoom/isolate triangle ABE (or highlight it big on the figure, others dimmed).
- L1: right-angle mark at B, the 30° arc at A, then a 60° arc at E; tag "30-60-90". Numbers: 30, 60, 90.
- L2: side picture: an equilateral triangle (all three 60°) split by its altitude into two 30-60-90 halves; the half's
  longest side (the full equilateral side) labelled "2", its short leg "1" (half the base). Row `longest = 2 × short`.
  Numbers: 2 (and the 1 of the next line may appear here, it's the "half").
- L3: on the half: row `2² − 1² = 3` → long leg labelled `√3`. Row `long = √3 × short`. Numbers: 2, 1, 3, √3.
- L4: back on ABE: AB labelled "6" as the long leg; rows `BE = 6/√3` then the unspoken working `= 6√3/3` then `= 2√3`;
  BE labelled "2√3". Numbers: 6, √3, 2√3.
- L5: mirror ABE across the diagonal AC onto ADF (a flip animation); DF labelled "2√3". Numbers: 2√3.

### sol1-corners, 5 lines
- L1: row `ABE = ½ × 6 × 2√3 = 6√3` (written inside/next to the purple triangle ABE). Numbers: ½, 6, 2√3, 6√3.
- L2: `ADF = 6√3` beside ADF. Numbers: 6√3.
- L3: ECF highlighted; CE and CF each labelled `6 − 2√3` (show it as "6 minus the 2√3 piece": brace the side BC = 6 split
  into BE = 2√3 and EC). Numbers: 6, 2√3.
- L4: unspoken working row first: `(6 − 2√3)² = 6² − 2·6·2√3 + (2√3)²`, then `= 36 − 24√3 + 12`. Numbers: 36, 24√3, 12.
- L5: rows `= 48 − 24√3` (unspoken working) then `ECF = ½ (48 − 24√3) = 24 − 12√3`. Numbers: 24, 12√3.
  (The "48" here is a working step, not the choice; don't touch the choice chips.)

### sol1-answer, 3 lines
- L1: unspoken working row `6√3 + 6√3 = 12√3` first, then `36 − 12√3 − (24 − 12√3)` → `= 36 − 12√3 − 24 + 12√3`.
  Numbers: 36, 12√3, 24.
- L2: both 12√3 terms struck out together (a `\cancel` on each, same color), leaving `36 − 24`. Do NOT show the result.
- L3: `= 12`, the shaded triangle glows green, chip B turns green with a ✓ (strong motion beat; chime at line end).
  Numbers: 12. (No "⅓ of 36" here; that is said only in traps L5.)

### sol2 (chapter "Solution 2: a thirty-degree height"), 7 lines
Fresh true-scale figure.
- L1: at A: arcs 30° (BAE), 30° (DAF), and the middle angle EAF filling in with a "?" then "30°"; row `90° − 30° − 30° = 30°`.
  Numbers: 90, 30.
- L2: AE highlighted; in ABE, BE = 2√3 → row `AE = 2 × 2√3 = 4√3`; AE labelled 4√3; then AF labelled 4√3.
  Numbers: 2, 2√3, 4√3.
- L3: AE becomes the base (thick); drop FH ⟂ AE: draw the dashed segment from F to H(1135.7,540.0) with a right-angle
  mark at H; label "height". No numbers.
- L4: shade triangle AFH (purple); arcs at A (30°) and right angle at H; tag "30-60-90"; FH glows as the side across from
  the 30° arc. Numbers: 30, 60, 90.
- L5: rows `height = AF / 2` then `4√3 / 2 = 2√3`; FH labelled 2√3. Numbers: 4√3, 2, 2√3.
- L6: row `½ × 4√3 × 2√3`, then unspoken working `= ½ × 8 × 3` (show 4·2 = 8, √3·√3 = 3), then `= 12` with a green
  check. Numbers: ½, 4√3, 2√3, 12.
- L7: pill "When to use it: two sides meet at 30° → the height is half of one side". Numbers: 30.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its chip; voiced card full opacity, others dimmed.
- L1–L2 (D, 24): card row `4√3 × 2√3 = 24` (Solution 2's base × height, so the kid sees where 24 came from) with the
  "½" shown missing (red gap). L2: a rectangle 4√3 by 2√3 on AE with triangle AEF inside covering half of it (draw the
  rectangle on base AE with height FH; the triangle is exactly half). Strike the `= 24` area row. Numbers L1: 24, ½.
  L2: 24.
- L3 (E, 48): row `4√3 × 4√3 = 48`; AE and AF glow red as "slanted sides", "no ½" tag; strike. Numbers: 48, 4√3, ½.
- L4–L5 (C, 18): square with its diagonal BD, half (triangle ABD) shaded red, row `half the square = 18` (36 is not said). L5: our triangle AEF
  overlaid green, visibly thinner; row `AEF = ⅓ of the square` (no 12 and no 36 in this row: the voice says neither).
  Numbers L4: 18. L5: ⅓.
- L6–L7 (A, 6): row `½ × 2√3 × 2√3 = 6`; L7: AE labelled 4√3 next to BE = 2√3, "twice as long" brace; strike the row.
  Numbers L6: 6, 2√3, ½. L7: 4√3.
(Every trap number is checked in verify.py. D is the bank's own choice note; C, E, A are "what you'd get if…" stories.)

### variant (chapter "Your turn: a bigger square"), 2 lines
True-scale figure re-labelled: side "9", the two 30° arcs, triangle AEF shaded, "Area = ?". L1: "9" pops. L2: arcs
pulse. Numbers: 9, 30. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Bigger square: the answer"), 4 lines
- L1: rows `BE = 9/√3` → (unspoken) `= 9√3/3` → `= 3√3`; `AE = 2 × 3√3 = 6√3`. Numbers: 9, √3, 3√3, 6√3.
- L2: AF labelled 6√3; height FH dashed with right-angle mark; row `height = 6√3 / 2 = 3√3`. Numbers: 6√3, 3√3.
- L3: rows `6√3 × 3√3 = 54` (unspoken working `18 × 3`), then `½ × 54 = ?` (no result yet). Numbers: 54, ½.
- L4: `= 27`, green badge (chime at line end). Numbers: 27.

### recap (chapter "Recap"), 3 lines
- L1: card "Pick a side as the base → find the height with a 30-60-90 triangle". Numbers: 30, 60, 90.
- L2: a small 30-60-90 triangle: the leg across from the 30° arc labelled "short = ½ longest". Numbers: 30, ½.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep slicing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Big a Slice?"**. Figure: the OFF-SCALE square (37° drawing) big, triangle
AEF shaded green, the two "30°" arcs and the "6". Never 12, no choice row, no 2√3 / 4√3, no height.

## Title + thumb-hook candidates
1. `Two 30° Lines in a Square: Triangle Area? | AMC 8 Geometry` (58) + "How Big a Slice?" ← **picked**
2. `Pizza Slice From a Square's Corner: Area? | AMC 8 Geometry` (58) + "30° on Each Side?"
3. `Triangle AEF in a Side-6 Square | AMC 8 Geometry` (48) + "How Big a Slice?"
4. `30° and 30° From One Corner: Find the Area | AMC 8 Geometry` (59) + "Slice Size?"
5. `Side-6 Square, Two 30° Lines: Shaded Area? | AMC 8 Geometry` (60) + "Guess the Slice!"
#1 beats #2: it carries the search words a parent types ("30°", "square", "triangle area") in the first 40 chars, while
#2's "pizza" is a hook nobody searches; the thumb carries the pizza/slice idea instead (no shared word with the title).
Query test: "AMC 8 triangle in square area", "30 degree triangle inside square area" → square, triangle, area, 30° all in
the title; "30-60-90" in description line 4.

## meta.json
Written at `videos/2026-11-29-thirty-degree-slice/meta.json`. Add the chapter lines from tts.py after the description's
last line (blank line before), then "Sound effects: Freesound (CC0)." like other videos.
