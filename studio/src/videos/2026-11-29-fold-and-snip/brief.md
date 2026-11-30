# Build brief: 2026-11-29-fold-and-snip

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-964` (difficulty 5). Answer **27** (choice E,
index 4). Variant (16 × 16 sheet, right onto left twice, top onto bottom three times, one cut each way) answer **45**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A \(16\) by \(16\) square of paper is folded in half three times, each time
bringing the right edge onto the left edge, to make a strip \(2\) wide and \(16\) tall. Then the strip is folded in half by
bringing its top edge down onto its bottom edge. Two straight cuts are made through all the layers: one from the left side
to the right side, and one from the top to the bottom. After unfolding, how many pieces are there?"
Choices (in this order, lettered A–E): 16, 17, 18, 24, 27.

Hook pattern: **real-world setup** ("Four folds, two straight snips. Open the paper. How many pieces fall out?"). It makes no
size claim, rules out no choice and names no method. Near-sibling (not a twin): `2026-11-18-folded-square-paper` (diagonal
folds, one cut, area). Don't reuse its look 1:1; reuse its paper/fold helpers if handy.

**No bank figure.** Draw it yourself (below). Nothing is measured off the figure (the answer is a count, not a length), so
there's no ruler concern, but the cut positions below are chosen so no cut sits on or near a crease and the unfolded grid
has visibly unequal columns (a kid can't "see 9 equal columns" and skip the reasoning).

## Timing rule
The full question card AND the five-choice row must be on screen by ~8 s: bring both in at the start of `question` L1
("Hi, I'm Vantee."), right after the 1-line intro (~5 s).

## Global rules
- Before the pause (intro, question, asked, try1): never show the unfolded sheet with cut lines, any grid, "3 rows",
  "9 columns", "×", 27 highlighted, layer counts ("16 layers") or the words "lines across / down". The folded stack with
  its two cuts is fine.
- Never show 27 highlighted / a ✓ before `sol1-count` L6. Never show "3 × 9" before `sol1-count` L4.
- Never show the variant's answer 45, "9 rows", "5 columns" or its unfolded sheet before `variant-answer`; the variant and
  try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. No "≡", no Σ, no "n + 1" algebra: plain "+", "×", "=".
- Answer reveals (`sol1-count` L6, `variant-answer` L5): chime at the END of the line; the lead-in lines (L5 / L4) show
  only the "?" / "= ?" without the number.
- Cut lines: error red `#ef4343`, 6 px, solid (a scissors icon may ride along when a cut is first made). Fold creases:
  dashed grey `#9aa0a6`, 3 px. Paper: off-white `#fffdf7` with a 3 px `#333` outline. Layer edges on a stack: thin offset
  outlines to the lower-right (≤ 6 offsets, never one per layer).
- Rows/columns colouring in the count: rows tinted in turn with pale primary `#0cc281` / pale secondary `#7b61ff`;
  the correct count uses success `#21c45d`.

## Figure geometry (units → px)
Sheet coordinates in units, x from the left edge, y from the TOP edge (screen direction), sheet 16 × 16.
- Unfolded sheet: 40 px/unit → 640 × 640, top-left at (640, 150) unless a scene says otherwise.
- Side creases (after unfolding): x = 2, 4, 6, 8, 10, 12, 14 (the fold-3 crease is x = 2, 6, 10, 14; fold 2: x = 4, 12;
  fold 1: x = 8). Top crease: y = 8.
- Folded stack (after all 4 folds): the bottom-left 2 × 8 block, x ∈ [0, 2], y ∈ [8, 16]. Draw it zoomed (80 px/unit →
  160 × 640) when it's shown alone.
