# Build brief: 2026-12-21-quarter-fold-cut

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-956` (difficulty 5). Answer **136** (choice C,
index 2). Variant (24 by 10 sheet → 12 by 5, diagonal cut) answer **172**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-12-14-stepped-cut-unfold`** (same "fold twice, cut, unfold" setup, an area question). Keep visuals
different: no grid paper, no stair-step path, no "×4 copies" counter. Here the look is a clean sheet with a single diagonal
cut, and the hero visual is the EDGE BOOKKEEPING (outer edge in one colour, cut edges drawn as doubled "two-sided" strips).
Same-idea older video: `2026-11-18-twelve-small-rectangles` (cuts counted twice) — don't reuse its look either.

Bank prompt (verbatim on the question card): "A \(16\) by \(12\) rectangle of paper is folded in half and then in half
again, to make the \(8\) by \(6\) rectangle shown, with the folds along its left and bottom sides. A straight cut is made
along its diagonal, from the corner where the folds meet to the opposite corner. After unfolding, what is the sum of the
perimeters of all the pieces?"
Choices (in this order): (A) 96 (B) 112 (C) 136 (D) 152 (E) 176.

Hook pattern: **direct challenge** to the viewer ("Could you add up every piece's perimeter before Oscar unfolds his
paper?"). No size claim, no method named, no choice ruled out. Character: Oscar (only in intro + question L2).

## Global rules
- Full question card AND the five-choice row on screen by ~8 s (both appear during question L1–L2; the choices are only
  *read* on question L6, highlight each chip as it is said).
- Never show 136, ✓ on choice C, "× 2", "counts twice", "four triangles" or "two diagonals" before the pause. Never show
  the number 10 (cut length) or the 16×12 unfolded sheet with its cuts before sol1-cut / sol1-open.
- Never show 136 before sol1-pieces L6; in sol2 the result 136 appears only on sol2 L6.
- Never show 172, 13, 52, 104 or 68 before variant-answer (the variant and try2 cards show only the variant question, no
  choices). 13 first appears on variant-answer L1, 68 on L2, 52 and 104 on L3, 172 on L5.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (none expected),
  never `\tfrac`. One equation per row: never chain (`10+10+16=36`, then `36×2=72` on its own row, not `…=36×2=72`).
- Answer reveals (sol1-pieces L6, sol2 L6, variant-answer L5): chime at the END of the line; the answer gets the one
  strong motion beat (sol1-pieces L6 only; sol2 L6 a lighter check mark).
- Colours: outer sheet edge = Vantee primary `#0cc281`; cut edges = secondary `#7b61ff`; folds = grey dashed `#9aa0a6`.
  Trap cards use error red `#ef4343`; the correct total uses success `#21c45d`.

## Figure + off-scale rule
- **Pre-pause (intro → try1): draw the folded 8 by 6 rectangle OFF-scale at 480 × 300 px (8:5, not 4:3).** verify.py
  checks the drawn diagonal then measures 9.43 "units", not 10, so a ruler doesn't hand over the cut length. Label only
  "8" (bottom, under the side) and "6" (right side), and the word "fold" on the left and bottom sides (folds drawn as
  thick grey dashed lines, the top and right sides solid). The diagonal cut = a thick purple line with a small scissors
  glyph at the top-right end. No length on the diagonal.
  Folded rectangle position (pre-pause): bottom-left (fold corner) at (300, 720), top-right at (780, 420). Mark the fold
  corner with a small dot.
- **From sol1-cut L1 on, redraw at true scale**: 8 by 6 as 480 × 360 (60 px/unit). The unfolded sheet 16 by 12 is then
  960 × 720 at 60 px/unit — too big; use 45 px/unit for the unfolded sheet: 720 × 540, centred at (620, 470)
  (so corners (260,200), (980,200), (980,740), (260,740)); equations on the right panel x ≥ 1080.
- Pieces (unfolded, true scale): top triangle = center + top side (base 16), bottom triangle = center + bottom side (16),
  left = center + left side (12), right = center + right side (12). Check the diagonals are not perpendicular (they
  aren't: 16 by 12, angle ≈ 73.7°/106.3°); never put a right-angle mark at the centre.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the folded rectangle (off-scale, see above) with folds marked and the cut drawn, plus a small "Oscar" label
or paper-in-hand icon. A pulsing "?" over the rectangle. Optional: the paper lifts slightly on "unfolds" to tease the
unfold (do NOT open it). Numbers on screen: 8, 6 (figure labels only).

### question, 6 lines
Figure shrinks to the left half; the full prompt card appears on the right on L1 and the five choice chips (A 96 · B 112
· C 136 · D 152 · E 176) under it, both visible by ~8 s.
- L2: highlight "16 by 12" and "folded in half and then in half again"; next to the figure, a tiny sequence of two
  ghost icons 16×12 → 16×6 → 8×6 (outline only, no extra numbers beyond 16, 12, 8, 6). Numbers: 16, 12.
- L3: highlight "8 by 6" and the two fold sides on the figure (dashed lines glow). Numbers: 8, 6.
- L4: the cut draws along the diagonal from the fold corner (dot) to the opposite corner.
- L5: highlight "sum of the perimeters of all the pieces".
- L6: the choice chips pop one by one as each value is said.

### asked, 2 lines
- L1: a single generic triangle (not one of ours) gets a green outline traced around it: "perimeter = all the way
  around". Then a "Σ every piece" style label in words: "add them all".
- L2: side view of the stack: 4 thin offset layers, the scissors line going through all 4. Label "4 layers". Number: 4.
  (The 4 is fine: "half, then half again" = 4 layers is part of the setup, not the answer.)

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice chips + off-scale figure visible.

### sol1-cut (chapter "Solution 1: open it up"), 3 lines
True-scale 8 by 6 rectangle (480 × 360) at left; right-panel equation rows.
- L1: the diagonal glows; a right-angle mark at the bottom-right corner (that's a real 90°). Numbers: 8, 6.
- L2: rows `8² + 6²` then `64 + 36 = 100`. Numbers: 64, 36, 100.
- L3: row `√100 = 10`; label "10" on the diagonal. Numbers: 10.

### sol1-open, 4 lines
- L1: unfold animation: the rectangle flips across its LEFT fold (the mirror copy of the cut appears, going up-left),
  then across the BOTTOM fold (the two cuts mirror downward). End state: the 16 by 12 sheet (45 px/unit), folds as grey
  dashed cross through the centre, 4 purple cut segments. Use a card flip (rotateY then rotateX), not grid steps.
- L2: the centre dot pulses; label "center". The four cut segments flash from the centre outward.
- L3: each cut segment extends to its sheet corner (corner dots pulse), then the two straight diagonals highlight as two
  whole lines, label "2 diagonals".
- L4: the four triangles fill with 4 soft tints (top/bottom one tint, left/right another), all meeting at the centre.
  Folds fade to very light (they are NOT edges).

### sol1-pieces, 6 lines
Unfolded sheet left, rows right. Label every piece side as said.
- L1: top and bottom triangles highlight; their bases labelled 16, their slanted sides 10 and 10. Numbers: 16, 10.
- L2: rows `10 + 10 + 16 = 36` and `36 × 2 = 72`. Numbers: 36, 72 (and 10, 16 already on screen).
- L3: left and right triangles highlight; bases 12, sides 10. Numbers: 12.
- L4: rows `10 + 10 + 12 = 32` and `32 × 2 = 64`. Numbers: 32, 64.
- L5: row `72 + 64 = ?` (no result yet).
- L6: `= 136`, choice C chip turns success green with ✓, confetti/burst (the one strong beat). Chime at line end.

### sol2 (chapter "Solution 2: count every edge"), 7 lines
**The hero visual.** Back to the folded true-scale rectangle on the left; on the right a two-column tally: "outer edge
× 1" and "cut × 2".
- L1: two colour swatches appear: green "sheet's edge", purple "cut". On a small unfolded thumbnail (top-right corner,
  scale ~0.35) the outer border turns green and the diagonals purple. No numbers.
- L2: outer border traces in green; ONE row `(16 + 12) × 2 = 56` (28 is not spoken, so not shown), tag "× 1".
  Numbers: 16, 12, 2, 56.
- L3: the folded stack: 4 layers fan out slightly, each showing its 10-long diagonal; row `10 × 4 = 40`. Numbers: 10, 4, 40.
- L4: one cut line splits into two parallel purple strips (one per neighbouring piece), like a wall seen from both
  sides; row `40 × 2 = 80`. Numbers: 2, 80.
- L5: row `56 + 80 = ?`.
- L6: `= 136`, green ✓ (lighter beat). Chime at line end.
- L7: small card "Pieces hard to picture? Count every edge: outer × 1, cut × 2."

### traps (chapter "Common traps"), 8 lines
One red trap card per choice, the reason under it; keep the unfolded sheet small at left for pointing.
- L1: card "A · 96": row `56 + 40 = 96`. Numbers: 96, 56, 40.
- L2: the purple cut strips flash both sides; note "cut edge → 2 pieces → × 2". Number: 2.
- L3: card "B · 112": four whole 8×6 rectangles in a row; row `28 × 4 = 112`. Numbers: 112, 8, 6, 28, 4.
- L4: the four rectangles get the diagonal slice and stick together at the folds (they slide into the unfolded sheet).
- L5: card "D · 152": row `136 + 16 = 152`. Numbers: 152, 16 (136 is already known).
- L6: the horizontal fold (16 long) glows grey, struck through with a red ✗: "a fold isn't an edge". Number: 16.
- L7: card "E · 176". Number: 176.
- L8: text "cut × 3 → 176" (no 120 on screen: it isn't spoken), then a green "× 2" chip. Numbers: 3, 2.

### variant (chapter "Your turn: a longer sheet"), 2 lines
Card: "24 by 10 sheet, folded in half twice → 12 by 5. One cut along the diagonal from the fold corner. Sum of the
perimeters?" Figure: 12 by 5 rectangle, folds dashed left and bottom, purple diagonal cut. Labels 12, 5 only.
- L1: numbers 24, 10, 12, 5. L2: the cut draws.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible. No choices.

### variant-answer (chapter "Twelve by five: the answer"), 5 lines
- L1: rows `12² + 5²`, `144 + 25 = 169`, `√169 = 13`; "13" on the diagonal. Numbers: 144, 25, 169, 13.
- L2: outer edge green: ONE row `(24 + 10) × 2 = 68` (34 not spoken). Numbers: 24, 10, 68.
- L3: rows `13 × 4 = 52` and `52 × 2 = 104`. Numbers: 52, 104.
- L4: row `68 + 104 = ?`.
- L5: `= 172` big, success green. Chime at line end.

### recap (chapter "Recap"), 2 lines
- L1: rule card: "Cut edge → borders 2 pieces → count it twice. Sheet's edge → count it once." with the purple double
  strip and the green border icons.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="See you at the next puzzle!" />`.

## TTS notes
- "Choice C." / "Choice A, …": keep "Choice" before the letter. If `--check` mishears "sixteen" vs "sixty", give the
  number a noun ("a base of sixteen").
- "eight squared plus six squared": if heard as "eight square", leave it unless it is a real mismatch.

## Thumbnail (`Thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Add Every Edge?"** (≠ title words). Figure: the folded rectangle (off-scale
8:5 version) with folds dashed and the purple diagonal cut + scissors, labels 8 and 6, a faint ghost of the unfolded
sheet behind it. No answer, no choices, no captions.

## Title/thumb pairs (picked #1)
1. "Cut 4 Layers at Once: Total Perimeter? | AMC 8 Geometry" / "Add Every Edge?" ← picked: the 4-layer cut is the
   puzzle's twist and it doesn't echo the near-twin's "12 × 12 Paper, Folded and Cut" title.
2. "Folded 16 × 12 Sheet, One Cut: Perimeters? | AMC 8 Geometry" / "Every Edge Counts?" (too close to the near-twin's shape)
3. "One Diagonal Cut Through 4 Layers | AMC 8 Geometry" / "Total Perimeter?"
4. "Fold Twice, Cut Once: Total Perimeter? | AMC 8 Geometry" / "All the Edges?" (echoes "Fold Twice, Snip Once")
5. "Unfold It: What Do the Perimeters Add Up To? | AMC 8 Geometry" (61 chars, too long)
