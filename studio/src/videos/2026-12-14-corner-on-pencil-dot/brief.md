# Build brief: 2026-12-14-corner-on-pencil-dot

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-963` (difficulty 5). Answer **24** (second
choice, index 1). Variant (same square side 12, M = midpoint of AB, fold C onto M, length MG) answer **10**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different.** Paper-folding videos already exist: `2026-11-15-folded-square-corner` (fold along AM,
height of D'), `2026-12-01-corners-meet-crease`, `2026-11-17-fold-rectangle-a-to-c`, `2026-12-01-diagonal-fold-overlap`.
Ours is a different problem (corner C onto a point of the far side, perimeter of the cut-off triangle). Don't reuse their
grid look: here the paper is a cream "origami sheet" with a pencil dot, and the star visual is the quarter circle (sol2).

Bank prompt (verbatim on the question card): "Square \(ABCD\) has side \(12\), and \(M\) is on side \(AB\) with \(AM = 3\).
The square is folded so that corner \(C\) lands on \(M\), as shown. The fold line meets side \(BC\) at \(E\). The folded edge
that starts at \(M\) (the old side \(CD\)) crosses side \(AD\) at \(G\). What is the perimeter of triangle \(AMG\)?"
Choices (in this order): 21, 24, 27, 30, 36.

Hook pattern: **real-world setup** (assigned): one story line (Wanda's origami square, corner onto a pencil dot), then
the question. No size claim, no method, no choice ruled out.

## LETTER COLLISION
Points are A, B, C, D, E, G, M, T, and choices are normally lettered A–E. The narration NEVER says "choice A/B…".
Show the choice row as five value chips **without letters**. The reveal highlights the **24** chip by value.

## TTS notes
- "Let's call B E y": the variable y is said "why". If `--check` hears "B E why" as "BEY"/"bay", reword minimally
  ("Let's call the length B E y") and list it.
- "A M G" etc. are spelled letters. Never start a line with a bare letter (none do now). Keep the hyphen out of the sign-off.

## Global rules
- Never show 24, a ✓ on the 24 chip, "8/7", "72/7", "75/7" before sol1-scale L3. "21/8" first appears in sol1-crease L5;
  "21" (BEM perimeter) first in sol1-bem L2.
- The pre-pause scenes (intro, question, asked, try1) show NO circle, no T, no right-angle mark at M, no "twice the side",
  no lengths other than 12 and 3.
- Never show the variant's answer 10, "9/2", "4/3", or the sides 6/8/10 of AMG before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- **Figures before each pause are drawn OFF-scale on purpose** (an exact fold ALWAYS measures to perimeter 2 × side = 24, so
  a to-scale drawing leaks the answer by ruler). Use the "pre-pause" coordinates below; at sol1-crease L1 ("Welcome
  back!") morph the figure over ~0.6 s to the "exact" coordinates and keep exact from then on. Same for the variant
  (off-scale in `variant`/`try2`, exact from variant-answer L1). verify.py checks the drawn proportions.
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions (never `\tfrac`).
  Never chain equations (`21 × 8/7 = 24` is one row; `12 − 21/8 = 75/8` is one row; nothing like `a = b + c = d`).
- Answer reveals (sol1-scale L3, sol2b L4, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct value uses success `#21c45d`.

## Shared figure (units → px)
Square side 12 units, **56 px per unit**: A = (260, 800), B = (932, 800), C = (932, 128), D = (260, 128).
Point (x, y) in units (y up) → px (260 + 56x, 800 − 56y). Labels ≥ 48 px, placed outside the shape.
Paper: cream fill `#fff8e8`, outline `#333`. The folded flap (polygon M, E, F, D′) pale purple `#ece8ff` with `#7b61ff`
outline. The folded-away corner region (E, C, D, F) is shown as a faint dashed outline only (the paper is gone from there).
Crease E–F: dashed `#7b61ff`. Folded edge M–D′: solid, 4 px, it is "the old side CD".

| point | pre-pause (off-scale) | exact (after the pause) |
|---|---|---|
| M | (3, 0) | (3, 0) |
| E | (12, 3.28) | (12, 2.625) |
| F (crease on AD, unlabelled) | (0, 11.68) | (0, 11.625) |
| G | (0, 8.24) | (0, 72/7 ≈ 10.286) |
| D′ (unlabelled tip, sticks out left of AD) | (−1.10, 11.28) | (−0.36, 11.52) |
| T (sol2 only) | — | (0.48, 8.64) |

