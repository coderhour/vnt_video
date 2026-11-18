# Build brief: 2026-11-12-geometric-probability

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-geometric-prob"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (66 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
`caption_digits: true`: add a `captions` map (like `2026-11-12-arrangements-with-repeats`) wherever a spoken fraction or
coordinate should read as maths in the caption: "thirteen thirty-seconds" → 13/32, "zero zero" → (0, 0), "three, four" → (3, 4),
"one and a half, two" → (1.5, 2), "a, b" → (a, b), "x comma y" → (x, y), "pi over sixteen" → π/16.
Line numbers below are 1-based within each scene.

## Colours (one per quantity, whole video, figure AND KaTeX)
- **total** region / total area = blue `C.blue` #3c83f6: 4 px outline + very light blue fill (≈ 8 % alpha).
- **favorable** region / area = primary green `C.primary` #0cc281, ≈ 45 % fill, solid edge.
- the complement ("miss" / the part we subtract: Ex1's middle, Ex3's miss triangles) = slate #94a3b8, ≈ 40 % fill, diagonal hatch.
- first random number **x**, Ana's time **a** (horizontal axis) = violet `C.violet` #7b61ff; second number **y**, Ben's time
  **b** (vertical axis) = amber `C.amber` #f59f0a. Axis labels and tick numbers in these colours.
