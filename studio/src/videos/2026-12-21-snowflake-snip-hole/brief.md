# Build brief: 2026-12-21-snowflake-snip-hole

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-946` (difficulty 5). Answer **24** (Choice D,
index 3). Variant (16 by 16 square, same folds, OP = 5, R two above OE on the diagonal) answer **40**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-12-14-stepped-cut-unfold`** (c1-945: 12×12 folded twice, grid cut, corner piece × 4 layers). Same
method skeleton, so keep visuals different: no grid-square counting in Solution 1, no 6×6 folded-square stack. Lean on
what it lacks: the **diagonal fold (4 → 8 layers)** and the **mirror-unfold into an octagon**. Also related:
`2026-11-18-folded-square-paper` (two diagonal folds, parallel cut). Publish spaced apart from both.

Bank prompt (verbatim on the question card): "A \(12\) by \(12\) square of paper is folded in half, in half again, and
then along a diagonal, to make the triangle \(OEK\) shown. \(O\) is the center of the square, and \(OE = EK = 6\). A
straight cut is made through all the layers from \(P\) to \(R\), where \(OP = 3\) and \(R\) is \(2\) above \(OE\). The piece
at \(O\) falls out. After unfolding, what is the area of the hole?"
Choices (in this order, lettered A–E): 3, 6, 12, 24, 48.

