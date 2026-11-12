# Build brief: 2026-11-11-area-volume-scaling

**AMC 10 Core Formulas** series (skill `.claude/skills/math-formula/SKILL.md`; read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). No `question_id`: `meta.json` gets `"contest": "AMC 10"`,
`"formula": "amc10-scaling"`. Badge (top right, Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based per scene. 85 lines, budget ≈ 8:30.

## Colours (one per role, whole video, figure AND KaTeX)
- scale factor **k** = violet `C.violet` #7b61ff: `{\color{#7b61ff}k}`, `\times {\color{#7b61ff}k}^2`. Also the "×2", "×3" tags.
- **original / small shape** = amber `C.amber` #f59f0a (tint fill ~0.25 + amber outline).
- **scaled / big shape** = blue `C.blue` #3c83f6 (outline; tint ~0.12 when filled).
- **x** in Example 3 = primary green `C.primary` #0cc281 (the cut segment and every `x` in the rows).
- Traps / wrong values red `C.error` #ef4343; correct answers success green.
Never use amber/blue/violet for anything unrelated (no amber choice chips etc.).

## Figure P: the proof triangle (names, proof1, proof2, short) — THE key visual, build it exactly
Maths coords, y up, one unit = U px. Small triangle **T** = (0,0) (4,0) (1,3) (scalene, no right angle, on purpose).
- **×2 big triangle** (blue outline): (0,0) (8,0) (2,6). Pieces (each its own outline, amber tint, thin dark edge):
  - P1 = T + (0,0) = (0,0) (4,0) (1,3)
  - P2 = T + (4,0) = (4,0) (8,0) (5,3)
  - P3 = T + (1,3) = (1,3) (5,3) (2,6)
  - P4 (gap) = (4,0) (1,3) (5,3) = T turned 180° (point reflection of T through (2.5, 1.5)).
- **×3 big triangle**: (0,0) (12,0) (3,9). 6 upright copies T + (4i + j, 3j) for j = 0..2, i = 0..2−j, and 3 upside-down
  copies P4 + (4i + j, 3j) for j = 0..1, i = 0..1−j. Rows from the top: 1, 3, 5 pieces (top row j=2: 1 up; middle: 2 up +
  1 down; bottom: 3 up + 2 down). verify.py checks the tiling exactly (areas sum, all pieces inside).
- Scale: ×2 at U ≈ 75 (600 × 450 px), ×3 at U ≈ 55 (660 × 495). Keep the small T visible at the left at the SAME U as the
  big one beside it, as the "stamp" the copies come from.

**names** L1: T draws (amber), then its blue copy scaled ×2 grows out of the same corner (0,0) (scale tween from
(0,0), fine: every intermediate is a valid scaled copy). Each side of the big one gets a violet "×k" tag. L2 chip
`k = 2` (violet). No lengths as numbers.

**formula** (2 lines): L1 three rows built one per sentence, left half, ≥ 72 px: `\text{lengths} \times {\color{#7b61ff}k}`,
`\text{areas} \times {\color{#7b61ff}k}^2`, `\text{volumes} \times {\color{#7b61ff}k}^3`; the small T/×2 pair of
`names` stays on the right (the area row could glow on the triangles, the volume row shows a tiny cube icon). L2 red-bordered
pill "EVERY length × the same k → similar shapes"; a counter-example flicker is NOT needed here (that's trap four).

**check** (3 lines): L1 amber square side 3 (U ≈ 60) with a 3 × 3 grid, labels "3" and "area 9". L2 blue square side 6
with a 6 × 6 grid, drawn as FOUR 3 × 3 blocks (thicker lines between the blocks), labels "6" and "area 36". L3 rows
`36 = 4 \times 9` and `4 = {\color{#7b61ff}2}^2` ✓, the four blocks pulse in turn.

**proof1** (6 lines):
- L1 clear stage to T on the left. L2 the blue ×2 outline draws on the right; tag each big side as "two small sides"
  by ticking its midpoint (small tick marks at (4,0), (1,3), (5,3)).
- L3 P1, P2, P3 slide in ONE AT A TIME from T's spot (pure translations, ~35 frames each, each its own tint while
  moving), counter `×1 ×2 ×3`.
- L4 the gap P4 outlines in dashed dark; its three sides flash one at a time, each together with the corner copy it
  borders (P1, P2, P3) and then the same side of T
  (same tick style: one/two/three tick marks per side length class on T and on P4).
- L5 a fourth copy of T appears beside the figure, ROTATES 180° in place, then translates into the gap (rigid moves
  only, never overlapping another piece). Counter `×4`.
- L6 row `\text{area} \times 4 = \text{area} \times {\color{#7b61ff}2}^2` (≥ 72 px), soft chime at the end of the line.

**proof2** (5 lines):
- L1 the ×3 big outline (blue), then pieces fill row by row, top row first (1, then 3, then 5), each row a quick
  stagger of translations from the left stamp; row counters "1", "3", "5" at the right end of each row.
- L2 row `1 + 3 + 5 = 9 = {\color{#7b61ff}3}^2`.
- L3 cube scene: unit cube (amber), edge labelled "1". Oblique drawing: (x, y, z) → (x + 0.45 z, y + 0.35 z) in
  maths coords, U ≈ 140; faces in three shades of the colour; draw back-to-front.
- L4 the blue 2 × 2 × 2 outline (edges labelled 2, 2, 2: "long", "wide", "tall").
- L5 eight unit cubes drop in, bottom layer first (4) then top (4), back-to-front, counter `×1 … ×8`; row
  `2 \times 2 \times 2 = 8 = {\color{#7b61ff}2}^3`.

**proof3** (6 lines): L1 amber rectangle 3 × 2 units (U ≈ 70) labelled "length", "width"; row `\text{area} = \text{length} \times \text{width}`.
L2 it scales to the blue rectangle (k = 2 drawn, but labels stay symbolic): `{\color{#7b61ff}k} \cdot \text{length}`,
`{\color{#7b61ff}k} \cdot \text{width}`. L3 row `(k\cdot\text{length})(k\cdot\text{width}) = k^2 \cdot (\text{length}\times\text{width})`
(k violet; one row, check it ends before x ≈ 1880, else two rows). L4 a blob (e.g. a rounded leaf, amber) filled with a
grid of tiny squares; ONE tiny square highlights and grows to a 2 × 2 block of tiny squares beside it (pill
"each tiny square: × k²"). L5 box row `(k\,l)(k\,w)(k\,h) = k^3\, lwh` with the three k's glowing in turn. L6 the
three k's of L5 pulse; no new visual, hold 1.5 s.

**similar** (6 lines): L1 two triangles with matching angle arcs (one small amber, one big blue, same angles —
reuse T and the ×2 outline side by side, unrotated). L2 row `\dfrac{\text{area}}{\text{area}} = \left(\dfrac{\text{side}}{\text{side}}\right)^2`.
L3 Figure E below (no numbers): triangle draws, then segment DE parallel to BC, with parallel marks (arrowheads) on DE
and BC. L4 arc at A, labelled "shared". L5 arcs at D and B in one colour, at E and C in another (equal marks),
pill "parallel lines → equal angles". L6 small triangle ADE tints amber, big ABC outline blue, pill "scaled copy".

## Figure E: the parallel line (similar, ex1, ex1-solve, traps T3, short `use`)
Maths coords, y up: A = (3,9), B = (0,0), C = (12,0), D = (2,6) (one third of the way from A to B), E = (6,6) (one third
from A to C). DE is horizontal, parallel to BC. U ≈ 55 (660 × 495). Labels A B C D E outside the vertices.
- **ex1** L1 triangle and points. L2 DE ∥ BC marks; "3" on AD, "6" on DB, "4" inside ADE (amber tint). L3 trapezoid
  DBCE outlined dashed with "?".
- **ex1-solve** L1 pill "parallel → scaled copy", ADE amber, ABC blue. L2 AD and AB glow (AD amber, the whole AB blue,
  bracket). L3 rows `AB = 3 + 6 = 9`, `{\color{#7b61ff}k} = \dfrac{9}{3} = 3`. L4 `{\color{#7b61ff}k}^2 = 9`,
  `[ABC] = 4 \times 9 = 36` (36 inside ABC, below DE). L5 `36 - 4 = 32`, trapezoid fills success green, "32" in it,
  chime at END of the line. Do NOT show 9, 36 or 32 before their lines.

## Figure C: the cone cup (ex2, try2, ex2-solve)
Maths coords, y up: apex (0,0), rim at y = 12 from x = −4 to x = 4 (ellipse rx 4, ry 1), water surface at y = 9 from
x = −3 to 3 (ellipse rx 3, ry 0.75), water = blue tint, empty part white. U ≈ 38. Dimension lines on the right:
"12" from y=0 to 12 (outer), "9" from 0 to 9 (inner). **Never label the radius** (not given; no 3 or 4 on screen).
Label "full: 64 mL" above the rim.
- ex2 L1 cup draws, "12". L2 "64 mL", water fills to 9, "9". L3 "?" in the empty band. L4 choice chips 16, 27, 28, 37, 48.
- ex2-solve L1 the water cone outlines amber, the full cup blue. L2 cross-section: the cone fades to its triangle
  (apex, (−4,12), (4,12)) with the water triangle ((−3,9), (3,9)), parallel marks on water line and rim (same look as
  Figure E: this is Figure E turned upside down — show a tiny Figure E icon with "like Example 1"). L3 row
  `{\color{#7b61ff}k} = \dfrac{9}{12} = \dfrac{3}{4}`. L4 `{\color{#7b61ff}k}^3 = \left(\dfrac34\right)^3 = \dfrac{27}{64}`.
  L5 `\dfrac{27}{64} \times 64 = 27` mL (label "27 mL" in the water). L6 `64 - 27 = 37` — answer reveal (chip 37 green,
  chime at END of the line). L7 chip 27 grey "the water". L8 chips 28 grey, side row (red) `\left(\dfrac34\right)^2 \times 64 = 36 \to 64 - 36 = 28` — use `\dfrac`, ≥ 48 px.
  L9 chips 16 and 48 grey, row `\dfrac34 \times 64 = 48 \to 64 - 48 = 16`. L10 row `\dfrac{27}{64} < \dfrac{32}{64} = \dfrac12` and a pill
  "¾ of the height, less than ½ of the cup" (no extra lines drawn in the cup). Do NOT show 27, 37, 36, 28, 48 before their lines.

## Figure T: the trapezoid (ex3, try3, ex3-solve1, ex3-solve2)
Maths coords, y up, U ≈ 30. Big triangle apex P = (6,17), base (0,0)–(17,0). At height y the triangle's width is
17 − y; left edge x = 6y/17, right edge x = 17 − 11y/17.
- Trapezoid: bottom base (0,0)–(17,0) "17"; top base y = 10 from (60/17, 10) ≈ (3.53, 10) to (179/17, 10) ≈ (10.53, 10) "7".
- The cut (green, x): y = 4 from (24/17, 4) ≈ (1.41, 4) to (245/17, 4) ≈ (14.41, 4). Label "x" only (never 13 before ex3-solve2 L6).
- Halfway line (only in ex3-solve2 L8, dashed grey): y = 5 from (30/17, 5) ≈ (1.76, 5) to (234/17, 5) ≈ (13.76, 5), label "12".
- **ex3** L1 trapezoid (no apex, no extension), "7" and "17". L2 the green cut draws leg to leg, the two pieces get two
  equal-looking tints with "=" between them ("equal areas" pill). L3 "?" on the cut, then chips 10, 12, 13, 14, 169.
- **ex3-solve1** L1 the legs extend upward as dashed lines to P (draw both at once, ~1 s), P labelled. L2 three nested
  triangles from P: base 7 (amber), base x (green outline), base 17 (blue outline), shown one after another. L3 parallel
  marks on the three bases, pill "scaled copies". L4 row `7^2 : x^2 : 17^2` (x green). L5 row under it
  `49 : x^2 : 289` parts, each sitting under its triangle tag.
- **ex3-solve2** rows on the right panel, ONE per line, never skip: L1 top piece tints, `\text{top} = x^2 - 49`.
  L2 bottom piece tints, `\text{bottom} = 289 - x^2`. L3 `x^2 - 49 = 289 - x^2`. L4 `2x^2 = 289 + 49`. L5 `2x^2 = 338`,
  then `x^2 = 169`. L6 `x = 13` — strong motion beat (shotcraft reveal), "x" on the cut becomes 13, chip 13 green,
  chime at END of the line. L7 chip 169 grey "x²". L8 dashed halfway line "12" appears; the piece below it tints a
  bit stronger with pill "bigger"; chip 12 grey "halfway up". L9 chips 10 ("17 − 7") and 14 ("2 × 7") grey.
- The figure is to scale (the cut sits below the halfway line): that's fine, no number leaks.

## Traps (traps)
- L1 red card: square side 1 → side 2 split into 4 unit squares; `\times 2` struck in red, `\times 4` green.
- L2 unit cube → 2×2×2 (reuse proof2 drawing small); `\times 4` struck red, `\times 8 = 2^3` green.
- L3 Figure E small with "3", "6": red ratio `\dfrac{6}{3} = 2` ✗ (AD to DB).
- L4 red rows `4 \times 2^2 = 16`, `16 - 4 = 12` ✗; then AD and AB glow green, `\dfrac{9}{3} = 3` ✓.
- L5 amber 3 × 2 rectangle → blue 6 × 2 (width doubled only), tag "×2 area", red pill "not similar: rule doesn't apply".

## Tips
- L1 two triangles (T and the ×3 one, small): `\text{areas } 9 : 1 \Rightarrow \text{sides } \sqrt{9} = 3 : 1`.
- L2 two cubes: `\text{volumes } 8 : 1 \Rightarrow \text{sides } \sqrt[3]{8} = 2 : 1`.
- L3 unit cube and 2×2×2 cube with a paint brush icon (or a coloured surface glow) `\text{paint} \times 4 = 2^2`,
  water fill `\text{water} \times 8 = 2^3`. No other numbers (6 and 24 are NOT spoken: don't show them).

## Summary (screenshot frame: clean)
Formula card: three rows `\text{length} \times k`, `\text{area} \times k^2`, `\text{volume} \times k^3` (k violet, ≥ 72 px),
mini Figure P ×2 tiling (4 copies) and mini 2×2×2 cube, pill "every length × the same k (similar shapes)".
L2 the three k's of the box row pulse. L3 three mini reminders: "Parallel line: × k²", "Cone cup: × k³",
"Trapezoid: hidden triangle". Last line =
`<SignOff start={at(scene, 3, 0.6)} text="Scale up your skills, see you soon!" />` (0-based line 3 = the 4th line;
start late so the card is visible first).

## Intro (frame 0 visual)
From frame 0: amber unit cube (left) and the blue 2×2×2 cube (right, 8 cubes visible as edges), both drawn as open
tanks. L1 water fills the small one, then the big one (8 small "scoops" pour in, counter ×1…×8); on "Not two" a
red `\times 2` struck through; on "Eight!" a big green `\times 8`. No other numbers. L2 title card
"Area & Volume Scaling" (≥ 96 px) with the three-row formula small under it.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, lines `2× the edge,` / `8× the water?` (96 px; check they fit the 560 px column,
the "8×" in violet). Figure: the amber unit cube beside the blue 2×2×2 cube made of 8 visible cubes, big, water tint
in the big one. Never an example's answer (no 32, 37, 13).

## Wrong-choice map (all in verify.py)
Ex2: 27 = the water; 28 = 64 − 36 (k²); 16 = 64 − 48 (k); 48 = water with k. Ex3: 169 = x² (no root); 12 = average of the
bases = halfway line; 10 = 17 − 7; 14 = 2 × 7. (Bank c1-769's choice 11 was replaced by 169: no natural step gives 11.)

## Meta (videos/2026-11-11-area-volume-scaling/meta.json)
```json
{"title": "AMC 10 Core Formula: Area and Volume Scaling — Proof + 3 Problems",
 "description": "AMC 10 core formula: area and volume scaling, with a visual proof and AMC-style practice problems (basic to hard).\nMultiply every length by k, and areas grow by k² and volumes by k³. We prove it by tiling triangles and stacking cubes, then use it on a parallel line in a triangle, a cone-shaped cup, and a trapezoid with a hidden triangle.\nPlus the four traps to avoid and how to run the rule backwards.\n\n<chapters from tts.py>\n\nVantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\nSound effects: Freesound (CC0).",
 "pinned_comment": "A cone-shaped cup stands point down. It is 12 cm tall and holds 64 mL when full. The water is 9 cm deep. How many more mL will fill it to the top? Comment your answer before you watch the solution!",
 "created": "2026-11-11", "contest": "AMC 10", "formula": "amc10-scaling",
 "tags": ["AMC 10", "AMC 10 formulas", "Area and volume scaling", "math competition", "Vantee", "math for kids"],
 "posts": []}
```
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-11-area-volume-scaling <sec>` (step 7).

## Short (short/narration.json)
Chip **"AMC 10 · Core Formula"**, no challenge number. Meta:
```json
"short": {"title": "Double the sides, 4× the area? The 30-second proof #Shorts",
 "description": "Why does doubling every side make the area four times as big, and a cube hold eight times as much? Watch the copies fit.\n\nFull lesson with the proof and 3 practice problems: {full_video_url}\n\n#math #amc10 #mathformula",
 "tags": ["AMC 10", "Math Formula", "MathTok", "Math Tips"], "posts": []}
```
- **hook** (frame 0, no fade): title "Why 4× the area?" (96 px) at y≈385; under it Figure P: amber T on the left, blue ×2
  outline on the right, re-laid out big (U ≈ 95 for the ×2 triangle: 760 × 570 px, inside x 30…1050).
- **proof** reuses proof1 + proof2 of the long video: L1 P1–P3 slide in (SFX.click each), then P4 rotates in, counter ×4.
  L2 counter "×4" chip; cross-fade to the ×3 triangle, rows fill 1/3/5, counter ×9 (zoom ~1.3 on the last row and back,
  SFX.whoosh). L3 chips `2² = 4`, `3² = 9`, then the 2×2×2 cube fills with 8 cubes (counter ×8). L4 the three-row
  formula card (`× k`, `× k²`, `× k³`, k violet, ≥ 56 px).
- **use** reuses Figure E (ex1): L1 "4" in ADE, DE ∥ BC marks. L2 AB tagged "× 3", row `4 \times 3^2 = 4 \times 9`, answer
  chip `36` pops ON "thirty-six" (riser starting 31 frames before, chime at end of line). Only 4, 3, 9, 36 on screen.
- **reveal** `<CtaPill start={at(scene, 0)} />`; the Figure P layout of frame 0 returns (T + empty ×2 outline at the same
  place) so the loop is a clean cut.
