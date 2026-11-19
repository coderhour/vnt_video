# Build brief: 2026-11-18-disc-rolls-in-square

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-538` (difficulty 5). Answer **28 + π, choice D**
(correct_index 3). Never show or say 28 + π (or any choice value as a result) before sol1-subtract L3.
`narration.json` (50 lines, ~815 words, ~6:50) and `verify.py` are the contract: don't change maths or meaning (reword only for
TTS, and list every reworded line). `caption_digits` is on and every maths line has a caption override in `narration.json`
`captions` (π, −, ×); if you reword a line that has a `captions` key, move the key with it.
Lines most likely to need TTS rewording: the "pi over four" lines, "four minus pi" (may be heard as "for minus pie"),
"twenty-eight plus pi", "Choice A, twenty-eight minus pi". Say "pi" (never "π" in line text).
TTS check: if `--check` flags "disc" → "disk" on many lines, that's a homophone spelling the normalizer doesn't map, not a
mis-speak. Don't reword every line; report it to the orchestrator (adding a normalization pair in tts.py is its call).
Hook pattern: **surprise** ("rolls along every wall, yet five patches stay untouched"). It is paid off in sol1-corners L6, where
the five patches (1 middle hole + 4 corner gaps) are all shaded at once.
Line numbers below are 1-based within each scene. Coordinates: frame px 1920×1080 (y down); keep the stage above y ≈ 860.

Choices (letters fixed, KaTeX chips ≥ 56 px): A `28-\pi`, B `24+\pi`, C `32-\pi`, D `28+\pi`, E `32+\pi`.

## The figure (base = the bank's SVG)
Bank SVG (viewBox 260×240): square x 40→220, y 30→210 (180 px = 6 units, 30 px/unit); grey disc r = 30 (1 unit) centred at
(130, 180), i.e. touching the bottom side in the middle; a radius line labelled "1"; side labels "6" (bottom, left).
Rebuild it at **90 px/unit** → a 540 px square. Work in square units, origin at the square's bottom-left, y up
(screen: x_s = left + 90·x, y_s = top + 90·(6 − y)). Suggested left = 180, top = 150 (square spans y 150→690), leaving the right
panel (x ≈ 820→1880) for equation rows.
- Square: (0,0)–(6,0)–(6,6)–(0,6). Dark outline. Labels "6" under the bottom and left of the left side (≥ 48 px).
- Disc: radius 1, light grey fill as in the bank SVG (or a soft violet `#7b61ff` tint), dark outline, centre dot, radius line labelled "1".
- **Centre path** (dashed, violet): the square (1,1)–(5,1)–(5,5)–(1,5). Its side is 4.
- **Track** (the covered region, primary green `#0cc281` tint): the 6×6 square with its corners rounded off by quarter circles of
  radius 1 centred at (1,1), (5,1), (5,5), (1,5), minus the middle hole [2,4]×[2,4]. As an SVG path: outer rounded square
  (arcs radius 1 from (0,1) to (1,0) around (1,1), etc.) with the hole cut out (fill-rule evenodd).
- **Middle hole**: square (2,2)–(4,2)–(4,4)–(2,4), side 2. Shaded red-ish neutral (`#ef4343` at ~25% only in traps; in solutions
  use a light grey/white with a dark dashed outline so it reads "never touched", not "wrong").
- **Corner gap** (bottom-left; the others by symmetry): region bounded by (0,0)→(1,0), the arc of the circle centre (1,1) radius 1
  from (1,0) to (0,1) (the quarter circle's arc; it bulges toward the corner, its point nearest the corner is
  (1 − 1/√2, 1 − 1/√2) ≈ (0.293, 0.293)), then (0,1)→(0,0). Area 1 − π/4 ≈ 0.215. Same untouched styling as the hole.
- The corner unit square [0,1]×[0,1] (sol1-corners L3) as a thin outline; the quarter circle inside it (centre (1,1), radius 1,
  the quadrant toward (0,0)) shaded green.
- The figure is exact; don't use "nice" approximations for arcs (draw true arcs with SVG `A` commands).

