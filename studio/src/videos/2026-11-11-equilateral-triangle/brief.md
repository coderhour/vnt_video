# Build brief: 2026-11-11-equilateral-triangle

**AMC 10 Core Formulas** series (skill `.claude/skills/math-formula/SKILL.md`; read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). Model: the pilot `studio/src/videos/2026-11-11-pythagorean-theorem/`.
No `question_id`: `meta.json` gets `"contest": "AMC 10"`, `"formula": "amc10-equilateral"`. Badge (Explainer `badge` prop):
`AMC 10 Core Formula`. `narration.json` (85 lines) and `verify.py` are the contract: do not change maths or meaning
(reword only for TTS, and list each rewording in your report). Line numbers below are **1-based within each scene**.

## Colours (one per variable, whole video, figure AND KaTeX)
- side **s** = violet `C.violet` #7b61ff (also s/2, the "1" and "2" of the 30-60-90 card: they are lengths of s)
- height **h** = amber `C.amber` #f59f0a (also the "√3" of the card: it becomes h)
- **area** = primary green `C.primary` #0cc281 fill `C.primarySoft` (the area formula's `A` in green)
- angles (60°, 30°, 120°) = blue `C.blue` #3c83f6 arcs and labels; right-angle marks ink
- traps / wrong rows red `C.red` #ef4343; correct answers success green.
KaTeX: `{\color{#f59f0a}h} = \dfrac{\sqrt3}{2}{\color{#7b61ff}s}`, `{\color{#0cc281}A} = \dfrac{\sqrt3}{4}{\color{#7b61ff}s}^2`.
Use `\dfrac` everywhere (≥ 48 px digits). Spoken "root three" = `\sqrt3` on screen.
**TTS watch:** the voice says the letter "s" ("times s", "s over two", "s squared"). In the voice check make sure it is
heard as the letter, not a plural "s" sound; if not, reword to "times the side" and report it.

## Figure T: the main triangle (names, formula, check, proof1, proof2, traps, tips, summary, thumbnail)
Maths coords, y up: B = (0,0), C = (6,0), A = (3, 3√3) ≈ (3, 5.196); foot of the height M = (3,0).
~85 px/unit (510 × 442 px), on the right half of the stage. Labels are LETTERS (s, h, s/2), never numbers, except in
`check` (side 2) and `traps` (side 4), where the same drawing gets number labels.
- **names** L1 triangle draws; a tick mark on each side (equal), violet `s` on each side. L2 blue 60° arcs at A, B, C,
  row `60° + 60° + 60° = 180°`. L3 amber dashed height A→M draws downward, right-angle mark at M, label `h`.
- **formula** (left half, ≥ 96 px) L1 build `h = \dfrac{\sqrt3}{2}s` term by term; the height glows amber. L2 small note
  `\sqrt3` = "root three", then `A = \dfrac{\sqrt3}{4}s^2`; the triangle fills green. L3 pill "all 3 sides equal" (red outline).
- **check** L1 side labels become `2`; row `h = \dfrac{\sqrt3}{2}\cdot 2 = \sqrt3`, height label `\sqrt3`.
  L2 row `A = \dfrac{\sqrt3}{4}\cdot 4 = \sqrt3`. L3 the left half's bottom gets `1`; row `1^2 + (\sqrt3)^2 = 1 + 3 = 4 = 2^2` ✓ (green "It fits").
  Then labels go back to letters.

## Proof (proof1, proof2) — THE key visual, build it exactly
Figure T, labels s/h. Right panel = rows; a small reference card sits top right.
**proof1** (8 lines)
- L1 the height glows; the left half B-M-A tints violet-soft, the right half M-C-A tints pale grey (both halves keep their own outline).
- L2 60° arc at B pulses; right-angle mark at M pulses.
- L3 row `180° - 60° - 90° = 30°`; blue 30° arc at A between AB and AM.
- L4 chip `30°-60°-90°` on the left half.
- L5 reference card "from: special right triangles": a 30-60-90 triangle with short leg `1` (violet), long leg `\sqrt3`
  (amber), hypotenuse `2` (violet). Same orientation as the left half (right angle bottom right, 30° on top).
