# Build brief: 2026-12-14-tic-tac-toe-triangles

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-586` (difficulty 5). Answer **32** (choice D, index 3).
Variant (two rows of four dots, 1 unit apart, area exactly 1) answer **16**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (same grid, different problem): `2026-11-19-isosceles-right-9-dots`** (isosceles right triangles on these
same 9 dots; sorted by size / right-angle corner, twelve-dot variant) and `2026-12-14-pegboard-area-six` (area on a dot
grid, pegboard + rubber band look). **Keep visuals different**: no pegboard / rubber band / sliding peg, no "stand on the
right angle" corner markers, no size-sorted gallery. This video's look = a **tic-tac-toe board** (faint # lines, dots at
cell centres), three colour-coded **families** (solution 1) and thick **shelf bars** (solution 2).

Bank prompt (verbatim on the question card): "The \(9\) dots shown are \(1\) unit apart in each row and column. How many
triangles with all three corners among the dots have area exactly \(1\)?"
Choices (in this order): (A) 16, (B) 24, (C) 28, (D) 32, (E) 36. Letters are safe here (no points are named), so the
choice row shows A–E labels.

Hook pattern: **real-world setup** (Sage, tic-tac-toe board). One line, 12 words, no size claim, rules out nothing.

## Global rules
- **Full question card AND the choice row on screen by ~8 s**: the card + all five chips appear at the START of question L1
  (each chip pulses as it's spoken on L3), not one by one.
- Never show 32, a ✓ on the 32 chip, the family counts 16 / 8 / 8, or "24 + 24 − 16" before their lines (below). The pre-pause
  scenes (intro, question, asked, try1) show no family colours, no shelves, no counts.
- Never show the variant answer 16 before variant-answer L5, or "2 × 2 × 4" before L4. variant and try2 show the
  2×4 dots and the variant question only (no choices).
- Shown == said: numbers that appear on each line = the numbers spoken on that line (lists below).
- Math ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac{1}{2}` (never `\tfrac`). No chained
  equations: `½ × 1 × 2 = 1` is one row; `4 − 5/2 = 3/2` one row.
- Answer reveals (sol1-total L2, sol2-upright L4, variant-answer L5): chime at the END of the line.
- Trap cards red `#ef4343`; correct `#21c45d`. Family colours: family 1 (right, legs 1 & 2) primary `#0cc281`, family 2
  (roof) secondary `#7b61ff`, family 3 (skinny) amber `#f59e0b`.
- Never animate a corner between dots: triangles appear by drawing their sides dot to dot (self-drawing polygon,
  `lib/grid.tsx`), copies step from spot to spot with faint ghosts + ×n counter (Slide/slideCount), never all popped at once.