Animating the roll: move the disc's centre along the centre path at constant speed (the disc's edge always touches a wall). At a
corner the centre turns on the spot (its path is a square; it doesn't round the corner). To paint the track behind the disc, draw
the precomputed track shape and reveal it with a mask = a stroke of width 2 units along the centre path, drawn up to the disc's
current position with round caps/joins (the union of disc positions so far). Never show a disc that pokes outside the square.

## Colours (one meaning each, whole video)
- disc and its centre path = secondary violet `#7b61ff`; track (covered) = primary green `#0cc281` tint;
- untouched patches (hole + corner gaps) = white/very light grey with a dark dashed outline, highlighted with a yellow `Mark` pulse when named;
- answer / correct = success `#21c45d`; traps = error `#ef4343`.

## Scenes

### intro (1 line) — chapter "The question" at 0:00
Figure on screen from frame 0: square, disc rolling once around (fast, ~4 s) and painting the green track behind it. At the end of
L1 the five untouched patches (hole + 4 corner gaps) blink/pulse once. No numbers on screen besides the figure's labels.
Numbers said: none. Do NOT show "28", "32" or π.

### question (4 lines)
L1 "Hi, I'm Vantee." — no extra visual.
L2: question card on the right: "A disc with radius 1 rolls around the inside of a 6 by 6 square…". Radius label "1" and side labels "6" highlight.
L3: "…always touching at least one side, until it comes back to where it started." Disc does one slow lap (reset the track paint
first or keep the track; either is fine) — keep it simple.
L4: "What is the area of the part of the square that the disc passes over?" then the 5 choice chips A–E appear (row under the card).
Full question card + figure must be on screen by ~8 s.

### asked (2 lines)
L1: highlight "always touching at least one side" and the goal "area … passes over".
L2: the green track region fades in (the full track shape, hole and corner gaps empty). Goal pill: "Area of the track = ?".

### try1 (pause, hold 5)
PauseCard / Countdown seconds={5}; question + figure stay visible.

### sol1-center — chapter "Solution 1: find what it misses"
L1: disc back at the bottom middle; its centre dot glows; a short "1" gap marker from the centre to the wall it touches.
L2: disc slides along the bottom; the centre leaves a dashed violet line at height 1 (label "1" between line and bottom side).
L3: the disc goes all the way round; the dashed centre path closes into the square (1,1)–(5,5). Row: `6 - 1 - 1 = 4`, label "4" on the path's side.

### sol1-hole (3 lines)
L1: disc on the bottom; a measure marker from the wall up through the disc: "1" to the centre, "1" more to the top edge → "2" (marker labels only, no equation row).
L2: same marker on all four sides (disc ghosts on each side, top edge at 2 from its wall); the middle square (2,2)–(4,4) outlines dashed.
L3: rows `6 - 2 - 2 = 2` and `\text{hole} = 2 \times 2 = 4`; label "2" on the hole's side.

### sol1-corners (6 lines)
L1: disc slides into the bottom-left corner until it touches both walls (zoom the figure to that corner, e.g. ×2, or show an inset).
L2: centre at (1,1); labels "1" over and "1" up from the corner (0,0).
L3: outline the 1 by 1 corner square [0,1]²; the quarter circle inside it shades green; the leftover tip (corner gap) stays empty.
L4: rows `\pi \times 1 \times 1 = \pi` and `\tfrac14` of it → `\dfrac{\pi}{4}` (use `\dfrac`, ≥ 48 px).
L5: corner square "= 1", rows `\text{gap} = 1 - \dfrac{\pi}{4}` and `4 \times \left(1 - \dfrac{\pi}{4}\right) = 4 - \pi`; ghosts of the other three corner gaps appear.
L6: zoom back out. All five patches pulse together (hole + 4 corner gaps), counter "5" or labels "hole" ×1, "gap" ×4.

### sol1-subtract (3 lines, hold 1.0)
Equation rows on the right panel:
L1: `6 \times 6 = 36`, then `36 - 4 = 32` (hole fades out of the square as it's subtracted).
L2: `32 - (4 - \pi)`, and under it the expansion `= 32 - 4 + \pi` (the "+π" in green: "gives back π"). Keep both rows true.
L3: `= 28 + \pi` → Answer badge "28 + π, choice D" with chime at the END of the line; chip D turns green.

### sol2 — chapter "Solution 2: build the outline"
L1: fresh figure: the track's outer shape only (rounded square, no hole yet), green.
L2: highlight the outer boundary: straight sides + four rounded corners.
L3: cut it into pieces: centre square (1,1)–(5,5) shaded, label "4 by 4 = 16".
L4: four strips: bottom [1,5]×[0,1], right [5,6]×[1,5], top [1,5]×[5,6], left [0,1]×[1,5]; each labelled "4 × 1"; row `4 \times 4 = 16`.
L5: four quarter circles (centres (1,1),(5,1),(5,5),(1,5), radius 1, each in its corner unit square); they slide together into one
full circle of radius 1 beside the figure, labelled "π".
L6: row `16 + 16 + \pi = 32 + \pi`.
L7: the hole (2,2)–(4,4) is punched out; row `32 + \pi - 4 = 28 + \pi` with a green check ("again!").
L8: small text: "rectangles + circle pieces".

### traps — chapter "Common traps"
One trap card per choice (red `#ef4343`), with the wrong expression and why. Show each sum on its card:
- L1 E: card "E: 32 + π" — figure = outer rounded shape with the hole NOT cut out (hole filled red-striped: "forgot the hole").
- L2 C: card "C: 32 − π" — figure: the four corner quarter circles (the green covered quarters) wrongly marked as "gaps" (red).
- L3: row `36 - 4 - \pi = 32 - \pi`; then the quarter circles flash green: "the disc COVERS these".
- L4 A: card "A: 28 − π" ("dropped the parentheses") — rows: right `32 - (4 - \pi)`; wrong `32 - 4 - \pi` with the brackets struck (strike the whole wrong row
  including its result `= 28 - \pi`, so no struck row reads as a true equation).
- L5 B: card "B: 24 + π" — "hole taken away twice".
- L6: rows `36 - 4 = 32`, then `32 - 4 - (4 - \pi) = 24 + \pi` with the second "− 4" in red (double counted).
- L7: habit card: little sketch of the disc snug in a corner with the gap shaded.

### variant — chapter "Your turn: a bigger disc"
L1: new figure: 10 by 10 square, disc radius 2 (use 54 px/unit → 540 px square; labels "10" and radius "2"). No hole, no gaps shown.
L2: card "What is the area of the part it passes over?" No answer anywhere (not in the choices row: there are no choices).
### try2 (pause, hold 5)
Countdown seconds={5}; variant figure stays.

### variant-answer — chapter "Bigger disc: the answer"
Units: square [0,10]², centre path (2,2)–(8,8), hole (4,4)–(6,6), corner squares [0,2]² etc., quarter circles centred (2,2) radius 2.
L1: row `2 \times 2 = 4`; disc against the bottom wall with its width "4" marked from the wall.
L2: rows `10 - 4 - 4 = 2`, `2 \times 2 = 4`; hole outlined.
L3: zoom to a corner: the 2 by 2 corner square, the quarter circle of radius 2 (green), the gap empty.
L4: rows `\pi \times 2 \times 2 = 4\pi`, quarter → `\pi`.
L5: rows `2 \times 2 = 4` (corner square), `\text{gap} = 4 - \pi`, `4 \times (4 - \pi) = 16 - 4\pi`.
L6: rows `10 \times 10 = 100`, `100 - 4 - 16 + 4\pi = 80 + 4\pi`; answer badge "80 + 4π" with chime at the
END of the line.

### recap — chapter "Recap"
L1: key-idea card: "Covered = whole − what it misses".
L2: the 6×6 figure again with the five untouched patches labelled "hole" and "corner gaps".
L3: `<SignOff start={at(scene, 2, 0.1)} text="Mind the corners!" />`.

## Numbers on screen per line (shown == said)
- intro L1: none (figure labels 6, 6, 1 only).
- question L2: 1, 6 by 6. L4: the 5 choices.
- sol1-center L1: 1. L2: 1. L3: 6 − 1 − 1 = 4.
- sol1-hole L1: 1, 1, 2 (marker labels). L3: 6 − 2 − 2 = 2, 2 × 2 = 4.
- sol1-corners L2: 1, 1. L3: 1 by 1. L4: π × 1 × 1 = π, π/4. L5: 1, 1 − π/4, 4 − π. L6: 5 patches (1 hole + 4 gaps).
- sol1-subtract L1: 6 × 6 = 36, 4, 32. L2: 4 − π, 32 − 4 + π. L3: 28 + π, D.
- sol2 L3: 4 by 4 = 16. L4: 4 × 1 strips, 16. L5: 1, π. L6: 16 + 16 + π = 32 + π. L7: 4, 32 + π − 4 = 28 + π.
- traps L1: 32 + π. L2: 32 − π. L3: π, 36 − 4 − π = 32 − π. L4: 28 − π, 32 − 4 − π. L5: 24 + π. L6: 36 − 4 = 32, 4, 4 − π, 24 + π.
- variant L1: 2, 10 by 10.
- variant-answer L1: 2 × 2 = 4. L2: 10 − 4 − 4 = 2, 2 × 2 = 4. L3: 2 by 2, 2. L4: π × 2 × 2 = 4π, π. L5: 2 × 2 = 4, 4 − π, 16 − 4π.
  L6: 10 × 10 = 100, 4, 16, 4π, 80 + 4π.

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook (96 px): **"What Does It Miss?"** (or "5 Spots It Never Touches"). Figure, big: the 6×6 square, the
violet disc snug in the bottom-left corner, the dashed centre path, a motion arrow along the bottom. No shaded track, no hole, no
gaps drawn, no numbers besides "6" and "1", never 28 + π.

## meta.json text (step 7)
- **title**: `A Rolling Disc Misses 5 Patches. Find Them! | AMC 8 Geometry` (60 chars)
- **description**:
```
A disc rolls all the way around the inside of a square, touching the walls. How much of the square does it cover?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on the area swept by a rolling circle inside a square, solved by subtracting the parts it misses (Level 5 of 5).
We follow the disc's center, find the spots it can never reach, and check it a second way by building the track from rectangles and circle pieces.
Then try a bigger disc in a bigger square on your own.

<chapter lines from tts.py>
```
- **pinned_comment**: `A disc with radius 1 rolls around the inside of a 6 by 6 square, always touching at least one side, until it comes back to where it started. What is the area of the part of the square the disc passes over? A) 28 − π  B) 24 + π  C) 32 − π  D) 28 + π  E) 32 + π. Comment your answer before you watch the solution!`
- `"created": "2026-11-18"`, `"question_id": "amc_practice_amc8_mock_test_template:c2-538"`, `"posts": []`.
