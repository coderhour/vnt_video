# Build brief: 2026-12-01-rhombus-diagonal-sum

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-358` (difficulty 5). Answer **336** (Choice B,
index 1). Variant (rhombus, side 17, diagonals add to 46) answer **240**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (sol2/trap lines with x, y have caption overrides: x², 2xy, xy/2).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A rhombus has side length \(25\). The sum of the lengths of its two diagonals
is \(62\). What is the area of the rhombus?"
Choices (in this order): A 168, B 336, C 625, D 672, E 961.

Hook pattern: **plain question / claim** ("Nobody tells us this rhombus's diagonals. Only their total: sixty-two. What's
its area?"). Trap-first was assigned but dropped: every wrong choice is a one-step transform of 336 (half, double, 25², 31²),
and the side-squared trap 625 sits next to the answer, so naming any trap would point at 336. No size word, no method word.

## Global rules
- Never show 336, a ✓ on the 336 chip, "84", "7, 24", "14", "48" or "4 × 84" before sol1-area L4 except as listed per line
  (sol1-triple L2 shows the triple 7-24-25 as one of two candidates; sol1-area L1–L2 show 14, 48, 84). The choice row shows
  336 only as a plain chip until sol1-area L4.
- **Pre-pause scenes (intro, question, asked, try1)**: no right-angle mark, no "halves" ticks on the diagonals, no
  "a + b = 31" / "31", no triangle shading, no hint that the area is less than 25² (no "leans", no square outline).
  Only the given facts: side 25, diagonals total 62, area = ?
- Never show the variant answer 240, nor 8, 15, 17-triangle, 23, 529, 289, 16, 30 before variant-answer. The variant and
  try2 cards show only side 17 and "diagonals add to 46" (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`). One
  equation per row: never chain (`14 × 48 = 672` and `672 ÷ 2 = 336` are two rows). x and y italic in purple `#7b61ff`.
- Answer reveals (sol1-area L4, variant-answer L3): chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; the correct value uses success `#21c45d`.

