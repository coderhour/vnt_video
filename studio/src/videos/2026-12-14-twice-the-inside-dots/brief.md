# Build brief: 2026-12-14-twice-the-inside-dots

AMC 8-style explainer (app-first), question `amc_practice_amc8_geometry_template:c1-391` (difficulty 5).
Answer **15** (choice A, index 0). Variant (Fern: 10 edge dots, area 12, second shape has 3× the inside dots) answer **28**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates: px on the 1920×1080 frame (y down), stage above y ≈ 860. Dot-grid coordinates are maths units with y UP
(use `lib/grid.tsx`); spacing ~70 px per unit unless stated.

**Near-twin: `2026-11-18-tilted-square-9-dots`** (also Pick's rule; also `2026-11-19-pick-shoelace`). Keep visuals different:
no tilted square, no "box minus four triangles", no corner-quarter argument. Our hero visual is the **triangle whose top
corner is pulled up two rows** (sol1-shapes) and the **"edge part" block** that stays fixed while the inside part grows (sol2).

Bank prompt (verbatim on the question card): "Nora and Leo each draw a shape with its corners on dots of dot paper. Nora's
shape has \(8\) dots on its edges and area \(9\). Leo's shape also has \(8\) dots on its edges, but twice as many dots
inside as Nora's. What is the area of Leo's shape?"
Choices (this order, lettered A–E): 15, 16, 18, 19, 21. The bank has no figure.

Hook pattern: **guess-first** ("Twice the area too? Guess!"). The assigned "which is bigger" wording ("Leo's area or double
Nora's: which is bigger?") was dropped: it implies the two differ, which rules out choice 18. The yes/no guess leaves 18
open. Characters keep the bank's names (Nora, Leo); the assigned name **Fern** is used in the variant.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (question L1 brings the card, L4 the choices; get the
  card up early in L1, the intro is one short line).
- Never show 15, "12 inside", "6 inside", "I = 6", a ✓ on choice A, or Leo's actual triangle before sol1-nora L6.
  Pre-pause scenes (intro, question, asked, try1) may show Nora's example triangle (below) with its **8 edge dots
  highlighted** and "area = 9", but the inside dots stay plain grey and uncounted (no numbers on them). Leo's shape is
  ONLY a grey card with a big "?" (no drawn shape: a drawn shape could be counted).
- Never show the variant answer 28, "8 inside" or "24 inside" before variant-answer L1/L2/L4 (see per line). The variant
  card shows only the variant question, no choices.
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880, one idea per row, no chained equations
  (`12 + 4 − 1 = 15` is ONE equation, fine; never `9 − 4 = 5 + 1 = 6`). Use `\dfrac`, never `\tfrac`.
- Pick's rule shown as words first: **Area = inside dots + ½ × edge dots − 1** (use `\dfrac{1}{2}` or "half of"). Colour
  code it everywhere: inside dots / inside part = Vantee green `#0cc281`; edge dots / edge part = violet `#7b61ff`.
- Reveals (sol1-nora L6, variant-answer L4): chime at the END of the line. Trap cards red `#ef4343`, correct green `#21c45d`.

## Figures (verified in verify.py by brute-force dot counts)
- **Nora's triangle**: corners (0,0), (6,0), (2,3). Edge dots: the 7 base dots (0..6, 0) + top corner (2,3) = 8.
  The slanted sides hit no other dot. Inside dots (6): (1,1), (2,1), (3,1), (4,1), (2,2), (3,2). Area 9.
- **Leo's triangle** (only from sol1-shapes L5 on): corners (0,0), (6,0), (2,5). Edge dots 8, inside dots (12):
  y=1: x=1..4 (4 dots); y=2: x=1..4 (4); y=3: x=2,3 (2); y=4: x=2,3 (2). Area 15. Verify the list against verify.py's
  `count()` if you change anything.
- **2×2 test square**: (0,0), (2,0), (2,2), (0,2): 8 edge dots, 1 inside (1,1), area 4.
- Dot grid for the triangles: x 0..7, y 0..6 (so Leo's apex fits with a free row on top). The figures need not be
  "off-scale": no length on them is near an answer before the pause (Nora's figure only states 8 and 9).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: left, a dot grid with Nora's triangle drawn (violet edge dots), label "Nora"; right, a grey "Leo" card with a big
"?". Between them a green chip "inside dots × 2". On "Twice the area too?" a chip "area × 2 ?" appears under it; on
"Guess!" a "Guess first!" pill pops. Numbers: 2 (as ×2) only.

### question, 5 lines
Figure shrinks to the left (~40% width); the prompt card enters on the right on L1, highlights follow the reading.
- L1: card in; highlight "corners on dots of dot paper". No numbers.
- L2: highlight "8 dots on its edges" and "area 9"; Nora's 8 edge dots pulse once (violet) and a label "area = 9" appears
  under her triangle. Numbers: 8, 9.
- L3: highlight Leo's sentence; Leo's "?" card gets "8 edge dots" and "inside: 2 × Nora's". Numbers: 8, 2.
- L4: A–E choice row slides in, chip by chip as each value is said: 15, 16, 18, 19, 21.
- L5 ("Hi, I'm Vantee."): nothing new.

### asked, 1 line
"What we know" panel: rows "Edge dots: 8 and 8", "Nora's area: 9", "Leo's area: ?" (the ? row in green outline).
Numbers: 8, 9.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row still visible.

### sol1 (chapter "Solution 1: Pick's rule"), 5 lines
- L1: title card "Pick's rule". No numbers.
- L2: a small sample lattice polygon outline (any non-convex hexagon, corners on dots, NOT a square, no numbers) with
  a ✓, and a shape with a hole crossed out (grey). No numbers.
- L3: the formula row, built term by term as said: `Area = inside dots + ½ × edge dots − 1` (green / violet colouring).
  Numbers: 1/2 (as ½), 1.
- L4: the 2×2 square on a small grid: its 1 inside dot glows green, its 8 edge dots violet (count them in one at a
  time). Labels "inside: 1", "edge: 8". Numbers: 2, 1, 8.
- L5: rows `1 + ½ × 8 − 1 = 4` and `2 × 2 = 4`, then a green ✓ "It works!". Numbers: 1, 8, 4, 2.

### sol1-nora, 6 lines
Formula row stays at top (small). Right side: working rows.
- L1: `½ × 8 = 4` (violet). Numbers: 9, 8, 4.
- L2: row `9 = inside + 4 − 1`, then under it `9 = inside + 3` (two separate rows). Numbers: 9, 4, 1, 3.
- L3: row `inside = 9 − 3 = 6`; badge "Nora: 6 inside" (green). On Nora's triangle (left) the 6 inside dots now glow
  green. Numbers: 9, 3, 6.
- L4: row `Leo: 6 × 2 = 12 inside` and `½ × 8 = 4` (violet). Leo's card still "?" (no drawn shape yet). Numbers: 6, 2, 12, 8, 4.
- L5: row `Leo's area = 12 + 4 − 1` (no result yet). Numbers: 12, 4, 1.
- L6: the row completes `= 15`; the A chip (15) turns green with ✓ (strong motion beat; chime at line end). Numbers: 15.

### sol1-shapes, 7 lines (the hero visual)
Large dot grid centre stage (x 0..7, y 0..6, ~90 px spacing).
- L1: draw Nora's triangle edge by edge; base labelled "6". Numbers: 6.
- L2: count the edge dots: the 7 base dots light up violet left to right with a counter 1…7, then the top corner → "8".
  Numbers: 7, 1, 8.
- L3: the 6 inside dots light up green one by one, counter "6 inside". Numbers: 6.
- L4: dashed height from (2,3) down to (2,0), labelled "3"; row `½ × 6 × 3 = 9` ✓. Numbers: 3, 6, 9.
- L5: the top corner moves up **dot to dot** (2,3) → (2,4) → (2,5) (step, never a smooth tween through between-dot
  positions), sides redraw at each step; the old triangle stays as a faint ghost. Then briefly flash the two slanted
  sides of the new triangle to show they pass between dots. No numbers (say "two rows": show a small "+2 rows" arrow).
  Numbers: 2.
- L6: edge counter "8" (violet) re-counts; inside dots light up green row by row with a counter to "12 inside". Numbers: 8, 12.
- L7: height "5" dashed; row `½ × 6 × 5 = 15` ✓; tag "Leo's kind of shape". Numbers: 6, 5, 15.

### sol2 (chapter "Solution 2: compare the two shapes"), 6 lines
Two formula bars, one above the other (Nora, Leo), each made of blocks: a green "inside" block and a violet "edge part"
block `+ 4 − 1`.
- L1: both bars appear; their violet blocks labelled "8 edge dots". Numbers: 8.
- L2: the violet blocks `+ 4 − 1` highlight and a "same" bracket joins them. Numbers: 4, 1.
- L3: on Leo's bar, inside dots drop in one at a time while an area counter ticks up by 1 per dot (show 2–3 ticks
  with generic counters "+1 dot → +1 unit"; no specific totals). Numbers: 1.
- L4: Nora's bar: `9 − 3 = 6` inside; Leo's green block becomes two copies of Nora's, the second braced "+6 extra".
  Don't write 2 or 12 (not said on this line). Numbers: 9, 3, 6.
- L5: row `9 + 6 = 15` ✓ green. Numbers: 9, 6, 15.
- L6: "When to use it" pill: "Same edge dots? Compare only the inside dots." No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card full opacity, others dimmed.
- L1–L2 (C, 18): row `9 × 2 = 18`; L2: the two bars from sol2: Nora's violet edge block and Leo's are the SAME size,
  only the green block grows; strike the `9 × 2 = 18` row. Numbers L1: 18, 9, 2. L2: none.
- L3 (B, 16): row `12 + 4 = 16` with a red "− 1 missing" tag. Numbers: 16, 12, 4, 1.
- L4 (D, 19): row `12 + 8 − 1 = 19`, tag "all 8, not half". Numbers: 19, 8, 12, 1.
- L5–L6 (E, 21): L5 tag "Nora: 9 inside?" (red). L6: rows `9 × 2 = 18 inside` and `18 + 4 − 1 = 21`, then strike the
  E card's rows. Numbers L5: 21, 9. L6: 18, 4, 1, 21 (and 9 × 2 already said).

### variant (chapter "Your turn: three times the dots"), 2 lines
Card titled "Fern's shapes": L1 "Two shapes, each with 10 edge dots" (two grey "?" cards, no drawn shapes);
L2 "First: area 12", "Second: inside dots × 3", "Area = ?". Numbers: 10, 12, 3.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three times the dots: the answer"), 4 lines
- L1: rows `½ × 10 = 5` and `5 − 1 = 4`, violet "edge part = 4". Numbers: 10, 5, 1, 4.
- L2: rows `12 − 4 = 8 inside` and `8 × 3 = 24 inside`. Numbers: 12, 4, 8, 3, 24.
- L3: row `24 + 5 − 1` (no result yet). Numbers: 24, 5, 1.
- L4: `= 28` + green badge (chime at line end). Numbers: 28.

### recap (chapter "Recap"), 2 lines
- L1: the two bars again, violet edge block locked (small lock icon), green inside block glowing. Text: "Same edge dots →
  same edge part. Only the inside dots change the area." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy dot counting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Twice as Big?"**. Figure: Nora's triangle on dot paper (violet edge dots) beside a
grey "?" card, a green "× 2" arrow between them. Never 15, no choice row, no Leo triangle.

## Title + thumb pairs (≤ 60 chars)
1. **Double the Inside Dots, Double the Area? | AMC 8 Geometry** (57) + "Twice as Big?" ← picked
2. 8 Edge Dots, Area 9: Double the Inside? | AMC 8 Geometry + "Nora vs Leo"
3. Twice the Dots Inside: New Area? | AMC 8 Pick's Theorem + "Does It Double?"
4. Leo Doubles Nora's Inside Dots: Area? | AMC 8 Geometry + "Twice as Big?"
5. Dot Paper Area Puzzle: 2× the Inside Dots | AMC 8 Geometry + "Area × 2?"
Picked 1 over 3: the hook is the trap question itself and reads alone in 40 chars; "Pick's theorem" goes in the
description line 3 (query test: "AMC 8 Pick's theorem", "dot paper area inside dots", "lattice points area problem").
