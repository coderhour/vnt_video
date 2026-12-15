# Builder brief: 2026-12-15-tic-tac-toe-cube-lines

Question `amc_practice_amc10_geometry_template:c2-033` (AMC 10, level 5). 64 points (x, y, z), each coordinate 0..3.
How many lines pass through at least three of them? Choices A 72, B 76, C 140, **D 148** (bank correct_index 3), E 296.
Breakdown: 76 four-dot lines + 72 three-dot lines. Variant (3×3×3, 27 dots) answer **49**. `verify.py` asserts all of it.
60 narration lines. App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: no mp4 yet, vnt export only).

Related video: `2026-12-01-remainder-one-cube-lines` (same 4×4×4 block, only the 21 points with sum ≡ 1 mod 3, solved by "floors").
Not a duplicate (different point set, different main trick: direction types + bigger-cube shell + middles), but keep the look
distinct: no tilted "floor" planes here.

Hook pattern: which is bigger / guess first (four-dot lines vs exactly-three lines; answer 76 vs 72, resolved at the end of sol1-total).
Title: "3D Tic-Tac-Toe Has 76 Lines. Is That All? | AMC 10 Counting". **Thumb hook: "4 Dots or 3?"** (no word shared with the title).

## Global rules
- Never show 148, "D" highlighted, or the 76/72 split before `sol1-total` line 0. Running totals 48 / 72 / 28 may appear in their scenes.
- Never show 49 before `variant-answer` line 2; never show 98 before variant-answer line 1.
- The hook's answer ("four dots win") only on sol1-total lines 1–2. In intro just two labelled counters "4 dots: ?" / "exactly 3: ?".
- Colors: straight lines = primary `#0cc281`; flat diagonals = secondary `#7b61ff`; space diagonals = orange `#f59e0b`;
  traps = `#ef4343`; new shell layer (sol2) = light grey dots `#b8c0cc`. Four-dot lines solid, three-dot lines dashed, so
  the "4 vs 3" split stays readable in every scene.
- Never pop all lines at once; draw one, then ghost copies + a ×n counter (`slideCount` style).

## The dot cube (one projection, reuse everywhere)
Oblique projection, stage on the left: `S(x,y,z) = (300 + 120x + 55y, 760 − 38y − 120z)` (screen y down, z up).
Bounding box x 300..825, y 286..760. Checked in Python: all 64 dots land on distinct pixels (min gap 45 px) and **no three
dots look collinear on screen unless they are collinear in 3D** (0 spurious triples), so any straight row a kid sees is real.
Dot radius 8 px; depth cue: opacity 1.0 at y=0 down to 0.55 at y=3 (back). Draw the 12 cube edges (0..3 box) thin grey.
Axis arrows from the (0,0,0) corner labelled x, y, z (48 px). Right panel (x ≥ 1000) holds rows of KaTeX / counters.
For a single 4×4 layer (sol1-flat) use a flat front-on grid: `L(i,j) = (1100 + 110i, 700 − 110j)`, i,j = 0..3.

## Scenes
**intro** (L0–1): cube of 64 dots from frame 0. L0: one solid green four-dot line (the straight line y=1, z=2 along x)
and one dashed purple three-dot line ((1,0,0),(2,1,0),(3,2,0)) blink in; two chips
"4 dots: ?" and "exactly 3: ?" with a "?" between them. L1: "Guess!" pill.
**question** (L0 name line; L1 "AMC 10-style" chip; L2 point set `(x,y,z),\ x,y,z\in\{0,1,2,3\}` on screen; L3 "64 points" +
question text; L4–5 choice row A 72 · B 76 · C 140 · D 148 · E 296, choices lighting up as read). Full question card by ~8 s.
**asked** (L0 the three edge lengths 4 / 4 / 4 labelled on the cube; L1 one slanted line through 3 dots highlighted with "≥ 3 dots").
**try1**: pause card, Countdown seconds={5}, cube still visible.

