# Build brief: 2026-11-16-tilted-rectangles-grid

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-916` (difficulty 5). Answer **74, choice D**.
`narration.json` (57 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on and several captions are overridden in `narration.json` `captions` (2×2, 3×3, sums). Keep them.
Line numbers below are 1-based within each scene. Hook pattern: **which is bigger / guess first** (more or fewer than 70?).
Keep the stage above y ≈ 860 (captions). Closest reference build: `2026-10-29-dot-grid-squares` (same 4×5 dot grid, sliding
shapes with ghosts + ×n counter, box trick). Reuse `lib/grid.tsx` (dot grid, self-drawing polygons, `boxSquare`, `boxSpots`).

Choices (letters fixed): A 60, B 66, C 70, D 74, E 80.

## Coordinates (dot coords, then screen)
Dot coords `(c, r)`: column c = 0…4 left→right, row r = 0…3 **bottom→top** (maths style, r up). The bank SVG (viewBox 232×182,
dots at x = 16 + 50c, y = 166 − 50r, r = 4 black dots) is the base; scale ×3 → **150 px spacing**:
`screen x = 200 + 150c`, `screen y = 680 − 150r`. Grid spans x 200–800, y 230–680. Dots r = 10 px, `C.text` fill.
Right panel x 900–1860 for KaTeX rows (≥ 56 px, `\times`, longest row must end before x ≈ 1880).
"Up" in the narration = screen-up (decreasing screen y). Side directions below were chosen so the words match.

### Shapes (all corners in dot coords; draw closed polygons with 6 px strokes, light fill)
- **Upright example** (asked L2): (0,0) (3,0) (3,2) (0,2). Colour primary green `#0cc281`.
- **Little diamond** (side √2, steps "one across, one up") inside the 2×2 box with lower-left corner (c, r):
  (c+1, r) (c+2, r+1) (c+1, r+2) (c, r+1). Spots: c = 0, 1, 2 and r = 0, 1 → **6**. Colour blue `C.blue` #3c83f6.
- **Bigger tilted square** (side √5, steps "two across, one up") in the 3×3 box with left edge x0 (x0 = 0 or 1; r always 0–3):
  - A: (x0+1, 0) (x0+3, 1) (x0+2, 3) (x0, 2)  — side from (x0+1,0) to (x0+3,1) = two across, one up.
  - mirror twin B: (x0+2, 0) (x0+3, 2) (x0+1, 3) (x0, 1).
  Colour violet `#7b61ff`.
- **Long tilted rectangle** (√2 by 2√2 = two little diamonds glued) in the 3×3 box with left edge x0:
  - A: (x0, 2) (x0+1, 3) (x0+3, 1) (x0+2, 0) — short side (x0,2)→(x0+1,3) = one across, one up; long side (x0+1,3)→(x0+3,1)
    = two across, two down. Draw the faint middle cut (x0+1,1)–(x0+2,2) to show the two diamonds.
  - mirror twin B: (x0+3, 2) (x0+2, 3) (x0, 1) (x0+1, 0).
  Colour amber `C.amber` #f59f0a.
- **Snug box** outline: dashed grey `C.muted` rectangle on the box's grid lines.
Never tween a shape between spots (no invalid in-between states): jump dot to dot, leave a faint ghost at each spot, ×n counter.
Check frames: diamonds and long rectangles in adjacent spots overlap; show one at a time with ghosts at 0.15 opacity.

## Colours (one meaning each, whole video)
upright = green #0cc281, little diamond = blue, bigger tilted square = violet, long tilted rectangle = amber, box = dashed grey.
Tally chips on the right use the same colours. Traps red #ef4343; final answer success green #21c45d.

## Scenes

**intro** (chapter "The question"; one line, 13 words; figure from frame 0)
- Frame 0: the 20-dot grid, centred-left. On "Twenty dots" a quick counter `20` (dots pulse once, left→right).
- On "Guess first": two big chips on the right: `more than 70` vs `fewer than 70`, a big "?" between, amber "Guess first!"
  tag. Show one upright and one tilted (amber long rectangle A, x0=0) ghost rectangle on the grid to tease "tilted".
  Must NOT show 74 or any count.

**question** (no chapter; full question card up by ~8 s)
- At scene START (during L1 "Hi, I'm Vantee.", no other visual change) the question card appears at the top right
  (x 900–1860): "A grid has 4 rows of 5 dots, equally spaced. How many rectangles have all four corners at these dots?
  (The rectangles may be tilted, and squares count.)" Lines L2–L4 highlight their own sentence as read.
