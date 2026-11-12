# Build brief: 2026-11-11-special-right-triangles

**AMC 10 Core Formulas** series (skill `.claude/skills/math-formula/SKILL.md`; read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). Model to copy for structure: `studio/src/videos/2026-11-11-pythagorean-theorem/`.
No `question_id`: `meta.json` gets `"contest": "AMC 10"`, `"formula": "amc10-special-right"`.
Badge (top right, Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
85 lines. Line numbers below are 1-based **within each scene**.

## Colours (one per ROLE, whole video, figure AND KaTeX)
- the leg `x` of the 45-45-90 and the short leg `x` of the 30-60-90 (and every side playing that role in the examples):
  violet `C.violet` #7b61ff
- the long leg of the 30-60-90 (`x√3`, the height `h`, and every long leg in the examples): amber `C.amber` #f59f0a
- every hypotenuse (`x√2`, `d`, `2x`, and the examples' hypotenuses): primary green `C.primary` #0cc281
- angle labels (30°, 45°, 60°, 90°) ink `C.ink` with pale arcs; right-angle marks are small squares, ink.
- traps / wrong moves red `C.red` #ef4343; correct answers success green `C.green`.
KaTeX e.g. `{\color{#7b61ff}x} : {\color{#f59f0a}x\sqrt3} : {\color{#0cc281}2x}`.
Never show a decimal. Coordinates below use decimals only so you can draw.

## Figure H: the hook square (intro, proof1 L8, traps L1, short hook)
Maths coords, y up. Square (0,0) (5,0) (5,5) (0,5), ~90 px/unit. Diagonal from (0,5) to (5,0) (top-left to bottom-right,
the same diagonal as the proof square). Labels "5" (violet) on the bottom side and the left side.
- **intro L1**: square on screen from frame 0. On "Is its diagonal ten?" the diagonal draws (green) with a "10?" tag at
  its middle. On "Nope!" a red ✗ stamps on the "10?". On "shortcut": red dashed path (0,5)→(0,0)→(5,0) along the two
  sides, tag `5 + 5 = 10`, and the green diagonal pulses (shorter than that path). Do NOT show 5√2 here (first said in proof1 L8).
- **intro L2**: title card "Special Right Triangles" (≥ 96 px) with two small icons under it: a 45-45-90 and a 30-60-90
  (figure A and B below, small, no labels).

## Figure A: the 45-45-90 (names45, check, proof1, summary)
R = (0,0) right angle, P = (4,0), Q = (0,4). ~100 px/unit (400 px legs). Left half of the stage in names45/names30.
- names45 L1 triangle draws, angle labels 45° at P and Q, right-angle mark at R.
- L2 both legs glow violet, label `x` on each.
- L3 hypotenuse glows green, label `x\sqrt2`; then ratio row under it `1 : 1 : \sqrt2` (coloured), ≥ 72 px.

## Figure B: the 30-60-90 (names30, check, proof2 result, summary)
R = (0,0) right angle, S = (2,0), T = (0, 2√3) ≈ (0, 3.464). ~100 px/unit (short leg 200 px, tall leg 346 px).
Right half of the stage (Figure A stays on the left, smaller if needed).
- names30 L1 triangle draws; 30° at T, 60° at S, right-angle mark at R.
- L2 short leg RS (bottom) glows violet, label `x`, and a thin arrow from the 30° to it ("across from the 30°").
- L3 hypotenuse ST green `2x`, then long leg RT amber `x\sqrt3` (on "The long leg").
- L4 ratio row `1 : \sqrt3 : 2`, then a pill "longest" under the 2 (green).
- check L1: pill "only these exact angles" over both figures; then on "biggest angle faces the longest side" three short
  arrows on Figure B: 90° → `2x`, 60° → `x\sqrt3`, 30° → `x`.
- check L2: row next to Figure B: `1^2 + (\sqrt3)^2 = 1 + 3 = 4`, then `2^2 = 4` ✓.

## Figure P1: half a square (proof1) — build exactly
Square (0,0) (4,0) (4,4) (0,4), ~100 px/unit, left/centre of stage. Lower half T1 = (0,0) (4,0) (0,4) (= Figure A), upper
half T2 = (4,4) (0,4) (4,0). Each half its own outline and its own pale tint once cut (T1 violet-pale, T2 grey-pale).
- L1 two small icons top right: a square with a dashed diagonal, an equilateral triangle with a dashed height (the plan).
- L2 square draws; labels `x` (violet) on the bottom and the left side; four right-angle marks.
- L3 diagonal (0,4)→(4,0) draws dashed. Fold: T2 reflects across the diagonal onto T1 (one rigid tween, ~35 frames, (4,4)
  lands on (0,0)), shows the overlap matching (both outlines coincide, a brief glow), then unfolds back (~35 frames).
- L4 at P = (4,0) and at Q = (0,4): the corner's two parts get arcs labelled 45° and 45° (4 arcs total, two per corner),
  row `45° + 45° = 90°`.
- L5 T2 slides away by a PURE TRANSLATION (+1.5, +1.5), fades to 30 %. T1 keeps: legs `x`, `x` (violet), right angle at
  (0,0), 45° at P and Q; the diagonal gets green label `d`.
- L6 row 1 (right panel): `x^2 + x^2 = d^2`.
- L7 row 2: `d^2 = 2x^2`, row 3: `d = x\sqrt2`; the label `d` morphs into `x\sqrt2`.
- L8 small Figure H inset: side 5, diagonal `5\sqrt2` ✓ green and `10` struck through red. Hold 1 s.

## Figure P2: half an equilateral triangle (proof2) — the key visual, build exactly
B' = (−2,0), C' = (2,0), A' = (0, 2√3) ≈ (0, 3.464); foot F = (0,0). ~100 px/unit.
- L1 triangle draws; all three sides green, label `2x` on each.
- L2 three 60° arcs, row `180° \div 3 = 60°`.
- L3 height A'F draws (dashed, then solid amber), right-angle mark at F.
- L4 the two halves get their own tints (left pale grey, right pale violet). Their hypotenuses A'B' and A'C' pulse together
  (both `2x`), the shared height pulses; then the bottom label `2x` splits into two violet labels `x` and `x` (on FB' and FC').
- L5 in each half: 60° at the bottom corner, right-angle mark at F, and the top angle splits into two arcs `30°`, `30°`;
  row `180° - 60° - 90° = 30°`.
- L6 the left half fades to 25 %; the right half F (0,0), C' (2,0), A' (0,2√3) is now Figure B (same coords, same place
  relation). Tag "30-60-90" and a pill `2x \to x`: "half!".
- L7 label `h` (amber) on A'F; row 1 `x^2 + h^2 = (2x)^2`.
- L8 row 2 `(2x)^2 = 4x^2`, row 3 `h^2 = 4x^2 - x^2`.
- L9 row 4 `h^2 = 3x^2`, row 5 `h = x\sqrt3`; label `h` morphs into `x\sqrt3`.
- L10 side by side, small: Figure P1 (T1 + ghost T2) "half a square" and Figure P2 (two halves) "half an equilateral
  triangle", with the ratio rows `1 : 1 : \sqrt2` and `1 : \sqrt3 : 2` under each. Strong motion beat, soft chime at end of line. Hold 1.5 s.

## Figure E1: two in one (ex1, ex1-solve; short `use`) — bank c1-114
D = (0,0), A = (0,6), B = (−6,0), C = (6√3, 0) ≈ (10.392, 0). ~55 px/unit (≈ 900 × 330 px).
Labels: 45° at B, 30° at C, A B C D letters. Height AD violet "6", right-angle mark at D.
Never show BD = 6 or DC before ex1-solve L2 / L4.
- ex1 L1 triangle, 45° at B, 30° at C. L2 height AD draws with "6", then D, then "BC = ?" brace under BC.
- ex1-solve L1 triangle ABD tints violet-pale, right-angle mark at D pulses. L2 45° arc appears at A (in ABD, no subtraction row: it isn't spoken); BD gets violet "6", AB green (hypotenuse, no number). Tag "45-45-90".
- L3 triangle ACD tints amber-pale, 60° arc at A (in ACD, no row). Tag "30-60-90".
- L4 AD = short leg (violet, "x = 6"), DC amber `6\sqrt3`, AC green.
- L5 row `BC = 6 + 6\sqrt3` (answer reveal, strong beat, chime at END of line).

## Figure E2: the hidden height (ex2, try2, ex2-solve1/2) — bank c1-154
A = (0,0), B = (2√6 − 2√2, 0) ≈ (2.071, 0), H = (2√6, 0) ≈ (4.899, 0), C = (2√6, 2√2) ≈ (4.899, 2.828).
~130 px/unit (≈ 640 × 370 px). Check: angle A = 30°, angle ABC = 135°, BC = 4 (verify.py).
Labels: 30° at A, 135° at B (obtuse arc inside the triangle), BC green "4". No H, no extension, no height before solve1 L1.
- ex2 L1 triangle, 30° at A. L2 135° at B, "4" on BC, "Area = ?". L3–L4 choice chips A–E:
  `2\sqrt3-2`, `4\sqrt3-4`, `8\sqrt3-8`, `4\sqrt3+4`, `8\sqrt3+8` (each appears on its spoken word).
- try2: pause card, `<Countdown seconds={5}>`.
- ex2-solve1 L1 AB extends dashed past B to H; CH draws dashed (then solid), right-angle mark at H, label H.
- L2 arc for angle CBH (between BH and BC, outside the triangle), row `135° + \angle CBH = 180°`.
- L3 `\angle CBH = 45°`; triangle CBH tints violet-pale, tag "45-45-90", BC green "4".
- L4 rows, one each, in order across the line: `x\sqrt2 = 4`, `x = \dfrac{4}{\sqrt2}`, `= \dfrac{4}{\sqrt2}\cdot\dfrac{\sqrt2}{\sqrt2}`, `= 2\sqrt2`
  (x = this 45-45-90's leg, violet).
- L5 CH and BH labelled violet `2\sqrt2`.
- ex2-solve2 L1 big triangle ACH tints amber-pale (outline its own, over the violet CBH), 30° at A, right angle at H.
- L2 CH glows violet "short leg"; AH amber "?" with `= \sqrt3 \times CH`. L3 row `2\sqrt2 \times \sqrt3 = 2\sqrt6`, AH label `2\sqrt6`.
- L4 row `[ABC] = [ACH] - [BCH]` with a mini picture: big triangle minus small triangle = the original.
- L5 row `[ACH] = \tfrac12 \cdot 2\sqrt6 \cdot 2\sqrt2` (use `\dfrac12`). L6 `= 2\sqrt{12}`, `= 2 \cdot 2\sqrt3 = 4\sqrt3`.
- L7 row `[BCH] = \tfrac12 \cdot 2\sqrt2 \cdot 2\sqrt2 = 4`.
- L8 row `[ABC] = 4\sqrt3 - 4`, chip B green (answer reveal, chime at END).
- L9 chip `8\sqrt3-8` grey, tag "forgot ½". L10 chip `4\sqrt3+4` grey, tag "added". L11 chip `8\sqrt3+8` grey, "both".
- L12 chip `2\sqrt3-2` grey, mini red card: CH = 4 ÷ 2 = 2 ✗ "that's the 30-60-90 rule".

## Figure E3: crossed rectangles (ex3, try3, ex3-solve1/2) — bank c1-869
Maths coords, y up, ~60 px/unit (12 × 11.4 units ≈ 720 × 690 px), centre of the figure at the stage-left centre.
- R1 = [−6, 6] × [−1, 1] (horizontal).
- R2 = R1 rotated 60° anticlockwise about (0,0): corners (−3.866, −4.696) (2.134, 5.696)… exactly
  `±6·(1/2, √3/2) ± 1·(−√3/2, 1/2)`: (2.134, 5.696), (3.866, 4.696), (−2.134, −5.696), (−3.866, −4.696).
- Overlap rhombus: P = (−1/√3, 1) ≈ (−0.577, 1), Q = (√3, 1) ≈ (1.732, 1), (1/√3, −1) ≈ (0.577, −1),
  (−√3, −1) ≈ (−1.732, −1). Each side 4/√3 (verify.py). Angle 60° at Q (and at (−√3, −1)), 120° at the other two.
- Zoom triangle: P, Q (on R1's top edge) and F = (2/√3, 0) ≈ (1.155, 0) on R2's far long edge (the edge through Q).
  PF ⟂ R2's edges, PF = 2 (amber, long leg), FQ = 2/√3 (violet, short leg x), PQ (green, hypotenuse 2x).
  Right angle at F, 60° at Q, 30° at P.
- ex3 L1 R1 then R2 draw (each its own outline + tint), "2" and "12" on R1's sides (and R2's). L2 60° arc at Q between
  the two long sides; the outer boundary of the union traces in ink with a "Perimeter = ?" tag. L3–L4 choice chips:
  `56-\tfrac{32\sqrt3}{3}`, `56-8\sqrt3`, `56-\tfrac{16\sqrt3}{3}`, `56-4\sqrt3`, `56-\tfrac{8\sqrt3}{3}` (use `\dfrac`, ≥ 48 px).
- try3: pause card.
- ex3-solve1 L1 both full rectangle outlines glow, then the four rhombus sides flash red ("inside"). L2 rows
  `2 + 12 + 2 + 12 = 28`, `2 \times 28 = 56`. L3 overlap rhombus tints, its four sides pulse one by one.
- L4 zoom (scale ~3, `transformOrigin` on (0.58, 0.5)) onto side PQ; PF draws amber with "2".
- L5 triangle PFQ tints, right-angle mark at F, 60° at Q, 30° at P; PF tag "long leg".
- ex3-solve2 L1 rows `x\sqrt3 = 2`, `x = \dfrac{2}{\sqrt3}`; FQ label x. L2 row `2x = \dfrac{4}{\sqrt3}`, PQ label.
  L3 row `\dfrac{4}{\sqrt3}\cdot\dfrac{\sqrt3}{\sqrt3} = \dfrac{4\sqrt3}{3}`.
- L4 zoom out; all four rhombus sides labelled `\tfrac{4\sqrt3}{3}`; row `56 - 4 \cdot \dfrac{4\sqrt3}{3} = 56 - \dfrac{16\sqrt3}{3}`,
  chip C green (answer reveal, the strong motion beat of the video, chime at END of line).
- L5 chip `56-4\sqrt3` grey, mini card "2 as hypotenuse → side √3". L6 chip `56-8\sqrt3` grey, "× √3 instead of ÷".
- L7 chip `56-\tfrac{32\sqrt3}{3}` grey, "8 sides". L8 chip `56-\tfrac{8\sqrt3}{3}` grey, "2 sides".
Do NOT show `4\sqrt3/3`, `16\sqrt3/3` as lengths before their lines (the choice chips are fine).

## Traps
- L1 Figure H small: red `2 \times 5 = 10` ✗, green `5\sqrt2` ✓ on the diagonal.
- L2 Figure B: green `x = \tfrac12 \cdot 2x` ✓ (short leg ↔ hypotenuse), red crossed "½ × long leg" ✗.
- L3 two cards: `\sqrt2` ↔ "45°" (Figure A icon), `\sqrt3` ↔ "30° / 60°" (Figure B icon).
- L4 Figure B with long leg amber "6": green `x = \dfrac{6}{\sqrt3}` ✓, red `6\sqrt3` ✗.

## Summary (screenshot frame)
Two formula cards side by side: Figure A small + `1 : 1 : \sqrt2` + "half a square"; Figure B small +
`1 : \sqrt3 : 2` + "half an equilateral triangle". L3 three mini reminders: "Ex 1: straight", "Ex 2: hidden height",
"Ex 3: backwards". L4 pill "45°, 30°, 60° + right angle → special triangle".
Last line = `<SignOff start={at(scene, 4, 0.6)} text="Keep exploring, and see you soon!" />` (start it late in the line).

## Thumbnail (`Thumb` on `ThumbFrame`)
Chip `AMC 10 Formula`; hook lines `The 2 Triangles` / `You Must Know` (check they fit the 560 px column); figure: Figure P1
(square cut on its diagonal, the two halves tinted, slightly apart) and Figure P2 (equilateral cut by its height, halves
tinted), big, with the ratio rows `1 : 1 : √2` and `1 : √3 : 2` (coloured). No example answer.

## Meta (videos/2026-11-11-special-right-triangles/meta.json)
```json
{"title": "AMC 10 Core Formula: Special Right Triangles — Proof + 3 Problems",
 "description": "AMC 10 core formula: special right triangles, with a visual proof and AMC-style practice problems (basic to hard).\nWhy are a 45-45-90 triangle's sides 1 : 1 : √2, and a 30-60-90 triangle's sides 1 : √3 : 2? We prove both by cutting a square and an equilateral triangle in half, then use them on a triangle with two special angles, a hidden height, and two crossed rectangles.\nPlus the four traps to avoid, like doubling a square's side to get its diagonal.\n\n<chapters from tts.py>\n\nVantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\nSound effects: Freesound (CC0).",
 "pinned_comment": "In triangle ABC, angle A is 30°, angle B is 135°, and BC = 4. What is the area of triangle ABC? Comment your answer before you watch the solution!",
 "created": "2026-11-11", "contest": "AMC 10", "formula": "amc10-special-right",
 "tags": ["AMC 10", "AMC 10 formulas", "special right triangles", "math competition", "Vantee", "math for kids"],
 "posts": [],
 "short": {"title": "Special right triangles: the 30-second proof #Shorts",
   "description": "Why is a square's diagonal x√2, and where does 1 : √3 : 2 come from? Half a square, half an equilateral triangle.\n\nFull lesson with the proof and 3 practice problems: {full_video_url}\n\n#math #amc10 #mathformula",
   "tags": ["AMC 10", "Math Formula", "MathTok", "Math Tips"], "posts": []}}
```
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-11-special-right-triangles <sec>`.

## Short (`short/narration.json`, `short/Short.tsx`)
Chip **"AMC 10 · Core Formula"** (no challenge number). No new maths: every number is from the long video.
- **hook** (L1): frame 0 = Figure H big (square, NO numbers: one side tagged "side", green diagonal tagged "2 × side?"), title
  "Is a square's diagonal twice its side?" (mirrors the speech), red NOPE stamp + `SFX.buzz` on "Nope!".
- **proof** (reuses long-video Figures P1 then P2, re-laid out big, upper half of the frame):
  L1 the square (side x) cuts on its diagonal, T2 slides away by translation, row `x^2 + x^2 = 2x^2`.
  L2 diagonal label morphs to `x\sqrt2`, ratio chip `1 : 1 : \sqrt2` pops (`SFX.click`).
  L3 swap (whoosh) to Figure P2: equilateral, sides `2x`, height draws, bottom splits into `x` and `x`.
  L4 right half highlighted, labels `2x`, `x`, then `x\sqrt3` on the height, ratio chip `1 : \sqrt3 : 2`.
  Something changes every 2–3 s; zoom ~1.3 onto the split bottom on L3.
- **use** (Example 1, Figure E1): L1 triangle with 45° at B, 30° at C, height "6", then BD "6" (violet) and DC `6\sqrt3`
  (amber) on their words. L2 answer chip `BC = 6 + 6\sqrt3` pops on "six plus six root three" with `SFX.riser` 31 frames
  before, chime at line end.
- **reveal**: `<CtaPill start={at(scene, 0)} />`, "Save this for the AMC 10!". Last frame = Figure H at the same place as
  frame 0 (clean loop).
