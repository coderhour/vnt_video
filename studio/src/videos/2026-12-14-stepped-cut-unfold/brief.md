# Build brief: 2026-12-14-stepped-cut-unfold

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-945` (difficulty 5). Answer **36** (choice E,
index 4). Variant (10 × 10 sheet → 5 × 5, cut 3 up / right 1 / down 1 / right 2 / down 2) answer **28**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y DOWN). Stage above y ≈ 860.

**Near-twin: `2026-11-18-folded-square-paper`** (c1-940: 12 × 12 folded on both DIAGONALS, one straight cut, "The 32
Trap"). Same topic and key idea. Keep visuals different: no diagonal folds, no triangles, no "O" label, no red "32" trap
styling up front. This video is a GRID video: square cells, column/row counting, a stair-step piece. Also related:
`2026-11-29-fold-and-snip`, `2026-12-14-corner-on-pencil-dot` (paper folding, different questions).

Bank prompt (verbatim on the question card): "A \(12\) by \(12\) square of paper is folded in half and then in half
again to make the \(6\) by \(6\) square shown, with the folds along its left and bottom sides. It is cut along the thick
path, which follows the grid lines. After unfolding, what is the area of the middle piece?"
Choices (in this order, lettered A–E): 9, 18, 27, 32, 36.

Hook pattern: **trap-first** with Hedda and the trap 9 (choice A, far from the answer 36; the adjacent choice 32 is never
named in the hook). No size claim, no method named.

## Global rules
- Full question card AND the choice row (A 9 · B 18 · C 27 · D 32 · E 36) on screen by ~8 s (by question L2 at the latest).
- **Coincidence ban:** the folded 6 × 6 square's area is 36 = the answer. Before sol1-layers L7 never show "6 × 6",
  "36" (except inside the E chip), a side-length pair 6 and 6 as labels, or shade the WHOLE folded square. The prompt
  text "6 by 6" on the card is fine (verbatim). Grid side labels: none.
- Never show 36, a ✓ on E, "4 × 9" or "×4" before sol1-layers L6 ("four times nine" appears on L6, "= 36" + ✓ on L7).
- "4 layers" first appears in sol1-layers L2. The pre-pause scenes show no layers, no copies, no unfolded sheet.
- Never show the variant's answer 28, its corner total 7 or "4 × 7" before variant-answer. variant / try2 cards show only
  the variant question and its 5 × 5 figure (no choices).
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, one idea per row, no chained equations (`4 + 3 + 1 + 1 = 9` is one row; `4 × 9 = 36` its own row).
- Reveals (sol1-layers L7, sol2-open L8, variant-answer L4): chime at the END of the line. The answer line is its own line.
- Trap cards red `#ef4343`; correct green `#21c45d`. Corner piece fill: brand purple `#7b61ff` at ~35 %; cut path: thick
  (10 px) near-black `#1f2937`; folds: dashed `#7b61ff` lines (they're creases, not cuts).
- Directions: "right" = +x, "down" = +y on screen. All paths below already use y down.

## Figure A: the folded 6 × 6 square (main figure, drawn exactly: the grid IS the question, it can't be off-scale)
Cell 110 px. Square x 160 → 820, y 160 → 820 (folded coords (gx, gy), y up → px = (160 + 110·gx, 820 − 110·gy)).
Thin grid lines `#cbd5e1` 2 px. Left side (x = 160) and bottom side (y = 820) drawn as dashed purple "fold" lines with
small "fold" tags. The corner (160, 820) is where the folds meet; later it gets a dot labelled "center".
Cut path (thick): (160,380) → (270,380) → (270,490) → (380,490) → (380,710) → (600,710) → (600,820).
(= start 4 up the left fold, right 1, down 1, right 1, down 2, right 2, down 1 to the bottom fold, 4 from the left.)
Corner piece = the 9 cells below/left of the path: column gx=0: rows gy 0–3 (4 cells), gx=1: gy 0–2 (3), gx=2: gy 0 (1),
gx=3: gy 0 (1).
Thumb and intro use this figure (scaled to fit), with the question card to the right (x ≥ 900).

## Figure B: the unfolded 12 × 12 sheet
Cell 60 px, sheet x 600 → 1320, y 110 → 830, center C = (960, 470). Folded (gx, gy) maps to the four points
(960 ± 60·gx, 470 ∓ 60·gy). The closed loop = the cut reflected into all four quadrants. Middle piece (36 cells),
rows top → bottom (each row centred on x = 960):
- y 230–290: 2 cells (x 900–1020)
- y 290–350: 4 cells (x 840–1080)
- y 350–410: 4 cells (x 840–1080)
- y 410–470: 8 cells (x 720–1200)
- y 470–530: 8 cells
- y 530–590: 4 cells
- y 590–650: 4 cells
- y 650–710: 2 cells
Outer piece = the other 108 cells (light grey, never labelled with a number).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: Figure A (cut drawn), big, left. A speech-bubble chip "Hedda: 9" in red-outlined style pops on "says the middle
is nine", and a small "trap?" tag wiggles on "Here's the trap." Numbers: 9. Question card + choice row slide in as this
line ends (they must be up by ~8 s).

### question, 5 lines
Figure A left, prompt card right (x 900 → 1860), choice row under the card.
- L1 "Hi, I'm Vantee." (card already up).
- L2: tiny inset: a 12 × 12 square folding in half (right onto left), then in half again (top onto bottom), shrinking
  into Figure A. Numbers: 12, 12.
- L3: highlight the two dashed fold sides of Figure A (pulse). Numbers: 6, 6 (card text only, no side labels).
- L4: the thick cut path draws itself along its points, left fold → bottom fold.
- L5: the choice chips pulse in turn as they are said: 9, 18, 27, 32, 36.

### asked, 2 lines
- L1: tick marks/brackets: "4" bracket on the left fold from y 820 up to 380; "4" bracket along the bottom fold from
  x 160 to 600. Numbers: 4, 4.
- L2: one cell flashes with "1" in it; a goal row "Goal: area of the middle piece after unfolding". Numbers: 1.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, Figure A + card + choices visible, calm.

### sol1-count (chapter "Solution 1: count, then stack"), 4 lines
Figure A left, equation rows right.
- L1: the corner region fills purple. A dot at (160, 820) where the folds meet.
- L2: column 1 cells get numbers 1–4 counting up, then a "4" under the column; column 2 → "3". Numbers: 4, 3.
- L3: columns 3 and 4 → "1", "1". Numbers: 1, 1.
- L4: row `4 + 3 + 1 + 1 = 9`. Numbers: 4, 3, 1, 1, 9.

### sol1-layers, 7 lines
- L1: Figure A tilts slightly into a 3D-ish stack (offset copies, 4 sheets peeking out, but count not yet labelled), "?" tag.
- L2: label "2 layers" after a fold icon, then "4 layers". Numbers: 2, 4.
- L3: four purple corner pieces drop out of the stack (one per layer), each labelled 9. Numbers: 9 (×4 shapes).
- L4: the four pieces swing open on their fold edges (hinge animation) but stay attached: show the shared fold edges glowing.
- L5: the corner dot gets the label "center of the big sheet".
- L6: the four copies settle into the stair-step piece (Figure B's middle piece, smaller, right side); row `4 × 9`. Numbers: 4, 9.
- L7: row `= 36`, E chip ✓ green, chime at end. Numbers: 36.

### sol2-open (chapter "Solution 2: open it on the big grid"), 9 lines
Figure B, center stage. Animate the real unfold (different look from sol1: flat grid mirroring, no hinge).
- L1: Figure A in the bottom-right quadrant of an empty 12 × 12 outline (cells from C). Numbers: 12, 12.
- L2: mirror across the vertical line x = 960: cut copied into the left quadrant (flip animation).
- L3: mirror across y = 470: the loop closes; trace the full loop once in thick black.
- L4: middle piece fills purple; "stair step" label.
- L5: row counts appear at the right of each row as said: 2, 4, 4, 8, then 8, 4, 4, 2.
- L6: row `2 + 4 + 4 + 8 = 18` (top half bracketed). Numbers: 2, 4, 8, 18.
- L7: bottom half bracketed, row `18 × 2` (no result yet). Numbers: 18, 2 ("double").
- L8: `= 36`, ✓, chime at end. Numbers: 36.
- L9: small caption chip "when you can picture the unfold".

### traps (chapter "Common traps"), 8 lines
Trap cards in a column, one per choice, each with a mini visual.
- L1: card A "9": one purple corner in one layer, three faded layers with "forgotten". Numbers: 9.
- L2: card B "18": two copies joined across ONE fold, "2 copies". Numbers: 18, 2, 4 ("two copies, not four").
- L3: card C "27": Figure A mini with the area OUTSIDE the cut shaded grey. Numbers: 27.
- L4: rows `6 × 6 = 36` then `36 − 9 = 27` (two separate rows). Numbers: 6, 36, 9, 27.
- L5: card D "32": Figure B's middle piece outline traced (perimeter), not filled. Numbers: 32.
- L6: rows `cut = 8` (the path's six pieces 1, 1, 1, 2, 2, 1 tick along, but say/show only the total 8), then `4 × 8 = 32`
  with a small "length, not area" tag. Numbers: 8, 4, 32.
- L7: Figure A shaded fully (now allowed) with `6 × 6 = 36` next to the middle piece's 36: "coincidence!" stamp. Numbers: 36.
- L8: Figure A with a different cut briefly (e.g. 5 up, right 2, down 5; no area shown), the middle-piece number becomes "?"
  while the folded square's "36" stays. Numbers: 36.

### variant (chapter "Your turn: a smaller sheet"), 3 lines
New figure: 5 × 5 folded square, cell 120 px, x 160 → 760, y 200 → 800 (px = (160 + 120·gx, 800 − 120·gy)), folds on
left and bottom (dashed purple). Cut path: (160,440) → (280,440) → (280,560) → (520,560) → (520,800).
- L1: a 10 × 10 outline folds into the 5 × 5. Numbers: 10, 10, 5, 5.
- L2: path draws segment by segment as each move is said. Numbers: 3, 1, 1, 2, 2.
- L3: card "Area of the middle piece?" (no choices).

### try2 (pause, hold 5) — same figure, countdown.

### variant-answer (chapter "Ten by ten: the answer"), 4 lines
- L1: corner fills purple; columns labelled 3, 2, 2 (cells gx=0: gy 0–2; gx=1: gy 0–1; gx=2: gy 0–1).
- L2: row `3 + 2 + 2 = 7`.
- L3: four copies hinge open around the center dot; row `4 × 7`. Numbers: 4, 7.
- L4: `= 28`, chime at end. Numbers: 28.

### recap (chapter "Recap"), 3 lines
- L1: summary card "One cut through a stack = one copy per layer".
- L2: "Copies that touch along a fold → one piece", with the stair-step piece.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the surprise!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 8 Practice"; hook "Think It's 9?" at 96 px with "9" in red; Figure A big (corner NOT shaded, cut thick), with a
small "unfold →" arrow. No answer, no choice row, no 6 × 6 / 36.

## Title + thumb-hook candidates
1. "12 × 12 Paper, Folded and Cut: Middle Area? | AMC 8 Geometry" + "Think It's 9?" ← **picked** (number from the problem,
   query words "paper", "folded", "cut", "area"; thumb names the trap with different words)
2. "Fold Paper Twice, Cut on the Grid: Area? | AMC 8 Geometry" + "Hedda Says 9" (too close to the near-twin's "Fold Twice")
3. "Hedda Says 9. Unfold the Paper! | AMC 8 Geometry" + "Middle Piece?" (rules out a choice in the title)
4. "Stair-Step Cut, 4 Layers: Middle Area? | AMC 8 Geometry" + "Unfold It!" (names the method)
5. "One Cut Through Folded Paper: Area? | AMC 8 Geometry" + "Think It's 9?" (no number, vaguer)