Triangle AMG: fill `#0cc281` at 25% when it is "the triangle we want"; triangle BEM: amber `#f5a524` at 25%.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the square (pre-pause coords) as a cream origami sheet, flap NOT yet folded; a grey pencil dot at M with a tiny
pencil icon beside it. On "folds", corner C swings over the crease (3D-ish flip, ~0.8 s) and lands on the dot; flap
outline appears. Small name pill "Wanda" top-left. No letters/numbers yet except none (no labels in the intro).

### question, 5 lines
Figure shifts to the left half (as placed above); **on L1 start (~4 s) the full prompt card (right side, x 1040–1880,
chip "AMC 8-style" on top) AND the five choice chips (no letters) appear together**, so the whole question is up by ~5 s.
- L1: labels A, B, C, D fade in; "12" on side AB (below) and on side AD (left); "3" under segment AM, and M's label.
  Highlight "side 12" and "AM = 3" in the card. Numbers: 12, 3.
- L2: crease E–F pulses; label E. Highlight "corner C lands on M" / "meets side BC at E".
- L3: the folded edge M–D′ glows; label G where it crosses AD. Highlight that sentence.
- L4: triangle AMG fills green 25%; highlight "perimeter of triangle AMG"; chips pulse one by one as read: 21, 24, 27, 30, 36.
- L5 ("Hi, I'm Vantee."): nothing new.

### asked, 1 line
Arrow from where C was to M ("C → M"). Triangle AMG's three sides get a running outline (AM, then MG, then GA) and a pill
"AM + MG + GA = ?". No new numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm. Figure still off-scale.

### sol1-crease (chapter "Solution 1: mirror and match"), 5 lines
- L1: morph to exact coords. Ghost of corner C at (12,12) faint. Pick a dot on the crease; draw two equal dashed segments
  from it to C and to M with matching tick marks. Then the same for E.
- L2: segments EC and EM with matching ticks; labels "y" on BE, "12 − y" on EC and on EM. Numbers: 12.
- L3: triangle BEM amber, right-angle mark at B; "9" on BM, row `12 − 3 = 9`. Numbers: 12, 3, 9.
- L4: rows `y² + 9² = (12 − y)²` then `y² + 81 = 144 − 24y + y²`. Numbers: 81, 144, 24.
- L5: strike both `y²` terms (one `\cancel` each); row `24y = 63`; row `y = \dfrac{21}{8}`; label BE = 21/8. Numbers: 24, 63, 21/8.

### sol1-bem, 2 lines
- L1: rows `EM = 12 − \dfrac{21}{8}` then `EM = \dfrac{75}{8}` (two rows). Then BE and EM slide/straighten onto side BC: bracket "BE + EM = BC = 12".
  Numbers: 12, 21/8, 75/8.
- L2: row `BE + EM + BM = 12 + 9`, then `= 21` as its own row: "perimeter of BEM = 21" in amber. Then a small red tag
  "not AMG!" pointing at the green triangle. Numbers: 9, 21.

### sol1-angles, 4 lines
- L1: zoom on M. Right-angle mark (purple) at M between ME and MG, label "was corner C". No new numbers.
- L2: the bottom edge AB glows as a straight angle; the angles AMG (green arc) and BME (amber arc) beside the right angle;
  row `∠AMG + ∠BME = 90°`. Numbers: 90.
- L3: in triangle BEM: row `∠BEM + ∠BME = 90°`; then row `∠AMG = ∠BEM` (arc at E turns green to match the arc at M).
  Numbers: 90.
- L4: right-angle marks at A and B; triangle BEM copies and rotates/scales (ghost) onto AMG to show the same shape;
  link AM ↔ BE with matching colour. No new numbers.

### sol1-scale, 3 lines
- L1: row `\dfrac{AM}{BE} = 3 ÷ \dfrac{21}{8} = \dfrac{8}{7}` (or split into two rows). Numbers: 3, 21/8, 8/7.
- L2: row `21 × \dfrac{8}{7}` (no result yet). Numbers: 21, 8/7.
- L3: `= 24` appears; 24 chip turns green with ✓ (strong motion beat), chime at line end. Numbers: 24.

### sol2 (chapter "Solution 2: the hidden circle"), 4 lines
Fresh exact figure, flap shown, crease dashed. Rows on the right.
- L1: double arrow C ↔ M; the old top edge DC (dashed ghost) ↔ folded edge MD′ (same colour), a "swap" icon.
- L2: vertical arrow from M up to the old top edge, label "12"; then its mirror: perpendicular from C to line MD′, label
  "12", meeting it at the (still unlabelled) foot. Numbers: 12.
- L3: quarter circle centred C, radius 12 (px radius 672), drawn from B to D (arc inside the square), `#7b61ff` 4 px, with
  a self-drawing stroke; dots at B and D. Numbers: 12.
- L4: the arc's touch point on MD′ gets a dot + label T at (0.48, 8.64) units → px (287, 316); radius CT dashed with a
  right-angle mark at T.