## Figure (off-scale before the pause: CHECKED in verify.py)
True half-diagonals are 7 and 24 (ratio 0.29). **Before the pause draw half-diagonals 440 (horizontal) and 70 (vertical),
ratio 0.159.** Measured with side = 25 as a ruler the drawing gives area ≈ 194 (nearest 168); with the diagonal total 62
as a ruler ≈ 228 (nearest 168). Don't make it rounder: at ratio ≈ 0.18 the total-62 ruler flips to 336, so keep the drawn
ratio ≤ 0.17. (Reading the long diagonal against the side and subtracting from 62 lands near 336 for ANY drawing; it can't
be designed away, so it's accepted.) Put the "25" on the question card / a side chip, not as a length label on an edge, and
tick-mark all four sides as equal.
- Pre-pause rhombus (scale 1): center (960, 330); vertices L (520, 330), T (960, 260), R (1400, 330), B (960, 400).
  Fill pale teal, stroke 6 px dark. Dashed diagonals in grey labelled "?" each, plus a chip "diagonals: ? + ? = 62".
- From sol1-cut L1 on, morph (0.8 s) to TRUE scale 7:24, 18 px per unit: center (960, 400); vertices L (528, 400),
  T (960, 274), R (1392, 400), B (960, 526). It's fine after the pause: the answer is being worked out.
- Variant figure (try2 is a pause too, so off-scale): half-diagonals 400 and 80 (true 8:15 = 0.53, drawn 0.2). Check: side
  ruler → 2·(80k)(400k) with k = 17/408 → ≈ 111; total ruler → ≈ 147; no choices exist, and neither is 240.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: pre-pause rhombus, big, center, dashed diagonals with "?" and the chip "? + ? = 62" (on "sixty-two"). A big
"Area = ?" pill fades in on "What's its area?". Numbers: 62.

### question, 4 lines
Rhombus shrinks to the top (scale 0.7, center y ≈ 220); the full prompt card appears under it on L1 ("Hi, I'm Vantee.")
and the choice row is on screen by L4 (both by ~8 s).
- L2: highlight "side length 25" in the prompt; the four side ticks pulse. Numbers: 25 (8 is part of "AMC 8").
- L3: highlight "sum of the lengths of its two diagonals is 62" and "area". Numbers: 62.
- L4: five choice chips slide in, one per value as it's said: A 168, B 336, C 625, D 672, E 961.

### asked, 2 lines
"What we know" panel to the right of the figure.
- L1: rows "all 4 sides = 25" and "diagonal + diagonal = 62". Numbers: 4 (shown as "4 sides"), 25, 62.
- L2: rows "each diagonal alone: ?" and "Goal: the area (shade the inside lightly)". No new numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible.

### sol1-cut (chapter "Solution 1: the hidden triangle"), 4 lines
- L1: morph to the true-scale rhombus; diagonals go solid; equal-halves tick marks on each diagonal (one tick on the long
  halves, two ticks on the short halves). No numbers.
- L2: right-angle square at the center; the four triangles get four soft colors, one after another. No numbers.
- L3: highlight one triangle (top-right: center, R, T). Its legs glow; rows `62 ÷ 2 = 31` and `leg + leg = 31`.
  Numbers: 62, 2, 31.
- L4: the hypotenuse T–R glows with label 25. Numbers: 25.
Keep the highlighted triangle on screen (pulled out, enlarged, at right, x ≈ 1300–1800) for sol1-triple.

### sol1-triple, 6 lines
- L1: pill "Try nice numbers first", and a header "whole-number right triangles, long side 25". Numbers: 25.
- L2: two small triangle cards: "15, 20, 25" and "7, 24, 25". Numbers: 15, 20, 25, 7, 24.
- L3: on the first card, row `15 + 20 = 35` with red tag "≠ 31, too much"; dim the card. Numbers: 15, 20, 35.
- L4: on the second card, row `7 + 24 = 31` in green; the card snaps onto the highlighted triangle: legs labelled 7
  (short, vertical) and 24 (long, horizontal). Numbers: 7, 24, 31.
- L5: rows `7² = 49` and `24² = 576`. Numbers: 7, 49, 24, 576.
- L6: rows `49 + 576 = 625` and `25² = 625`, green check. Numbers: 625, 25.

### sol1-area, 4 lines
- L1: on the rhombus, the full diagonals get labels 14 (vertical) and 48 (horizontal); row `14 + 48 = 62` ✓.
  Numbers: 14, 48, 62.
- L2: one triangle shaded; row `\dfrac{7 × 24}{2} = 84`, "84" written inside the triangle. Numbers: 7, 24, 2, 84.
- L3: "84" copies into the other three triangles; row `4 × 84` with "= ?" (no product yet). Numbers: 4 (and 84 shown).
  The narration doesn't say "four times eighty-four"; it says "Four of these triangles": show `4 ×` and 84 only.
- L4: row `4 × 84 = 336`; the 336 chip (Choice B) turns green with ✓; chime at line end. Numbers: 336.

### sol2 (chapter "Solution 2: square the sum"), 7 lines
Keep the true-scale rhombus small at left (x ≈ 200–700), legs now labelled x (short) and y (long) instead of 7, 24.
- L1: pill "No nice triangle?"; relabel legs x, y. No numbers.
- L2: rows `x + y = 31` and `x² + y² = 625`. Numbers: 31, 625.
- L3: one triangle shaded with `\dfrac{xy}{2}`; then all four, and row `4 × \dfrac{xy}{2} = 2xy = area`
  (this is an identity row, not a chain of numbers: fine). Numbers: 4, 2.
- L4: area model: a square of side x + y split into x², y² and two xy rectangles (purple), with row
  `(x + y)² = x² + y² + 2xy`. Numbers: 2.
- L5: rows `31² = 961` and `961 = 625 + area`. Numbers: 31, 961, 625.
- L6: rows `961 − 625 = 336` and "area = 336" in green. Numbers: 625, 336.
- L7: "When to use it" pill: "the numbers aren't nice, or you want the area in one step". No numbers.

### traps (chapter "Common traps"), 8 lines
One red card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
- L1–L2 (D 672): row `14 × 48 = 672`; L2: the rhombus inside its 14-by-48 box (dashed rectangle with sides parallel to the
  diagonals); the four outside corner triangles shade grey to show the rhombus is half the box; then a separate row
  `672 ÷ 2 = 336` in green and strike the "672" card value. Numbers L1: 672, 14, 48. L2: 336.
- L3–L4 (A 168): row `336 ÷ 2 = 168`; L4: row `7 × 24 = 168` and only two of the four triangles shaded ("half the rhombus").
  Numbers L3: 168. L4: 7, 24.
- L5–L6 (C 625): row `25² = 625` with a 25-by-25 square; L6: the square shears sideways into a rhombus (sides keep
  length 25, the height drops), area label shrinks. Numbers L5: 625. L6: 25.
- L7–L8 (E 961): row `31² = 961`; L8: the area-model square from sol2 L4: x² and y² parts red ("not area"), the two xy
  rectangles green ("area"). Numbers L7: 961, 31. L8: 2.

### variant (chapter "Your turn: a new rhombus"), 2 lines
Variant rhombus, off-scale (half-diagonals 400 and 80), side ticks, chip "side 17", chip "? + ? = 46". L1: numbers 17, 46.
L2: "Area = ?" pill. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New rhombus: the answer"), 5 lines
- L1: rows `46 ÷ 2 = 23` and `23² = 529`. Numbers: 46, 2, 23, 529.
- L2: rows `17² = 289` and `529 − 289 = ?`. Numbers: 17, 289.
- L3: `529 − 289 = 240`, big green "Area = 240"; chime at line end. Numbers: 240.
- L4: morph the variant rhombus to true scale 8:15 (20 px/unit: half-diagonals 300 and 160); triangle legs 8, 15,
  hypotenuse 17; diagonals labelled 16 and 30. Numbers: 8, 15, 17, 16, 30.
- L5: row `\dfrac{16 × 30}{2} = 240` ✓. Numbers: 16, 30, 2, 240.

### recap (chapter "Recap"), 3 lines
- L1: card "A rhombus's diagonals cross at right angles and cut each other in half" + the true-scale rhombus with the
  right-angle mark and ticks. No numbers.
- L2: card "Area = (half the diagonal total)² − side²". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy sketching!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Much Space?"** (shares no word with the title). Figure: the pre-pause
off-scale rhombus (ratio 0.159), big, teal fill, dashed diagonals with "?" and a "? + ? = 62" badge, a small "side 25" chip.
Never 336, 7/24, 14/48; no choice row; no right-angle mark.

## Title / thumb candidates
1. "Rhombus Diagonals Add to 62: Area? | AMC 8 Geometry" / "How Much Space?" ← picked
2. "Rhombus Side 25, Diagonals Sum to 62 | AMC 8 Geometry" / "Find the Area?"
3. "Side 25, Diagonals Total 62: Area? | AMC 8 Geometry" / "What's Inside?"
4. "Only the Diagonals' Total: Rhombus Area? | AMC 8 Geometry" / "Side 25. Area?"
5. "A Rhombus With Hidden Diagonals | AMC 8 Geometry" / "Total Is 62?"
#1 beats #2: it puts the one surprising fact (only the total) first, keeps the parent's search words "rhombus",
"diagonals", "area" and "AMC 8 Geometry", and asks a question; #2 is a flat list of givens.

## meta.json
Written at `videos/2026-12-01-rhombus-diagonal-sum/meta.json`; add the chapter lines from tts.py to the description.