- L2: row labels / small `4 rows`, `5 dots` braces beside and under the grid.
- L5: choice row under the question card (y ≈ 700–800, x ≥ 900): `(A) 60 (B) 66 (C) 70 (D) 74 (E) 80` (≥ 56 px), each chip
  lights as read.

**asked**
- L1: four dots highlight one by one at (0,0) (3,0) (3,2) (0,2), with right-angle marks at each corner.
- L2: "upright" → the green upright example draws itself; "lean" → the amber long rectangle A (x0 = 0) draws itself.
  Small labels `upright` / `tilted` (48 px) beside each, in empty space on the right panel.
- L3: goal card: "count them all: miss none, count none twice".

**try1** pause card `<Countdown seconds={5}>`, grid + question card + choice row still visible.

**sol1-upright** (chapter "Solution 1: sort by shape")
- L1: title chip "sort by shape"; tally panel on the right with empty slots: `upright`, `little diamonds`, `tilted squares`,
  `long tilted`.
- L2: column numbers `1 2 3 4 5` (48 px) under the grid; two vertical green lines on columns 1 and 3 ("left side, right side").
- L3: column 1 links (arcs or bracket lines) to columns 2, 3, 4, 5 → `4`; then column 2 to 3, 4, 5 → `3` ("and so on").
- L4: KaTeX `4 + 3 + 2 + 1 = 10` (column 3 → `2`, column 4 → `1` appear as said).
- L5: row numbers `1 2 3 4` left of the grid; `3 + 2 + 1 = 6`.
- L6: one column pair (cols 1 & 3) × one row pair (rows 1 & 3) → the green rectangle (0,0)(2,0)(2,2)(0,2) lights;
  KaTeX `10 \times 6 = 60`; tally `upright: 60` (green).

**sol1-tilted**
- L1: tally recap `60`; grid clears to dots.
- L2: little diamond at box (0,0): corners (1,0)(2,1)(1,2)(0,1); arrow on one side labelled `1 across, 1 up`.
- L3: its snug 2×2 dashed box (0,0)–(2,2) appears; each diamond corner touches a different side.
- L4: box + diamond jump through the 6 spots (c = 0,1,2 × r = 0,1), ghosts, counter `×3` across then `×2` up;
  KaTeX `3 \times 2 = 6`; tally `little diamonds: 6` (blue).
- L5: violet square A at x0 = 0; side arrow `2 across, 1 up` on (1,0)→(3,1).
- L6: its 3×3 box (0,0)–(3,3); box jumps to x0 = 1 (2 spots across), `1 up` noted (the box is the full grid height).
- L7: in each spot the mirror twin B draws over (both visible, A solid, B dashed); KaTeX `2 \times 2 = 4`;
  tally `tilted squares: 4` (violet).

**sol1-long**
- L1: two blue little diamonds side by side, (1,1)(2,2)(1,3)(0,2) and (2,0)(3,1)(2,2)(1,1), merge into the amber long
  rectangle A x0 = 0 (outline (0,2)(1,3)(3,1)(2,0)), the shared middle cut fades to a thin line.
- L2: arrows: short side `1 across, 1 up` on (0,2)→(1,3); long side `2 across, 2 down` on (1,3)→(3,1).
- L3: 3×3 box, twin B, then box at x0 = 1 with A and B; KaTeX `2 \times 2 = 4`; tally `long tilted: 4` (amber).
- L4: a 4×4 dashed box tries to fit and overhangs the top of the grid (red ✗), label `needs 4 tall, grid is 3 tall`.
- L5: KaTeX `60 + 6 + 4 + 4 = 74`, tally sums; **answer reveal** (the one strong motion beat): choice D `74` chip turns
  success green with `Answer` + chime at the END of the line. Nothing shows 74 before this line.
- L6: hook payoff: the intro's two chips return, `more than 70` grows with a green ring (`74 > 70`, small).

**sol2** (chapter "Solution 2: the box trick"; layout: three box pictures in a row on the left/middle, text right)
- L1: one dashed upright box with the amber long rectangle A inside it, snug.
- L2: dots mark each of the 4 corners touching a DIFFERENT side (left, top, right, bottom sides each flash).
- L3: a 2×2 box with its 1 little diamond; label `holds 1`.
- L4: a 3×3 box showing all 4: violet A and B, amber A and B, as 4 mini copies (2×2 of mini 3×3 boxes, spacing ~60 px,
  each ≥ 180 px); label `holds 4`.
- L5: a 3×2 box (0,0)–(3,2) with a red ✗ and `holds 0`.

**sol2-count**
- L1: 2×2 box slides through its 6 spots (ghosts, `×6`), KaTeX `6 \times 1 = 6`.
- L2: 3×3 box at 2 spots (`×2`), KaTeX `2 \times 4 = 8`.
- L3: `6 + 8 = 14`, then `60 + 14 = 74` with green ✓ "matches Solution 1" (no chime, already revealed).
- L4: chip "big grid? count boxes".