- L6 AB (the half's hypotenuse) glows with `s`; on the card `2` glows; arrow card→figure: `2 \to s`, then `1 \to \dfrac s2`.
- L7 BM gets `\dfrac s2`; MC gets `\dfrac s2` too (the right half has the same angles); the foot M gets a small "middle" tick.
- L8 AM gets `h = \sqrt3 \cdot \dfrac s2 = \dfrac{\sqrt3}{2}s` (row, amber h), soft chime at the end.
**proof2** (7 lines)
- L1 box (0,0)–(6,3√3) outline draws around the triangle; bottom label `s`, right edge label `h`.
- L2 the height line extends the split: left box (0,0)–(3,3√3), right box (3,0)–(6,3√3), each its own thin outline.
- L3 left box: its diagonal is AB. Inside piece B-M-A (violet tint) and outside piece B-(0,3√3)-A (grey). A ghost copy of
  the inside piece turns 180° about the midpoint of AB, (1.5, 1.5√3), and lands exactly on the outside piece (~35 frames),
  then the same for the right box: copy of M-C-A turns 180° about the midpoint of AC, (4.5, 1.5√3), onto (6,0)-(6,3√3)-A.
  One at a time. (A 180° turn is one rigid motion: no invalid in-between states.)
- L4 triangle green, the two outside pieces grey, caption "half the box"; row `A = \dfrac12 \cdot s \cdot h`.
- L5 row `A = \dfrac12 \cdot s \cdot \dfrac{\sqrt3}{2}s` (h swapped in, amber flash on the swapped term).
- L6 rows `\dfrac12 \cdot \dfrac{\sqrt3}{2} = \dfrac{\sqrt3}{4}` and `s \cdot s = s^2`.
- L7 `A = \dfrac{\sqrt3}{4}s^2` big, centred — strong motion beat, chime at END of line; small tag "half a box".

## Figure H: regular hexagon side 4 (intro, ex1, tips, thumbnail NOT)
Centre O = (0,0), vertices V_k = 4(cos 60k°, sin 60k°), k = 0..5 (flat top and bottom). ~70 px/unit (560 px wide).
- **intro** frame 0: hexagon drawn, label `4` on the bottom side, tick marks on all six sides, a big `?` and "Area?" inside.
  No other number. L2: title card "The Equilateral Triangle" (≥ 96 px) beside the hexagon.
- **ex1** L1 same hexagon, equal-angle marks at the six corners.
- **ex1-solve** L1 six spokes O→V_k draw one by one. L2 spokes get matching tick marks. L3 six blue arcs at O, row
  `360° \div 6 = 60°`. L4 highlight triangle O V_0 V_1: its two base angles, rows `180° - 60° = 120°`, `120° \div 2 = 60°`.
  L5 that triangle shows 60° 60° 60°, tag "equilateral, side 4". L6 row `\dfrac{\sqrt3}{4}\cdot 4^2 = \dfrac{\sqrt3}{4}\cdot 16 = 4\sqrt3`,
  `4\sqrt3` inside the triangle. L7 the other five fill green one by one, each `4\sqrt3`; row `6 \times 4\sqrt3 = 24\sqrt3`
  (answer reveal, chime at END). `24\sqrt3` must not appear before L7.

## Figure Q: square with four inward triangles (ex2, try2, ex2-solve)
Maths coords, y up, ~110 px/unit: square (0,0)–(4,4), label `4` on the bottom. Triangles (each its own thin outline, very
light tint, they overlap):
- bottom (0,0) (4,0) (2, 2√3)  → tip T_b = (2, 3.464) = the small square's TOP corner
- top (0,4) (4,4) (2, 4−2√3)   → tip T_t = (2, 0.536) = BOTTOM corner
- left (0,0) (0,4) (2√3, 2)    → tip (3.464, 2) = RIGHT corner
- right (4,0) (4,4) (4−2√3, 2) → tip (0.536, 2) = LEFT corner
Small square (diamond) T_b, (3.464,2), T_t, (0.536,2): green tint. Its axis-aligned box: (0.536,0.536)–(3.464,3.464).
- **ex2** L1 square + `4`. L2 the four triangles draw in turn (bottom, right, top, left), then the small square tints and gets `?`.
  L3–L4 choice chips A `14 - 8\sqrt3`, B `4\sqrt3 - 4`, C `32 - 16\sqrt3`, D `64 - 32\sqrt3`, E `16`.
- **ex2-solve** L1 bottom triangle highlighted, amber dashed height (2,0)→T_b, row `h = \dfrac{\sqrt3}{2}\cdot 4`.
  L2 row `= 2\sqrt3`; T_b pulses with tag "top corner!". L3 top triangle highlighted, amber dashed (2,4)→T_t, label `2\sqrt3`;
  a bracket on the left from y = 0 to T_t's height labelled `4 - 2\sqrt3`. L4 rows `2\sqrt3 - (4 - 2\sqrt3)` →
  `= 2\sqrt3 - 4 + 2\sqrt3` → `= 4\sqrt3 - 4`. L5 vertical diagonal T_t→T_b green, label `d = 4\sqrt3 - 4`.
  L6 horizontal diagonal draws; the dashed box around the diamond appears, split by the diagonals into four little
  boxes; in each, the diamond's half shades green, the other half grey. L7 row `\text{area} = \dfrac{d^2}{2}`.
  L8 row `(4\sqrt3 - 4)^2 = 48 - 32\sqrt3 + 16` (small sub-labels under the terms: `(4\sqrt3)^2`, `2\cdot4\sqrt3\cdot4`, `4^2`).
  L9 rows `= 64 - 32\sqrt3`, `\dfrac{64 - 32\sqrt3}{2} = 32 - 16\sqrt3` — answer reveal: chip C green, chime at END.
  L10 chip B grey tag "the diagonal", chip D grey tag "forgot ÷ 2". L11 chip A grey; red mini row
  `\dfrac{\sqrt3}{4}\cdot4 = \sqrt3 \Rightarrow d = 4 - 2\sqrt3 \Rightarrow 14 - 8\sqrt3`. L12 chip E grey; red row
  `48 - 16 = 32`, `32 \div 2 = 16`, tag "(a − b)² ≠ a² − b²".
  Do not show `2\sqrt3` (L2), `4\sqrt3 - 4` (L4) or `32 - 16\sqrt3` (L9) before their lines.

## Figure X: hexagon on a circle, sides 3,5,3,5,3,5 (ex3, try3, ex3-solve1, ex3-solve2)
Maths coords, y up, ~50 px/unit. Hexagon H0..H5 = (1.5, 2.598) (3, 0) (8, 0) (9.5, 2.598) (7, 6.928) (4, 6.928).
Sides H0H1 = 3, H1H2 = 5, H2H3 = 3, H3H4 = 5, H4H5 = 3, H5H0 = 5 (checked in verify.py). Circle centre O = (5.5, 3.175),
radius 7/√3 ≈ 4.041 (all six corners on it, checked). Later, big triangle P1 = (0,0), P2 = (11,0), P3 = (5.5, 9.526):
the lines of the three 5-sides. In ex3 / ex3-solve1 do NOT draw the big triangle or any 60° marks.
Tints: 3-pieces blue-soft, 5-pieces grey-soft (not amber: amber is h).
- **ex3** L1 circle + hexagon. L2 side labels 3, 5, 3, 5, 3, 5 appear in order, `?` inside. L3–L4 chips A `\dfrac{23\sqrt3}{2}`,
  B `\dfrac{47\sqrt3}{2}`, C `24\sqrt3`, D `\dfrac{121\sqrt3}{4}`, E `47\sqrt3`.
- **ex3-solve1** L1 pill "hunt for 60°". L2 six radii O→H_k draw, tick marks on the radii. L3 the three 3-pieces tint blue,
  the three 5-pieces grey. L4 centre arcs (blue small, grey bigger); row `3 \times (\text{one of each}) = 360°` →
  `\text{one of each} = 120°`. L5 one 3-piece + its neighbouring 5-piece highlighted (sharing corner H1... use pieces
  O H0 H1 and O H1 H2): row `180° + 180° = 360°`, `360° - 120° = 240°`. L6 their four bottom angles get arcs: the two in
  the 3-piece share one tick style, the two in the 5-piece another; at H1 the two angles merge with label `120°`;
  then all six corners get `120°`.
- **ex3-solve2** L1 the three 5-sides extend (dashed then solid) until they meet at P1, P2, P3; circle fades to 30 %.
  L2 at P1: angles at H0 and H1 each `180° - 120° = 60°` (blue). L3 the three corner triangles (P1 H1 H0, P2 H3 H2,
  P3 H5 H4) tint grey with a "−" tag (not red: red = traps), each labelled `3`, tag "equilateral"; 60° arcs at P1, P2, P3. L4 bottom side `3 + 5 + 3 = 11`,
  label 11; row `\text{hexagon} = \text{big} - 3 \times \text{small}`. L5 rows `\text{big} = \dfrac{\sqrt3}{4}\cdot 121`,
  `\text{small} = \dfrac{\sqrt3}{4}\cdot 9`. L6 rows `\dfrac{\sqrt3}{4}(121 - 27) = \dfrac{\sqrt3}{4}\cdot 94 = \dfrac{47\sqrt3}{2}`
  (`27 = 3 \times 9` as a sub-label) — answer reveal (strong beat), chip B green, chime at END.
  L7 chip D grey tag "no corners cut". L8 chip A grey tag "3 and 5 mixed up". L9 chip E grey tag "√3/2". L10 chip C grey tag
  "if regular, side 4 (Ex 1)", with a mini Figure H beside it.
  Don't show 11, 94 or 47√3/2 before their lines.

## Traps
Figure T with labels 4 (and h unlabelled). L1 green row `\dfrac{\sqrt3}{4}\cdot 16 = 4\sqrt3` ✓. L2 red row
`\dfrac{\sqrt3}{2}\cdot 16 = 8\sqrt3` ✗ "double"; side card "`\sqrt3/2` → height · `\sqrt3/4` → area". L3 red row
`\dfrac12\cdot4\cdot4 = 8` ✗; a side AB (violet) and the height AM (amber) shown side by side as bars, the amber one shorter
(no number on it). L4 new triangle (0,0) (6,0) (3,4), sides `5`, `5`, `6`, dashed height `4`, green row `\dfrac12\cdot6\cdot4 = 12` ✓.
L5 red row `\dfrac{\sqrt3}{4}\cdot 25 \ne 12` ✗, pill "all 3 sides equal".

## Pro tips
L1 mini Figure H split into 6 triangles; row `\text{hexagon} = 6 \times \dfrac{\sqrt3}{4}s^2`.
L2 Figure T with centre O = (3, √3) (one third of the height, h = 3√3 in drawing units): segments O→A, O→B, O→C; three
triangles tinted in turn; dashed perpendiculars from O to the three sides labelled r₁, r₂, r₃; row
`\dfrac12 s\,r_1 + \dfrac12 s\,r_2 + \dfrac12 s\,r_3 = \dfrac12 s\,h` → `r_1 + r_2 + r_3 = h`.
L3 the three r's become equal `r`; row `r = \dfrac h3`; inscribed circle (centre O, radius √3 drawing units) draws.
L4 segment O→A (along the height) labelled `\dfrac{2h}{3}`; the circle through A, B, C (centre O, radius 2√3) draws.
No numbers.

## Summary
Formula card (screenshot frame, clean): small Figure T with height, `h = \dfrac{\sqrt3}{2}s`, `A = \dfrac{\sqrt3}{4}s^2`
(big), pill "equilateral only", hook "30-60-90 halves · half a box" (L2). L3 three mini reminders: "Hexagon: 6 triangles",
"Square: where the tips land", "Circle hexagon: build the big triangle". Last line:
`<SignOff start={at(scene, 3, 0.6)} text="Now go try the challenge again without me!" />` (index 3 = the 4th line,
0-based like the pilot's `at(scene, 5, 0.6)`; start late so the card shows first).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, lines `Why` / `\tfrac{\sqrt3}{4}s^2?` (s violet; render with KaTeX at ≥ 96 px, check
it fits the 560 px column), figure: Figure T split by the height, left half violet-soft, right half grey, 60°/30°/90° marks,
labels `s`, `\tfrac s2`, `h`. No numbers, no example answer.

## Meta (videos/2026-11-11-equilateral-triangle/meta.json)
```json
{"title": "AMC 10 Core Formula: The Equilateral Triangle — Proof + 3 Problems",
 "description": "AMC 10 core formula: the equilateral triangle, with a visual proof and AMC-style practice problems (basic to hard).\nWhy is the height √3/2 · s and the area √3/4 · s²? We cut the triangle into two 30-60-90 halves and fit it in a box, then use it on a regular hexagon, four triangles in a square, and a hexagon on a circle.\nPlus the three traps to avoid and how to find the inner and outer circles.\n\n<chapters from tts.py>\n\nVantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\nSound effects: Freesound (CC0).",
 "pinned_comment": "A square has side 4. On each side, an equilateral triangle is drawn inside the square. Their four tips make a small square. What is the area of the small square? Comment your answer before you watch the solution!",
 "created": "2026-11-11", "contest": "AMC 10", "formula": "amc10-equilateral",
 "tags": ["AMC 10", "AMC 10 formulas", "Equilateral triangle", "math competition", "Vantee", "math for kids"],
 "posts": [],
 "short": {"title": "Why √3/4·s²? Equilateral triangle area proof #Shorts",
           "description": "Why is an equilateral triangle's area √3/4 times s²? Two 30-60-90 halves and a box.\n\nFull lesson with the proof and 3 practice problems: {full_video_url}\n\n#math #amc10 #mathformula",
           "tags": ["AMC 10", "Math Formula", "MathTok", "Math Tips"], "posts": []}}
```
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-11-equilateral-triangle <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920, chip "AMC 10 · Core Formula", no challenge number)
- **hook** L1: `A = \dfrac{\sqrt3}{4}s^2` big (≥ 96 px) under the chip from frame 0, with Figure T (labels s) under it, plus "Why?".
- **proof** = the long video's proof animation re-laid out big (Figure T at ~140 px/unit, full width), something changing every
  2–3 s: L1 height drops (amber), left half tints, 30°/60°/90° marks, mini 30-60-90 card `1 : \sqrt3 : 2`.
  L2 `\dfrac s2` on BM, then `h = \dfrac{\sqrt3}{2}s` on AM. L3 the box (proof2 L1–L3: split + the two 180° turns of the
  ghost pieces, `SFX.click` on each). L4 rows `A = \dfrac12 s h` → `A = \dfrac{\sqrt3}{4}s^2` (push-in on the result).
- **use** = Example 1 (Figure H): L1 hexagon side 4, the six spokes draw, triangles flash. L2 one triangle
  `\dfrac{\sqrt3}{4}\cdot16 = 4\sqrt3`, then answer chip `24\sqrt3` pops ON "twenty-four", riser + chime.
- **reveal** L1 "Save this for the AMC 10!" with `<CtaPill start={at(scene, 0)} />`. Last frame = frame 0's formula + Figure T, same place.
Every number is from the long video (verify.py). Short meta is in the meta block above.