### sol2b, 5 lines
- L1: small inset: a circle and a point outside it, two touching lines of equal length (tick marks). No numbers.
- L2: on the figure: MT and MB get matching double ticks; GT and GD get matching single ticks. Rows `MT = MB`, `GT = GD`.
- L3: perimeter row `AM + MG + GA`, then morph MG → `MT + TG` → `MB + GD`; regroup as `(AM + MB) + (GD + GA)`; the two
  pieces light up along AB and AD; row `12 + 12` (no result yet). Numbers: 12.
- L4: `= 24` (green), chime at line end. Numbers: 24.
- L5: pill "When to use it: a square's corner folds onto a far side → perimeter = 2 × side". Numbers: 2 (spoken "twice").

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong value; the voiced card is full opacity, others dimmed.
- L1 (21): amber triangle BEM highlighted, card "21 = perimeter of BEM, wrong triangle". Numbers: 21.
- L2: figure: AG with a brace "< 12" (beside side AD = 12), MG inside the full folded edge MD′ (brace "12"). Numbers: 12.
- L3: row `3 + 12 + 12 = 27` as a horizontal "ceiling" bar; label "perimeter < 27". Numbers: 3, 12, 27.
- L4 (27): card "27: all of AD + the whole folded edge". Numbers: 27.
- L5 (30, 36): both chips rise above the ceiling bar and get struck. Numbers: 30, 36.

### variant (chapter "Your turn"), 2 lines
Card "Your turn" + new figure, OFF-scale coords (units): M (6, 0), E (12, 5.40), crease end F (0, 10.75), G (0, 6.66),
D′ (−2.03, 8.92).
- L1: labels A, B, C, D, "12" on AB and AD; M at the midpoint of AB with two equal tick marks (no "6" label until
  variant-answer L1). Numbers: 12.
- L2: MG highlighted, label "MG = ?".

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer, 6 lines
Morph to exact coords: M (6, 0), E (12, 4.5), F (0, 10.5), G (0, 8), D′ (−1.2, 9.6).
- L1: "6" on BM; row `y² + 36 = (12 − y)²`. Numbers: 6, 36, 12.
- L2: rows `24y = 108`, `BE = \dfrac{9}{2}`, `EM = \dfrac{15}{2}`. Numbers: 24, 108, 9/2, 15/2.
- L3: AM ↔ BE linked; row `6 ÷ \dfrac{9}{2} = \dfrac{4}{3}`. Numbers: 6, 4/3.
- L4: row `\dfrac{15}{2} × \dfrac{4}{3}` (no result). Numbers: 15/2, 4/3.
- L5: `= 10`, MG labelled 10 in green, chime at line end. Numbers: 10.
- L6: AG labelled 8; row `6 + 8 + 10 = 24` and a small pill "= 2 × 12". Numbers: 6, 8, 10, 24.

### recap (chapter "Recap"), 3 lines
- L1: crease with a mirror icon, C and M as mirror twins, equal ticks to a crease point.
- L2: the two matching triangles (amber BEM, green AMG) side by side with right angles marked.
- L3: `<SignOff start={at(recap, 2, 0.1)} text="Until the next fold!" />`.

## Thumb (SKILL §7)
`ThumbFrame`, chip "AMC 8 Practice", hook **"Add These Three Sides?"** (96 px; shares no word with the title). Figure: the
folded square big, drawn with the pre-pause OFF-scale coords (no labels except 12 and 3), flap purple, triangle AMG green with a "?" inside, pencil dot at M. No answer, no choices,
no circle.

## Title + thumb-hook candidates
1. "Fold Corner C Onto M: Find the Perimeter | AMC 8 Geometry" (57) + "Add These Three Sides?" ← picked
2. "Square of 12, Corner Folded: Perimeter? | AMC 8 Geometry" (56) + "Where's G?"
3. "Fold a Square's Corner to a Dot | AMC 8 Geometry" (48) + "Perimeter of AMG?"
4. "One Fold, One Dot: Triangle Perimeter? | AMC 8 Geometry" (55) + "Wanda's Corner"
5. "Corner Folded to AM = 3: What's AMG? | AMC 8 Geometry" (52) + "Just One Crease"
Pick 1 over 2: it names the fold action and the asked quantity in the first 40 chars (search words "fold", "perimeter"),
and the thumb hook adds the "add three sides" promise without repeating any title word.
Query test: "AMC 8 paper folding problem", "folded square perimeter triangle", "fold corner of square onto side" → title
has Fold/Corner/Perimeter/AMC 8 Geometry; description line 1 has "folds", "square", "corner", "perimeter", "triangle".