Hook pattern: **real-world setup** (Harvey's paper snowflake, one story line, then the question). No size claim, no
method named, no choice ruled out.

## Global rules
- **Full prompt card AND the choice row (A–E) are on screen by ~8 s** (the question scene L1, "Hi, I'm Vantee."), even
  though the choices are read aloud only on question L6 (~25 s). On L6 each chip pulses as its value is said.
- The octagon / unfolded hole first appears on **sol2 L3** (the kite on sol2 L1, halves on L2), never earlier.
- Never show "8 layers", "×8", "× 8", 8 copies, or 24 before their lines: "2 layers"/"4"/"8"
  appear on sol1-layers L1/L2; the eight triangles on sol1-answer L1; **24 and the ✓ on chip D only on sol1-answer L4**
  (chime at the end of the line). The lead-in sol1-answer L3 shows `8 × 3 =` with an empty box, no 24.
- Never show the variant's 40, its piece area 5, or its star shape before variant-answer: piece 5 on variant-answer L1,
  **40 only on variant-answer L4**. The variant and try2 cards show only the variant question and its figure (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  Never show 1.5 or 3/2 (not spoken). Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` (never `\tfrac`); no chained equations (`3 × 8 = 24`, then a new row).
- Trap cards use error red `#ef4343`; correct answer success `#21c45d`. Hole/cut piece fill: primary `#0cc281` at ~35%
  opacity with a solid `#0cc281` edge; crease lines dashed grey `#9aa0a6`; the cut line thick `#333333`.
- The figure's vertex label **E** must never sit next to a choice chip; the traps scene says "The last choice" for 48,
  but still show its chip as "E  48" (chips keep their letters A–E). Keep the figure's labels O, E, K, P, R in italic
  secondary `#7b61ff` so they read as points, not choices.

## The figure (two scales!)
Math coordinates (true scale): O(0,0), E(6,0), K(6,6) (right angle at E, EK vertical), P(3,0), R(2,2) on OK.
Screen mapping for the triangle: 80 px/unit, O at (560, 820), x right, y up → E (1040, 820), K (1040, 340).

**Pre-pause (intro → try1): draw OFF-scale.** Put P at 0.64·OE and R on OK at height 0.40·OE:
P = (867, 820), R = (752, 628). Labels still say "3" (under OP) and "2" (dashed vertical from R down to OE, foot at
(752, 820)). Also labels "6" on OE and on EK. (verify.py checks: measuring this drawing gives a hole ≈ 37, nearest choice
48, not 24; one layer ≈ 4.6, nearest 6, not 3.) Right-angle mark at E only. PR must not look perpendicular to anything.

**After the pause (sol1-piece on): true scale.** On sol1-piece L1 animate P and R sliding to P = (800, 820),
R = (720, 660), with a small "now to scale" tag (no number). All later figures use true scale.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the folded triangle OEK (off-scale, as above) drawn as a slightly thick paper stack (2–3 offset outlines behind
it, a few px, NOT 8 — don't reveal the count), a small snowflake icon top-left of it, and a pair of scissors resting at P.
The cut P→R and the small piece at O shaded green. Numbers on screen: none (labels without lengths in the intro).

### question, 6 lines
Figure shifts left (scale ~0.8, O ≈ (360, 800)); prompt card right (x 900–1880), choice row (A 3, B 6, C 12, D 24, E 48)
under it, all in on L1.
- L2: a mini-sequence top-left (small, 3 thumbnails, ≤ 200 px each): 12×12 square ("12" on two sides) → folded in half →
  in half again. Highlight "folded in half, in half again". Numbers: 12.
- L3: third thumbnail: diagonal fold → the triangle; highlight "along a diagonal"; O pulses and a tag "center". (No number
  of layers.)
- L4: labels "6" on OE and EK appear; the cut P→R draws on (thick). Numbers: 6.
- L5: "3" under OP and the dashed height "2" appear; the piece OPR fills green and nudges out a few px. Numbers: 3, 2.
- L6: chips pulse in order as said. Numbers: 3, 6, 12, 24, 48.

### asked, 2 lines
Card "What we know": L1 row "the cut goes through every layer" with the stack outline flashing. L2 row "Goal: area of the
hole after unfolding". No numbers new.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips + off-scale figure still visible, calm.

### sol1-piece (chapter "Solution 1: one piece, then the layers"), 4 lines
Big triangle center-left (true scale after the L1 slide), equations right.
- L1: P and R slide to true scale; triangle OPR outlined green. No numbers.
- L2: OP brace "base = 3"; dashed height "height = 2". Numbers: 3, 2.
- L3: row `\dfrac{1}{2} × 3 × 2 = 3`. Numbers: 1/2, 3, 2, 3.
- L4: tag "one layer: 3" beside the piece; a "layers?" question chip. Numbers: 3.

### sol1-layers, 5 lines
Left: a side-view layer stack (paper edges as thin lines). Right: counter.
- L1: one sheet folds → 2 lines; counter "2 layers". Numbers: 2.
- L2: stack doubles → 4 ("×2" arrow); then the diagonal fold → 8 ("×2" again); counter "8 layers". Numbers: 4, 8 (and
  the ×2 arrows).
- L3: row `12 × 12 = 144` with a small full square. Numbers: 12, 144.
- L4: row `\dfrac{1}{2} × 6 × 6 = 18` with the triangle. Numbers: 6, 18.
- L5: row `144 ÷ 18 = 8` (show as `\dfrac{144}{18} = 8`), the 8 glows and matches the counter. Numbers: 144, 18, 8.

### sol1-answer, 4 lines
- L1: the stack of 8 triangles fans out into a ROW (slide ONE triangle piece through 8 spots in a row with ghosts + "×8"
  counter, per SKILL §5, not 8 pop-ins). Do NOT lay them out in their unfolded positions (that is the octagon, sol2 L3).
  Numbers: 8.
- L2: arrows from each piece's tip converge on a single dot "O = center" (pieces stay in the row). No new numbers.
- L3: row `8 × 3 =` and an empty answer box. Numbers: 8, 3. Do NOT show 24 yet.
- L4: box fills **24**, chip D gets ✓ in `#21c45d`, chime at line end. Numbers: 24.

### sol2 (chapter "Solution 2: unfold and measure"), 9 lines
True-scale unfold of the full 12×12 square, 50 px/unit, center O at (700, 480) (square spans x 400–1000, y 180–780).
Creases dashed: x = 0, y = 0, y = x, y = −x (math coords). The cut copies thick dark.
- L1: start with triangle OEK (O(0,0), E(6,0), K(6,6)) and piece OPR; unfold across OK: the copy O-P'-R with P'(0,3)
  mirrors in → kite O(0,0), P(3,0), R(2,2), P'(0,3) shaded green. No numbers.
- L2: unfold across x = 0 (second fold), then across y = 0 (first fold): kite → half → full shape. Show the doubling
  as a mirror flip each time. No numbers.
- L3: the full hole: convex octagon with vertices (3,0), (2,2), (0,3), (−2,2), (−3,0), (−2,−2), (0,−3), (2,−2). Label
  "8 sides" (count tick marks on the vertices). Numbers: 8 (as "eight-sided").
- L4: zoom into the center (100 px/unit, O at (700, 480)) with a unit grid from −3 to 3; draw the **box** square
  (−3..3)² in secondary `#7b61ff`, label "6" on two sides and "6 × 6 = 36" beside it. This box is NOT the folded
  triangle's 6 (that figure is gone by now); give it its own color. Numbers: 6, 36.
- L5: in the top-right corner of the box ([0,3]²) highlight the two thin triangles outside the hole in `#ef4343` at 30%:
  T1 = (3,0), (3,3), (2,2) and T2 = (0,3), (3,3), (2,2). Then the same pair appears in the other three corners (faint).
  No numbers.
- L6: on T1, label base "3" along the box edge x = 3 and height "1" (from (2,2) to the edge); row
  `\dfrac{1}{2} × 3 × 1` (no result). Then row "two of them: 3". Never show 1.5 or 3/2. Numbers: 3, 1, 3.
- L7: rows `each corner: 3`, `4 × 3 = 12`. Numbers: 3, 4, 12.
- L8: row `36 − 12 = 24`, the 24 in green, small "same answer" tick. Numbers: 36, 12, 24.
- L9: a two-column "pick it when" card: "Solution 1: piece × layers (fast)" / "Solution 2: see the hole, check the layer
  count". No numbers.

### traps (chapter "Common traps"), 6 lines
Chip-by-chip red trap cards, each with its one-line calculation:
- L1: chip A 3, card "one layer only: 3". Numbers: 3.
- L2: chip B 6, card "2 layers × 3 = 6" (stopped after one fold). Numbers: 2, 3, 6.
- L3: chip C 12, card "4 layers × 3 = 12" (no diagonal fold). Numbers: 4, 12 (3 already on screen is fine).
- L4: chip E 48, card "forgot the 1/2". Numbers: 48.
- L5: rows `3 × 2 = 6`, then `6 × 8 = 48` (two rows, not chained). Numbers: 3, 2, 6, 8, 48.
- L6: green rule card `area = \dfrac{1}{2} × base × height`, the 1/2 circled. Numbers: 1/2.

### variant (chapter "Your turn: a bigger square"), 2 lines
New figure, OFF-scale like the main pre-pause one: triangle O(0,0), E(8,0), K(8,8) with NO side-length labels (8 is
never said). Draw P at 0.70·OE and R on the diagonal at height 0.32·OE (not the true 5 : 2 proportions), labels "5"
(OP) and dashed "2". Card text: "16 × 16, folded half, half, diagonal. OP = 5, R is 2 above OE. Area of the hole?"
- L1: card line "16 × 16, folded half, half, diagonal" + a small 16×16 square thumbnail. Numbers: 16.
- L2: card line "OP = 5, R is 2 above OE. Area of the hole?"; labels 5 and 2 on the figure. Numbers: 5, 2.

### try2 (pause, hold 5)
Variant card + figure, `<Countdown seconds={5}>`.

### variant-answer, 4 lines
- L1: row `\dfrac{1}{2} × 5 × 2 = 5`. Numbers: 1/2, 5, 2, 5.
- L2: "3 folds → 8 layers" (small stack icon). Numbers: 3, 8.
- L3: row `8 × 5 =` + empty box. Numbers: 8, 5.
- L4: box fills **40**, chime at line end. Optionally a quick true-scale peek of the variant hole: it is a **concave
  8-point star**, vertices (5,0), (2,2), (0,5), (−2,2), (−5,0), (−2,−2), (0,−5), (2,−2) — NOT the octagon. Numbers: 40.

### recap (chapter "Recap"), 3 lines (hold 1.5)
- L1: key-idea card "one layer's piece × number of layers". No numbers.
- L2: "each fold in half: ×2 → 3 folds = 8 layers". Numbers: 3, 8.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Next snow day, fold a paper square three times, snip near the center, and peek inside!" />`

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook **"What Falls Out?"** (96 px; "Out?" in `#ef4343`). Figure (OFF-scale proportions, P at
0.64·OE, R at height 0.40·OE, like the pre-pause figure): the folded triangle with the
scissors at P and the cut line, the small corner piece at O shaded green and nudged out, plus a faint snowflake outline
behind. No numbers other than the figure's 3 / 2 / 6 labels; never 24 or the octagon.

## Title options (picked: 1)
1. "Paper Snowflake: How Big Is the Hole? | AMC 8 Paper Folding" / thumb "What Falls Out?" ← picked: the story word
   + concrete question; "paper folding" is what parents type. Beat #2 because "3 Folds, 1 Snip" echoes the near-twin's
   "Fold Twice, Snip Once" title.
2. "3 Folds, 1 Snip: Area of the Hole? | AMC 8 Geometry" / "Open It Up!"
3. "12×12 Paper, Folded 3 Times: Hole Area? | AMC 8 Geometry" / "Snip the Tip?"
4. "Snip a Folded Square: How Big Is the Hole? | AMC 8 Geometry" / "Unfold It!"
5. "Harvey's Snowflake: Area of the Center Hole | AMC 8 Geometry" / "What Falls Out?"