- **Cuts in the folded stack:** top-to-bottom cut at x = 0.7 (from the stack's left edge); side-to-side cut 3 up from the
  stack's bottom edge, i.e. y = 13.
- **Unfolded cut lines:** across at y = 3 and y = 13; down at x = 0.7, 3.3, 4.7, 7.3, 8.7, 11.3, 12.7, 15.3 (verified in
  verify.py). Order of appearance when unfolding the side folds: {0.7} → {0.7, 3.3} (crease 2) → + {4.7, 7.3} (crease 4)
  → + the four on the right (crease 8).
- Unfolding the top fold: the stack's top edge (y = 8) is the hinge; the flipped-up half covers y ∈ [0, 8], carrying the
  mirror cut at y = 3.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 16 × 16 sheet (640 px) center-left. Across the line, it folds fast (each fold a 0.35 s 3D-ish flip about the
crease, right half onto left): 16 → 8 → 4 → 2 wide, then the top half folds down → the small 2 × 8 stack (scale it up to
the 80 px/unit zoom as it shrinks). On "two straight snips": the two red cuts draw across the stack (x = 0.7 down, y = 13
across), each with a scissors swipe. On "How many pieces": a big "?" pill. Numbers on screen: 4, 2 (as small chips
"4 folds", "2 cuts" if you like). No unfolding.

### question, 6 lines
L1: the prompt card slides in on the right (x ≈ 900–1880) and the choice row (A 16, B 17, C 18, D 24, E 27) under it;
the folded-stack figure shrinks to the left (x ≈ 120–760). Then replay the folds in small steps so each line's picture
matches:
- L2: small sheet (24 px/unit, 384 px) with three right-onto-left folds, step by step; chip "16 × 16", "fold × 3".
  Highlight "folded in half three times" in the prompt. Numbers: 16, 3.
- L3: the 2 × 16 strip with labels "2" (width) and "16" (height). Numbers: 2, 16.
- L4: top edge folds down onto the bottom edge → the 2 × 8 stack. Highlight "top edge down onto its bottom edge".
- L5: the two red cuts on the stack (same positions as the intro); highlight "one from the left side to the right side,
  and one from the top to the bottom".
- L6: pulse each choice chip as it's read: 16, 17, 18, 24, 27. Highlight "how many pieces".

### asked, 2 lines
Right panel "What we know".
- L1: row "Folded stack: 2 wide, 8 tall, many layers"; the stack gets its layer-edge offsets. Numbers: 2, 8.
- L2: row "Goal: unfold → count the pieces" with an "unfold?" arrow icon (no picture of the unfolded sheet).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-stack (chapter "Solution 1: unfold the cuts"), 3 lines
Folded stack zoomed (80 px/unit) on the left; a layer counter on the right.
- L1: title "Each fold doubles the layers". No numbers.
- L2: counter steps `1 → 2 → 4 → 8` with a "side folds" tag, then `8 × 2 = 16` with a "top fold" tag. Show the stack's
  offset outlines growing as it counts (≤ 6 offsets). Numbers: 3, 2, 4, 8, 16.
- L3: a scissors icon slices down through the stack, "16 layers per cut" chip; then an arrow "undo: last fold first".
  Numbers: 16.

### sol1-topfold, 3 lines
- L1: the stack's top half (it's the same 2 × 8) flips up about the hinge y = 8 → a 2 × 16 strip (40 px/unit, 80 × 640,
  centered at x ≈ 960). Dashed crease at y = 8.
- L2: the across cut at y = 13 gets its mirror twin at y = 3 (red, mirror-flash about the crease). Label "2" beside the
  two across cuts. Numbers: 2.
- L3: the down cut at x = 0.7 now runs from y = 0 to 16; a height bracket "16". Numbers: 16.

### sol1-sidefolds, 4 lines
- L1: unfold the strip three times (crease 2, then 4, then 8), each a flip of the left block to the right; width labels
  4, 8, 16 appear in turn. Final sheet at 40 px/unit, top-left (640, 150). Numbers: 4, 8, 16.
- L2: replay/emphasize the down cuts doubling: counter `1 → 2 → 4 → 8`, the new mirror cuts flashing in at each step
  (positions in *Figure geometry*). Numbers: 1, 2, 4, 8.
- L3: the two across cuts stretch edge to edge as the sheet widens (show them growing); tag "still 2". Numbers: 2.
- L4: final sheet: 2 red lines across, 8 red lines down; tallies "2 across", "8 down" at the edges. Numbers: 2, 8.

### sol1-count, 6 lines
- L1: small inset: a ribbon with 1 cut → 2 pieces, then a 2nd cut → 3 pieces (pieces pop apart slightly). Numbers: 1, 2.
- L2: rows of the sheet tint in turn (3 rows); row `2 + 1 = 3 rows`. Numbers: 2, 1, 3.
- L3: columns tint in turn (9 columns); row `8 + 1 = 9 columns`. Numbers: 8, 1, 9.
- L4: one rectangle highlighted at a row/column meeting; row `3 × 9`. Numbers: 3, 9.
- L5: the sheet's pieces separate slightly (exploded view, a few px gap); `3 × 9 = ?`. No 27 yet.
- L6: `= 27`, the E chip turns green with a ✓ (strong motion beat). Chime at line end. Numbers: 27.

### sol2 (chapter "Solution 2: add one cut at a time"), 7 lines
Clean unfolded sheet (no cuts) center-left; a piece counter on the right.
- L1: counter "1 piece". Numbers: 1.
- L2: across cut y = 3 draws → counter 2; across cut y = 13 → counter 3. Numbers: 2, 3.
- L3: the first down cut (x = 0.7) draws; mark its 2 crossing points as dots and tint the 3 slices it cuts through.
  Numbers: 3.