- darts = small dark (#333) crosses/dots with a tiny drop shadow. Lines/bisectors = dark #333, 4 px (dashed while being built).
- Traps red `C.error` #ef4343, correct answers success green.
- Formula card (KaTeX, ≥ 96 px): `P = \dfrac{{\color{#0cc281}\text{favorable area}}}{{\color{#3c83f6}\text{total area}}}`;
  1-D version (says L7, smaller, 64 px): `P = \dfrac{{\color{#0cc281}\text{favorable length}}}{{\color{#3c83f6}\text{total length}}}`.

## Figure B: the board (intro, says, proof1, short hook/proof, Thumb)
Maths coords (units, y up): board square [0,4]×[0,4], 150 px per unit (600 px), left half of the stage, bottom edge at
screen y ≈ 800. Inner square [1,3]×[1,3] (centred, half as wide).
- **intro** L1 frame 0: board + inner square (inner green, board blue) already on screen, one dart already stuck in it.
  Three more darts land on L1 (seeded positions, e.g. (0.6, 3.2), (2.4, 1.7), (3.5, 0.5)), each a quick drop + `SFX.click`.
  On "half as wide": dark width braces under the board and under the inner square, labelled `width` and `½ width` (text,
  NO numbers here: 4 and 2 first appear in says L5). On "one-half chance?" a red chip `½ ?` and on "NO!" it shakes and strikes.
  L2 on "one quarter" the inner square duplicates into 4 copies tiling the board (2×2 slide, ~25 frames) and chip `¼` (green).
  Do NOT show `¼` before the word "quarter".
- **says** L1 title card `Geometric probability` (≥ 72 px) top right. L2 two pills: "lands on the board", "every spot equally
  likely" (the darts from the intro stay, scattered evenly). L3 the formula card, built term by term (P, favorable, bar, total).
  L4 the board pulses blue on "Total", inner square pulses green on "Favorable". L5 rows `4 \times 4 = 16` (blue 16),
  `2 \times 2 = 4` (green 4); braces now show `4` and `2`. L6 row `\dfrac{4}{16} = \dfrac{1}{4}` and a pill
  "½ as wide → ¼ of the area". L7 small segment (length ≈ 600 px) under the card: blue segment, a green piece of it, and the
  1-D card (no numbers).

## proof1: counting cells (Figure B again) — THE key visual, build it exactly
- L1 grid lines draw in at x = 1, 2, 3 and y = 1, 2, 3 (16 unit cells), inner square removed (plain board).
- L2 each cell flashes in turn (left→right, bottom→top, ~4 frames each) and gets a small label `1/16` (KaTeX, 36 px is fine
  inside a cell); then labels fade except one sample `1/16`.
- L3 shade six cells green one by one (0-based col, row from bottom-left): (0,0), (1,0), (2,0), (0,1), (1,1), (0,2) — a
  staircase. A counter `6` ticks 1…6. Row `P = \dfrac{6}{16}`.
- L4 row `= \dfrac{\text{shaded area}}{\text{total area}}` (green / blue words), each cell has area 1 (chip `cell area = 1`).
- L5 new board, same size: a green quarter disc of radius 4 centred at (0, 0) (curvy edge). Grid 8×8 → 16×16 → 32×32
  (one step every ~25 frames); in each, the cells fully inside the disc tint green, the rest stay plain. No numbers.
- L6 tie-back card: "Equal pieces, equal chances." Hold 0.5 s.

## proof2: two numbers → one point (Figure X)
Unit square [0,1]×[0,1], 500 px, axes: x violet along the bottom (ticks 0 and 1 only), y amber up the left (0 and 1).
- L1 two number lines appear, violet x-line and amber y-line, each 0 to 1, with a sliding dot that stops at a random spot
  (x ≈ 0.62, y ≈ 0.35; no values printed, just "x" and "y").
- L2 the violet line rotates/moves to become the square's bottom edge, the amber line its left edge; dashed guides from the two
  dots meet at a dark dart `(x, y)` inside the square.
- L3 10×10 grid draws in; on "x picks a column" the column containing the dart tints violet; on "y picks a row" its row tints
  amber; their overlap cell glows. Small labels `1/10` under the column and beside the row.
- L4 row `\dfrac{1}{10} \times \dfrac{1}{10} = \dfrac{1}{100}` for every cell; all 100 cells flash once together; pill
  "2 random numbers = 1 dart at a square". Hold 1.5 s.

## Figure E1: the edge frame (ex1, ex1-solve, traps L1–L2, short `use`)
Square [0,10]², 60 px per unit (600 px), left half. Tick labels 0, 3, 7, 10 on both axes ONLY when named (see below).
- ex1 L1 square (blue), side brace `10`. L2 the frame (points within 3 of a side) fills green, a brace `3` on one strip.
  Question text on the right panel. Choices are NOT shown in this example.
- ex1-solve L1 row `10 \times 10 = 100` (blue). L2 the frame flashes; the middle square [3,7]² outlines dashed slate.
  L3 middle fills slate-hatched, brace `10 - 3 - 3 = 4` along its bottom (4 slate). Do NOT show 4 before L3.
  L4 rows `4 \times 4 = 16`, `100 - 16 = 84` (84 green). L5 row `\dfrac{84}{100} = \dfrac{21}{25}` — answer reveal: boxed
  green, chime at END of line. Do NOT show 84 before L4 or 21/25 before L5.

## Figure E2: closer to which point? (ex2, try2, ex2-solve)
Square [0,4]², 150 px per unit (600 px), left half, tick labels 0…4 on both axes. Point O (0,0) green dot labelled `(0, 0)`,
point Q (3,4) dark dot on the top edge labelled `(3, 4)`.
- ex2 L1 square + O; L2 Q appears and a grey dashed segment O–Q. L3 choice chips A–E: `3/8`, `13/32`, `1/2`, `19/32`, `5/8`.
- **try2** (pause card): square, O, Q, segment and question only. NO bisector, NO midpoint, NO shading.
- ex2-solve L1 row `4 \times 4 = 16` (blue). L2 a dark dashed line appears perpendicular through the midpoint (draw it as a
  short piece near M first); two equal ticks on two sample points' distances to O and Q (one sample point on the line).
  L3 midpoint M (1.5, 2) dot + label `(1.5, 2)`, right-angle mark where the line crosses O–Q.
  L4 a step triangle on O–Q: `3` across, `4` up (dark); then it turns 90° about M (~30 frames) into `4` across, `3` down.
  L5 chip `slope: 3/4 down per 1 across`.
  L6 from M, a dark step arrow left `1.5` and up `9/8`; row `2 + \dfrac{9}{8} = \dfrac{25}{8}`; the line now reaches
  the left edge at (0, 25/8), label `25/8`. L7 arrow right `2.5`, down `15/8`; row `2 - \dfrac{15}{8} = \dfrac{1}{8}`; line reaches
  (4, 1/8), label `1/8`. The full line is now solid.
  L8 the region below the line (trapezoid (0,0), (4,0), (4,1/8), (0,25/8)) fills green; its parallel sides glow.
  L9 rows `\dfrac{25/8 + 1/8}{2} = \dfrac{13}{8}`, `\dfrac{13}{8} \times 4 = \dfrac{13}{2}`, `\dfrac{13/2}{16} = \dfrac{13}{32}` —
  answer reveal on the word "thirteen thirty-seconds" (the last one): chip `13/32` green, chime at END of line.
  Do NOT show 13/32 (or the 13/8, 13/2 rows) before L9.
  L10 the region above the line tints grey, chip `19/32` grey + tag "far side"; chip `1/2` grey + tag: the square's centre (2,2)
  dot shown ABOVE the line ("line misses the centre").
  L11 a red dashed line from (0,3) to (4,0) (parallel to the real one, below it), its triangle shades red-tint; chip `3/8` grey
  + tag `6/16`; chip `5/8` grey + tag "its far side".

## Figure E3: the cafe square (ex3, try3, ex3-solve, tips)
- ex3 L1 a clock strip: a horizontal timeline 6:00 → 7:00 with two figures/icons "Ana" (violet) and "Ben" (amber) placed at
  unknown spots ("?"). L2 chips `Ana waits 10 min` (violet), `Ben waits 20 min` (amber); "P(meet) = ?". L3 choice chips A–E:
  `11/36`, `31/72`, `7/16`, `5/9`, `41/72`.
- **try3** (pause card): the timeline + chips + question only. NO square (the square IS the solution idea).
- ex3-solve L1 the timeline morphs into a square (the Figure X move: Ana's line → bottom edge, Ben's → left edge).
  Square [0,60]², 9 px per unit (540 px), ticks 0, 10, 20, …, 60 (minutes after 6:00); axis titles `a` (Ana, violet),
  `b` (Ben, amber).
  L2 a dart at (a, b) ≈ (25, 40); row `60 \times 60 = 3600` (blue).
  L3 the diagonal b = a dashed thin; the line b = a + 10 from (0,10) to (50,60) draws; region above it hatches slate,
  label "Ben > 10 min late: miss". L4 legs braced `60 - 10 = 50` (both legs, 50); row `\tfrac12 \times 50 \times 50 = 1250` (slate).
  L5 line b = a − 20 from (20,0) to (60,40); region below it hatches slate; legs braced `60 - 20 = 40`; row `\tfrac12 \times 40 \times 40 = 800`.
  L6 the band between the lines fills green; rows `1250 + 800 = 2050`, `3600 - 2050 = 1550` (1550 green).
  L7 row `\dfrac{1550}{3600} = \dfrac{31}{72}` — answer reveal, the STRONG motion beat of the video (band pulses, confetti or
  shotcraft reveal card), chime at END of line. Do NOT show 1550 before L6 or 31/72 before L7.
  L8 chip `41/72` grey + tag "miss"; chip `11/36` grey + mini square with a symmetric band ±10 (tag "both wait 10").
  L9 chip `5/9` grey + mini band ±20 ("both wait 20"); chip `7/16` grey + mini band ±15 ("both wait 15").
- **tips** L1 Figure E1 frame and Figure E3 band side by side, each with its slate "subtract" part flashing; pill
  "find the misses, subtract". L2 the cafe square re-labels its ticks 0…6 (blocks of 10 min); rows `6 \times 6 = 36`,
  `\tfrac12 \cdot 5^2 + \tfrac12 \cdot 4^2` (no answer needed; it may show `= 20.5` but nothing else).

## Traps
- L1 Figure E1 again; four strips 3×10 drop in one by one (red tint, overlapping at the corners → corners turn darker red);
  row `4 \times 30 = 120` (red). L2 the four corner 3×3 squares blink (double-counted), chip `120 > 100` ✗, then the
  middle square [3,7]² glows slate ("find the middle").
- L3 new figure: rectangle [0,4]×[0,2], 100 px per unit (400 × 200 px), x violet ticks 0…4, y amber ticks 0…2.
  L4 rectangle blue, row `4 \times 2 = 8`; line y = x from (0,0) to (2,2) and the triangle (0,0), (0,2), (2,2) fills green,
  row `\tfrac12 \times 2 \times 2 = 2`. L5 row `\dfrac{2}{8} = \dfrac{1}{4}` ✓; then a red ghost square [0,4]² with its half
  triangle and red row `\dfrac{8}{16} = \dfrac{1}{2}` ✗.
- L6 square [0,4]², 120 px per unit; L7 four red dashed full circles of radius 1 at the corners (mostly outside) ✗, then
  only the four green quarter discs inside remain; they slide together into one full disc (radius 1) beside the square; row
  `\dfrac{\pi \cdot 1^2}{16} = \dfrac{\pi}{16}`.

## Summary (the screenshot frame)
Card: the formula card big + "every spot equally likely" + small Figure B (board with green inner square) + small Figure X
(unit square with a dart, `(x, y)`). L2 three mini reminders: "Edge frame: subtract the middle", "Closer point: perpendicular
bisector", "Cafe: two times → one square". Last line =
`<SignOff start={at(scene, 2, 0.6)} text="Aim true!" />` (`at` is 0-based: line 3) (start late so the card is readable first).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Probability` / `= Area?` (96 px; check the 560 px column), figure: Figure B big
(blue board, green inner square, 4–5 darts). The formula card may appear small. Never an example's answer (no 21/25, 13/32, 31/72).

## Meta
Already written: `videos/2026-11-12-geometric-probability/meta.json` (add the chapter list from `tts.py` into the description,
replacing `<chapters from tts.py>`). Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh
2026-11-12-geometric-probability <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
- **hook** (~3 s) L1 e.g. "AMC ten formula! Why is a probability just one area over another?" Frame 0 = Figure B (board +
  green inner square + 1 dart) centred big (≈ 160 px per unit), formula card above (96 px) at y ≈ 385. No fade-in.
- **proof** (15–18 s) reuses proof1 re-laid out big: grid cuts into 16 cells (whoosh), each `1/16`; six staircase cells shade
  with a ticking counter, `6/16`; curvy quarter disc with grids 8 → 16 → 32; then the Figure X move (two number lines fold into
  a square, column × row cell glows). Something changes every 2–3 s.
- **use** (~8 s) Example 1 (Figure E1): frame green, middle `10 − 3 − 3 = 4`, `100 − 16 = 84`, answer chip `21/25` on the
  spoken answer word (riser 31 frames before, chime at line end).
- **reveal** (~5 s) "Save this for the AMC 10! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (board + inner square + dart + card, same place).
Every number in the short comes from the long video (16, 1/16, 6/16, 10, 3, 4, 100, 16, 84, 21/25), checked in verify.py.
No answer to Example 2 or 3 in the short.