**sol1-hops**: L0 a line with its dots marked, arrow "1 hop" between neighbours. L1: a hop of 2 in x: draw 0 → 2 → 4 with the "4"
ghost dot OUTSIDE the cube in red, label "0 → 2 → 4 ✗ (block is 0 to 3)". L2: KaTeX `\text{hop} = (a,b,c),\ a,b,c \in \{-1,0,1\}`.
L3: three mini direction icons, one per colour: straight (1,0,0), flat diagonal (1,1,0), space diagonal (1,1,1).
**sol1-straight**: L0 one green line along x through 4 dots. L1 the front face (x=0) glows: 16 spots, line pokes through one;
L2 ghost all 16 green x-lines with counter ×16, then "3 directions × 16 = 48" row.
**sol1-flat**: L0 highlight one layer (z = 0) of the cube in purple tint. Then cross-fade to the flat 4×4 grid `L(i,j)`.
L1 the long diagonal (0,0)→(3,3) solid purple, "4". L2 the two neighbours (1,0)→(3,2) and (0,1)→(2,3) dashed, "3" each;
then the next ones (2,0)→(3,1), (0,2)→(1,3) in grey with "2 ✗". L3 mirror for the other direction: row "2 directions × 3 = 6
per layer". L4: back on the cube, show 4 layers in each of 3 orientations as thin slabs (12), row "12 × 6 = 72".
**sol1-space**: L0 one main diagonal (0,0,0)→(3,3,3) solid orange. L1 all 4 main diagonals, "4 directions". L2 slide the
(0,0,0)→(3,3,3) diagonal one step along +x: (1,0,0),(2,1,1),(3,2,2) dashed orange, "3 dots"; then −x, ±y, ±z one at a
time, leaving ghosts (6 total) and a ×6 counter. Nice extra: an inset looking down the diagonal shows the 6 neighbours as a
hexagon around it (optional). L3 row "4 × (1 + 6) = 28".
**sol1-total**: L0 row `48 + 72 + 28 = 148`, 148 revealed at line END (chime), answer chip D lights green. L1: hook answer, two
columns: "4 dots: 48 + 24 + 4 = 76" (solid strokes) and L2 "exactly 3: 48 + 24 = 72" (dashed), then "76 > 72" with the
"4 dots" chip winning.

**sol2-shell**: L0 four-dot lines only (solid). L1 grow a grey 6×6×6 shell (coordinates −1..4, same S()) around the cube —
fade in, don't overload: draw the shell's grey dots small (r 5) and the old cube on top. L2 extend one line, e.g. y=1,z=2
along x: end dots (−1,1,2) and (4,1,2) pulse. Also a diagonal: (0,0,0)→(3,3,3) extends to (−1,−1,−1) and (4,4,4).
L3: pick shell dot (−1,4,2): label "−1 → step +1, 4 → step −1, 2 → stays"; its one line (0,3,2),(1,2,2),(2,1,2),(3,0,2)
draws in. L4 row `6^3 - 4^3 = 216 - 64 = 152`. L5 row `152 \div 2 = 76`.
**sol2-middles**: L0 three dots in a row with the centre one ringed. L1 a four-dot line with its two triples bracketed (2), a
three-dot line with one (1). L2: for a hop along x, middle's x must be 1 or 2 (highlight the two inner x-slabs).
L3–L5 a table, one row per line: straight `2 × 16 = 32,\ ×3 = 96`; flat `2×2×4 = 16,\ ×6 = 96`; space `2×2×2 = 8,\ ×4 = 32`.
L6 `96 + 96 + 32 = 224` triples. L7 `224 - 76 = 148` (148 at line end). L8 small "when?" note: "multiply, don't draw".

**traps** (one red card per line, sums on the card):
- L0 A 72: "only exactly-3 lines: 48 + 24 = 72".
- L1 B 76: "only 4-dot lines = 4×4×4 tic-tac-toe wins: 48 + 24 + 4".
- L2 C 140: show the diagonal with only 4 neighbours (±x, ±y), the ±z ones crossed out; L3 card "4 × (1 + 4) = 20,
  48 + 72 + 20 = 140, 8 missing".
- L4 E 296: a line with two arrows, one from each end: "148 × 2 = 296".
**variant**: 3×3×3 dot cube (S() with coordinates 0..2, same origin). L0 "27 dots"; L1 question "lines through 3 dots?".
**try2**: Countdown seconds={5}.
**variant-answer**: L0 grey shell 5×5×5; L1 `5^3 - 3^3 = 125 - 27 = 98`; L2 `98 \div 2 = 49` (49 at line end);
L3 check row `27 + 18 + 4 = 49` (green / purple / orange).
**recap**: L0 card "hop = 0 or ±1 → sort by direction", L1 "full lines: wrap in one more layer, count ends ÷ 2".
L2 `<SignOff start={at('recap', 2, 0.1)} text="You've got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "4 Dots or 3?" at 96 px ("4 Dots" green, "3?" purple). Figure: the 64-dot cube big on the right
(scale ~1.3× of S()), one solid green four-dot line (y=1, z=2 along x) and one dashed purple three-dot line
((1,0,0),(2,1,0),(3,2,0)). No numbers 148/76/72, no choices.

## Chapters
The question · Solution 1: sort by direction · Solution 2: a bigger cube · Common traps · Your turn: a smaller cube · Recap.
`meta.json` description has a "CHAPTERS" placeholder line: replace it with tts.py's chapter list.