- L4: a "+3" pops by each down line as the 8 draw (fast, ~0.3 s each); no running totals (unsaid). Then the row
  `8 × 3 = 24`. Numbers: 3, 8, 24.
- L5: row `3 + 24 = 27` in green. Numbers: 3, 24, 27.
- L6: "When to use it" pill: "Cuts not a neat grid". Inset: a square with two crossing slanted cuts (no numbers).
- L7: pill rule text "Each edge-to-edge cut: +1, plus 1 per crossing point" (sheet inset: a third slanted cut crossing
  the two others at 2 separate points, its 2 crossing dots flash). Numbers: 1.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card is full opacity, the others dimmed.
- L1 (A, 16): `2 × 8 = 16` with tag "lines, not pieces". Numbers: 16, 2, 8.
- L2: ribbon inset again: 2 cuts → 3 pieces; then `2 + 1` and `8 + 1` tags on the A card. Numbers: 2, 3, 1.
- L3 (C, 18): `2 × (8 + 1) = 2 × 9 = 18`, the "2" circled red ("forgot +1"). Numbers: 18, 1, 8, 2, 9.
- L4 (D, 24): `(2 + 1) × 8 = 3 × 8 = 24`, the "8" circled red. Numbers: 24, 1, 2, 3, 8.
- L5 (B, 17): `2 × 8 + 1 = 17`, then strike the row and show `(2 + 1) × (8 + 1)` in green beside it (no "= 27" needed,
  it's already shown). Numbers: 17, 2, 8, 1.
Strike only trap rows (they're the trap's wrong products), never a true sum.

### variant (chapter "Your turn: a new way to fold"), 2 lines
Variant card on the right with the text; on the left a small sheet animation: right-onto-left twice (16 → 8 → 4 wide),
then top-onto-bottom three times (16 → 8 → 4 → 2 tall) → a 4 × 2 stack; L2: one red cut across, one down through it.
Numbers L1: 16, 3 (and "twice" as a word). L2: none new. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New way to fold: the answer"), 5 lines
Unfolded variant sheet (40 px/unit): stack x ∈ [0, 4], y ∈ [14, 16]; cuts in the stack at x = 1.3 (down) and 0.6 up from
the bottom (across, y = 15.4). Unfolded: across lines at y = 0.6, 3.4, 4.6, 7.4, 8.6, 11.4, 12.6, 15.4; down lines at
x = 1.3, 6.7, 9.3, 14.7. (Mirror math: across cut reflects about y = 14, 12, 8; down cut about x = 4, 8.)
- L1: undo the three top folds; the across cut doubles 2 → 4 → 8 (counter). Numbers: 2, 4, 8.
- L2: undo the two side folds; the down cut doubles 2 → 4. Numbers: 2, 4.
- L3: rows `8 + 1 = 9 rows`, `4 + 1 = 5 columns` (tint rows/columns in turn). Numbers: 8, 9, 4, 5.
- L4: `9 × 5 = ?`. Numbers: 9, 5.
- L5: `= 45`, green "45 pieces" badge (chime at line end). Numbers: 45.

### recap (chapter "Recap"), 3 lines
- L1: card "Undo one fold at a time. Cuts along the crease double; cuts across it stretch." with a tiny crease + mirrored cut
  icon. No numbers.
- L2: card "Count lines each way → add 1 to each → multiply". Numbers: 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun unfolding!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Open It Up?"**. Figure: the small folded 2 × 8 stack (layer offsets) with the two
red cuts and a scissors icon, plus a faint ghost of the 16 × 16 sheet behind it with dashed creases only (NO cut lines on
the sheet, no grid). Never 27, no choice row, no "3 × 9".

## Title / thumb pairs (meta.json uses #1)
1. "Fold 4 Times, Cut Twice: How Many Pieces? | AMC 8 Geometry" (58) / "Open It Up?"  ← picked
2. "Folded Paper, 2 Snips: How Many Pieces? | AMC 8 Geometry" (56) / "Unfold It?"
3. "16 by 16 Paper, 4 Folds, 2 Cuts | AMC 8 Paper Folding" (53) / "How Many Pieces?"
4. "Think It's 16 Pieces? Unfold and Count | AMC 8 Paper Folding" (60) / "Lines or Pieces?" (trap-first leaks one choice)
5. "Two Cuts Through Folded Paper: Count the Pieces | AMC 8 Geometry" (64, too long) / "Snip and See"
#1 beats #2: the numbers from the problem (4 folds, 2 cuts) are concrete and carry the puzzle on their own in ~40 chars.
Query test: "AMC 8 paper folding problem", "fold paper cut how many pieces": "fold", "cut", "pieces", "AMC 8" in the title,
"paper folding" in description line 3.