**traps** (chapter "Common traps"; choice row across the top; one red card per trap, x 150–1770, y 260–760; grid mini
on the card)
- L1 chip A `60`: only green upright tally; tilted tallies greyed with red "forgot".
- L2 chip B `66`: `60 + 6 = 66`, the little diamond tally lit, the other two tilted tallies greyed.
- L3 chip C `70`: `60 + 6 + 4 = 70` (diamonds + bigger tilted squares lit).
- L4 still C: the amber long rectangle pops in with a red "left out: 4" tag.
- L5 chip E `80`: one little diamond shown twice, tagged `leaning left` and `leaning right`; `60 + 6 + 6 + 4 + 4 = 80`
  (written `60 + 2 \times 6 + 4 + 4 = 80`).
- L6: the diamond flips left-right and lands exactly on itself (overlay = one shape, `same!`); beside it a violet A flips
  into B, which is a different shape (`new twin`).
- L7 habit card (green outline, ≥ 56 px): "Upright first, then sort tilted ones by their snug box."

**variant** (chapter "Your turn: a square grid")
- L1: new grid 4 rows × 4 dots: `screen x = 200 + 150c`, `y = 680 − 150r`, c, r = 0…3 (x 200–650). Label `4 rows of 4 dots`.
- L2: question text on the right: "How many rectangles have all four corners on dots? Tilted ones count too."

**try2** `<Countdown seconds={5}>`, the 4×4 grid + question visible.

**variant-answer** (chapter "Square grid: the answer")
- L1: column numbers 1–4, pairs `3 + 2 + 1 = 6`.
- L2: rows `6`; `6 \times 6 = 36` (green tally `upright: 36`).
- L3: 2×2 box at 4 spots (c, r ∈ {0, 1}), a diamond in each, `×4`; tally `+4` (blue).
- L4: one 3×3 box = whole grid, showing violet A, B and amber A, B (x0 = 0); tally `+4`.
- L5: `36 + 4 + 4 = 44`, green success chip `44` + chime at the END of the line.

**recap** (chapter "Recap")
- L1: card row 1: `upright: pick 2 columns × 2 rows` with a mini grid.
- L2: card row 2: `tilted: sort by snug box, count boxes` (2×2 box → 1, 3×3 box → 4 mini icons).
- L3: card row 3: `mirror twin? check it's a new shape` (diamond flip = same, violet flip = new).
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Keep hunting!" />`.

## Numbers that must be on screen (shown == said)
intro 20, 70 · question 4, 5, choices 60 66 70 74 80 · sol1-upright 5, 4, 3, 2, 1, 10, 4 rows, 6, 60 ·
sol1-tilted 60, 1 across 1 up, 2×2, 3, 2, 6, 2 across 1 up, 3×3, 2, 1, 2×2=4 · sol1-long 1 across 1 up, 2 across 2 down,
3×3, 4, 4×4, 3, 60+6+4+4=74, 70 · sol2 2×2, 1, 3×3, 4, 3×2 · sol2-count 3, 2, 6×1=6, 2×4=8, 14, 60, 74 ·
traps 60, 66 (=60+6), 70 (=60+6+4), 4, 80 · variant 4, 4 · variant-answer 4 columns, 3+2+1=6, 6×6=36, 2, 2, 4, 3×3, 4,
36+4+4=44 · recap 2 columns, 2 rows.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook (96 px): **"How many rectangles?"** with a small red second line "Tilted ones too!".
Figure: the big 20-dot grid with ONE green upright rectangle (0,0)(3,0)(3,2)(0,2) and ONE amber long tilted rectangle A
(x0 = 1: (1,2)(2,3)(4,1)(3,0)), both bold. No count, no 74, no choice row.

## meta.json text
- title (68 chars): `AMC 8 Practice: Counting Rectangles on a Dot Grid — Tilted Ones Too!`
- description line 1: `AMC 8 practice problem on counting rectangles on a dot grid, tilted ones included, solved by sorting shapes and with a snug-box trick. (Level 5 of 5)`
  then: `Upright rectangles are the easy part. The tilted ones hide in plain sight.` / `Count them two ways, spot the traps behind every wrong choice, then try a square-grid variant.`
  then the chapter lines from tts.py.
- pinned_comment: `A grid has 4 rows of 5 dots, equally spaced. How many rectangles have all four corners at the dots? Tilted rectangles count, and so do squares. Is it 60, 66, 70, 74 or 80? Comment your answer before you watch the solution!`