## Figure (shared)
3×3 dots. Grid point (gx, gy), (0,0) = top-left, gx right, gy DOWN → screen **(420 + 200·gx, 200 + 200·gy)**: dots at
x 420/620/820, y 200/400/600 (dot r ≈ 14, `#333`). Tic-tac-toe lines (# shape) at x 520 and 720 (y 120–680) and y 300 and 500
(x 340–900), 6 px, `#333` at 15 % opacity, rounded caps. Right panel for rows/notes: x 1000–1880.
Equal spacing is GIVEN by the problem (no lengths are labelled before the pause), so no off-scale issue: the only figure
before the pause is the dot grid itself. Tilted example triangles before the pause: none (see intro).
Variant: 2 rows × 4 dots → screen (420 + 200·gx, 300 + 200·gy), gx 0–3, gy 0–1 (x 420–1020, y 300/500). Right panel x 1120–1880.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the tic-tac-toe board (lines a bit stronger here, 40 %) with the 9 dots at cell centres. A small "Sage" name tag
top-left of the board. On "links three crosses", three small green ✕ marks pop on dots (0,0), (0,2), (1,2) (one per beat),
then a triangle draws through them (one example only: no count, no area value shown). On "area one", a chip "area = 1 ?"
by the board. Numbers: 1.

### question, 4 lines
L1 (start): board lines fade to 15 %, crosses fade to plain dots, triangle fades out; the prompt card (right panel) and the
choice row (bottom of stage, y ≈ 760, five chips A–E) appear together. Unit marks "1" between (0,0)–(1,0) and (0,0)–(0,1)
(small brackets). Numbers: 9, 3, 1.
L2: highlight "area exactly 1" in the prompt. Numbers: 1.
L3: chips pulse in turn as spoken: 16, 24, 28, 32, 36.
L4 "Hi, I'm Vantee.": hold.

### asked, 2 lines
L1: three dots of the middle row flash red with a "✗ on one line" tag (no triangle). Then the small tilted triangle
(0,0), (1,0), (1,1) draws with a "✓ triangle" tag, and a "tilted ones count" note. No area labels anywhere. Numbers: none.
L2: goal row in the right panel: "Keep: area = 1 square unit". Numbers: 1.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, board + prompt card + choice chips still visible, calm.

### sol1-legs (chapter "Solution 1: sort by shape"), 4 lines
L1: right panel row `Area = \dfrac{1}{2} × base × height`, then row `base × height = 2` (boxed, it's the key). Numbers: 1/2, 2.
L2: shade the 1×2 box (0,0)–(2,1) lightly; draw its diagonal (0,0)–(2,1); the lower-left half fills green (family 1). Legs
labelled 1 and 2. Row `\dfrac{1}{2} × 1 × 2 = 1`. Numbers: 1, 2, 1/2.
L3: same box: the other diagonal draws; the 4 half-box triangles flash in turn (green outlines), ×4 counter. Numbers: 2, 4.
L4: the box steps (not slides) through its 4 spots: lying (0,0)–(2,1), (0,1)–(2,2); standing (0,0)–(1,2), (1,0)–(2,2),
ghosts left behind; row `4 × 4 = 16`, family chip "Family 1: 16" (green). Numbers: 2, 2, 4, 4, 16.

### sol1-roofs, 3 lines
L1: roof (0,0), (2,0), (1,1) draws in purple (long side along the top row, tip one step below the middle dot).
Label long side 2. Numbers: 2.
L2: height dashed from (1,1) to (1,0), labelled 1; row `\dfrac{1}{2} × 2 × 1 = 1`. Numbers: 2, 1, 1/2.
L3: step the roof through its spots with ghosts: top-row roof (tip down) ×1, middle-row roofs (tip up, tip down) ×2,
bottom-row roof (tip up) ×1, then the four column roofs (pointing sideways: long side in a column, tip one step left/right of the
middle dot). Counter ends ×8; chip "Family 2: 8" (purple). Small tags "rows 1 + 2 + 1", "columns +4". Numbers: 1, 2, 4, 8.

### sol1-skinny, 3 lines
L1: the big diagonal (0,0)–(2,2) draws thick amber. Numbers: none.
L2: third dot (1,0) lights; triangle (0,0), (1,0), (2,2) fills amber. Base (0,0)–(1,0) labelled 1, dashed height from
(2,2) up to the line of the top row (extend the base line dashed to x = 820) labelled 2; row `\dfrac{1}{2} × 1 × 2 = 1`.
Numbers: 1, 2, 1/2.
L3: around the diagonal's two ends, the 4 dots (1,0), (0,1) [next to (0,0)] and (2,1), (1,2) [next to (2,2)] ring in turn,
each making one skinny triangle (step through with ghosts), "×4"; then the other diagonal (2,0)–(0,2) gets its 4. Row
`4 × 2 = 8`; chip "Family 3: 8" (amber). Numbers: 2, 4, 8.

### sol1-total, 2 lines
L1: the three family chips line up: `16 + 8 + 8`. Numbers: 16, 8.
L2 "Thirty-two!": `= 32`, the D chip turns green with ✓ (the strong motion beat). Chime at line end. Numbers: 32.

### sol2-noshelf (chapter "Solution 2: find the shelf"), 4 lines
L1: a thick bar (12 px, `#0cc281`) lies along one level side and one upright side of a sample triangle (use (0,0),(2,0),(0,1)),
tag "shelf". Question chip "Every triangle?". Numbers: none.
L2: a 3×3 "rows / columns" highlight: three dots, one per row and one per column (use (0,0),(1,2),(2,1)), each row and
column tinted once. Numbers: 3.
L3: six mini 3×3 boards (small, right panel, 2 rows of 3) showing the 6 picks; the two straight diagonals get a red "flat ✗";
the 4 others draw their triangles. Numbers: 6, 2, 4.
L4: big: triangle (0,0), (1,2), (2,1) inside the 2×2 box (whole grid outline); the 3 corner triangles shade grey with
areas 1, 1/2, 1; rows `1 + \dfrac{1}{2} + 1 = \dfrac{5}{2}` and `4 − \dfrac{5}{2} = \dfrac{3}{2}`. Numbers: 2, 3, 4, 5/2, 3/2.

### sol2-level, 4 lines
L1: red tag "≠ 1" on 3/2; then title "Level shelves". Numbers: 1.
L2: shelf of 2 = thick bar on the top row (0,0)–(2,0); the middle-row dots glow, tag "height 1". Numbers: 2, 1.
L3: count rows as said: top-row shelf → 3 dots below (×3), bottom-row shelf → 3 above (×3), middle-row shelf → 3 + 3; row
`3 + 3 + 3 + 3 = 12` (one row, no chain). Step triangles through, ghosts. Numbers: 3, 12.
L4: short shelves (length 1): two per row in top and bottom rows; height 2 → the far row's 3 dots glow; row
`2 × 2 × 3 = 12`. Numbers: 1, 2, 3, 12.

### sol2-upright, 5 lines
L1: row `12 + 12 = 24` "level"; the board rotates 90° (one smooth turn of the whole board, dots stay on dots at the end),
row "upright: 24". Numbers: 24.
L2: a family-1 triangle shows both bars (level + upright) → tag "both kinds", the green chip "16 with legs 1 and 2" (24 are right-angled: the 8 with their apex over the middle have no upright leg), "counted twice".
Numbers: 16.
L3: row `24 + 24 − 16`. Numbers: 24, 16.
L4 "Thirty-two again!": `= 32`, ✓ green. Chime at line end. Numbers: 32.
L5: two small cards side by side "Families" / "Shelves"; "Shelves" gets a check "too many shapes? use me". Numbers: none.

### traps (chapter "Common traps"), 5 lines
Trap cards, red, one per line, with a mini board each:
- L1: A 16: only the green family. Numbers: 16, 1, 2.
- L2: B 24: green + purple shown, the 8 amber ones dashed/missing. Numbers: 24, 8.
- L3: C 28: all families but the 4 sideways roofs dashed out (`32 − 4 = 28`, one row). Numbers: 28, 4.
- L4: E 36: the 4 no-shelf triangles added in red (`32 + 4 = 36`). Numbers: 36, 4.
- L5: those 4 tagged `\dfrac{3}{2}` each. Numbers: 3/2.
D 32 chip stays green throughout.

### variant (chapter "Your turn: two rows of four"), 2 lines
2 × 4 dots (coords above), unit marks "1". L1 numbers: 2, 4, 1. L2: question card "How many triangles with corners on these
8 dots have area exactly 1?" Numbers: 8, 1. No choices.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the 2×4 dots + variant question visible.

### variant-answer (chapter "Two rows: the answer"), 5 lines
L1: shelf bar (0,0)–(2,0) (length 2), the other row's dots glow. Numbers: 2.
L2: the two shelves of the top row ((0,0)–(2,0), (1,0)–(3,0)) flash; four dots across, ×4 per shelf. Numbers: 2, 4.
L3: a short shelf (length 1) gets a red "height 2? ✗"; an upright side (0,0)–(0,1) with its triangle (0,0),(0,1),(2,1)
gets a tag "already counted" (its level shelf (0,1)–(2,1) glows). Numbers: 2.
L4: row `2 × 2 × 4`. Numbers: 2, 4.
L5 "Sixteen!": `= 16` green. Chime at line end. Numbers: 16.

### recap (chapter "Recap"), 2 lines
L1: card: "Area 1 → base × height = 2" and "Sort by shape or by shelf, fix double counts". Numbers: 1, 2.
L2: `<SignOff start={at(scene, 1, 0.1)} text="Go shelf hunting!" />` (spoken line: "Draw a tic tac toe board after dinner,
and go shelf hunting. Until the next board!").

## Thumb (SKILL §7)
`ThumbFrame`, marker "AMC 8 Practice". The tic-tac-toe board with 9 dots and ONE amber skinny triangle (0,0),(1,0),(2,2)
drawn (no area, no count). Hook text (3 words): **"Tilted Ones Too?"**. No answer, no choices.

## Title + thumb pairs
1. "9 Dots, Area Exactly 1: How Many Triangles? | AMC 8 Geometry" / "Tilted Ones Too?"  ← picked
2. "Tic-Tac-Toe Triangles of Area 1: How Many? | AMC 8 Geometry" / "Find Every One?"
3. "Which Triangles on 9 Dots Have Area 1? | AMC 8 Geometry" / "Sage's Board"
4. "Area 1 Triangles on a 3×3 Grid: How Many? | AMC 8 Geometry" / "Skinny Ones Count?"
5. "Sage's Tic-Tac-Toe Triangles: Area 1 Only | AMC 8 Geometry" / "Count Every One?"
Picked 1: numbers + search words (9 dots, area, triangles) up front; beat 2 because "tic-tac-toe" is not what people search.
