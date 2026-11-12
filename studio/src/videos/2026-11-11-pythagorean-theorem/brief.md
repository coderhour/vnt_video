# Build brief: 2026-11-11-pythagorean-theorem

First video of the **AMC 8 Core Formulas** series (skill `.claude/skills/math-formula/SKILL.md`, read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). No `question_id`: `meta.json` gets `"contest": "AMC 8"`,
`"formula": "amc8-pythagorean"`. Badge (top right, Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).

## Colours (one per variable, whole video)
a = violet `C.violet` (#7b61ff), b = amber `C.amber` (#f59f0a), c = primary green `C.primary` (#0cc281).
Use the same colours in KaTeX: `{\color{#7b61ff}a}^2 + {\color{#f59f0a}b}^2 = {\color{#0cc281}c}^2`.
Traps in red `C.error`/#ef4343, correct answers success green.

## Figure 1: triangle with three squares (intro, plan, names, formula, check, summary, thumbnail)
Maths coords, y up. Right angle R = (0,0), leg a vertical R→A = (0,3), leg b horizontal R→B = (4,0). Hypotenuse AB.
- square on a (outward, left): (0,0) (0,3) (−3,3) (−3,0) — violet tint
- square on b (outward, down): (0,0) (4,0) (4,−4) (0,−4) — amber tint
- square on c (outward, up-right): (0,3) (4,0) (7,4) (3,7) — green tint
Bounding box x −3..7, y −4..7 (10 × 11 units): ~62 px/unit fits on the right half of the stage above y≈860.
Right-angle mark at R (small square). Labels a, b, c at the middle of each triangle side (inside the triangle side,
not on the squares).
- **intro L1**: triangle draws, then the three squares grow out of their sides; on "EXACTLY" the two small squares
  pulse and a `=`-style glow joins them to the big one. No numbers on screen in the intro (the lengths 3, 4, 5 are
  only spoken in `check`). L2: title card "The Pythagorean Theorem" (≥ 96 px).
- **plan**: three small chips appear in order on "learn it", "prove it", "use it on three problems": `What it says` ·
  `Why it's true` · `3 examples`.
- **names** L1 right-angle mark pulses, label "90°". L2 the two legs glow (violet, amber) with labels a, b and the word
  "legs". L3 hypotenuse glows green, label c and "hypotenuse". L4 pill "longest side".
- **formula** L1 build `a² + b² = c²` term by term at ≥ 96 px (left half). L2 squares glow in turn: a-square, b-square
  (with "+"), then c-square (with "=").
- **check** L1 labels change to 3, 4, 5 (a = 3, b = 4, c = 5). L2 unit grid appears inside the a-square (3×3 = 9 cells,
  counter "9") then the b-square (4×4, "16"). L3 grid in the TILTED c-square (5×5 cells along its sides, "25"), rows
  `9 + 16 = 25` and `5^2 = 25` ✓. L4 red pill "RIGHT triangles only". L5 pill "c = hypotenuse".

## Figure 2: the proof (proof1, proof2) — THE key visual, build it exactly
Big square side a+b, with a = 3, b = 5 units (deliberately not the 3-4-5 triangle, so it looks general; ~80 px/unit,
640 px square, on the left/centre of the stage). Maths coords, y up, big square (0,0)–(8,8).
Keep `a` and `b` labels (violet/amber) on the outer edges, never numbers.

**Arrangement 1** (proof1). Four triangles, each with legs 3 and 5, one per corner:
- T_BL: (0,0) (3,0) (0,5)    — bottom edge 3 (a), left edge 5 (b)
- T_BR: (8,0) (3,0) (8,3)    — bottom edge 5 (b), right edge 3 (a)
- T_TR: (8,8) (8,3) (5,8)    — right edge 5 (b), top edge 3 (a)
- T_TL: (0,8) (5,8) (0,5)    — top edge 5 (b), left edge 3 (a)
Inner tilted square (3,0) (8,3) (5,8) (0,5), side √34 = c, green tint, label c on each side and `c²` in the middle.
- L2 big square outline draws, edge labels: bottom "a" then "b", etc. (each edge = one a + one b, as split by the corners).
- L3 the four triangles drop into the corners one at a time (same pale fill, thin outline, distinct from the green gap).
- L4 the four inner sides flash green with label c.
- L5 a right-angle mark appears at the gap corner (3,0). L6 at that corner show the triangle's two acute angles as
  coloured arcs (one from T_BL, one from T_BR) and the gap angle between them; label row `α + β = 90°`, then
  `90° + \text{gap} = 180°` ⇒ gap = 90°. (On the bottom edge: T_BL's angle at (3,0) and T_BR's angle at (3,0) are the
  triangle's two acute angles, so they sum to 90°.)
- L7 the gap fills green, `c²`. L8 row: `\text{big square} = 4\triangle + c^2` (keep it visible, top right).
(Line numbers here are 1-based; proof1 has 8 lines.)

**Arrangement 2** (proof2). PURE TRANSLATIONS (no rotation, no overlap with invalid states), one after another on L1:
- T_BL moves by (0, +3) → (0,3) (3,3) (0,8)
- T_TR moves by (−5, 0) → (3,8) (3,3) (0,8)
- T_BR stays → (8,0) (3,0) (8,3)
- T_TL moves by (+3, −5) → (3,3) (8,3) (3,0)
Result: rectangle (0,3)–(3,8) [3 wide × 5 tall] = T_BL + T_TR, rectangle (3,0)–(8,3) [5 × 3] = T_BR + T_TL.
- L2 outline the two rectangles, label "a × b" on each.
- L3 the gaps: square (0,0)–(3,3) violet tint `a²`, square (3,3)–(8,8) amber tint `b²`.
- L4 row 2 under row 1: `\text{big square} = 4\triangle + a^2 + b^2`.
- L5 the two rows' "big square" and "4△" parts get the same highlight then fade/strike out (cancel).
- L6 what's left morphs into `a^2 + b^2 = c^2`, big, centred — strong motion beat (shotcraft reveal), soft chime at end of line.
- L7 small side-by-side of both arrangements with "same area, counted two ways".

## Figure 3: ladder (ex1, ex1-solve, traps)
Wall = vertical line x=0 from y=0 to 17; ground y=0 from x=−2 to 10. Ladder from foot (8,0) to top (0,15). Scale
~40 px/unit. Labels: ladder "17" (green, it's c), ground gap "8", wall height "h" (NOT 15 until the reveal).
Right-angle mark at (0,0).
- ex1 L3 choice chips: 9, 12, 15, 17, 25 (A–E).
- ex1-solve L1 the right angle pulses. L2 ladder glows green, "c = 17". L3 "8" and "h" glow (violet/amber).
  Rows, one per line: `8^2 + h^2 = 17^2` → `64 + h^2 = 289` → `h^2 = 225` → `h = 15`. L7 answer reveal: "h" label
  becomes 15, chip 15 green, chime at END of the line. L8 chips 17 and 12 grey out.
- **traps** reuse the ladder: L2 red card `17 - 8 = 9` ✗ (chip 9 red). L3 `17 + 8 = 25` ✗ and the words "square
  first!". L4 red row `8^2 + 17^2` with the ladder drawn as if it were a leg (cross it out). L5 ladder glows green, pill
  "c = longest side". L6 `h^2 = 225` with a red ✗ next to "h = 225", then `h = 15` ✓. L7 a non-right triangle with "?" at
  the corner and pill "find the 90° first".

## Figure 4: two circles (ex2, try2, ex2-solve). Bank figure exists for c1-431 but redraw with these coords:
Tangent line y = 0 (x from −6 to 22). Small circle centre O1 = (0,4), r = 4, touches at P = (0,0).
Big circle centre O2 = (12,9), r = 9, touches at Q = (12,0). |O1O2| = 13; they touch at O1 + 4·(12,5)/13 = (48/13, 72/13) ≈ (3.69, 5.54). Scale ~30 px/unit (28 × 18 units ≈ 840 × 540).
Do NOT label PQ with 12, and don't put a ruler on it before the reveal (ex2-solve L10).
- ex2 L1 circles draw, labels "4" (radius of small, drawn) "9" (big). L2 line, P, Q, and a "?" over PQ. L3 chips 5, 12, 13, 14, 36.
- ex2-solve L2 mini inset: one circle, a tangent line, radius with a right-angle mark. L3 radii O1P and O2Q with
  right-angle marks at P and Q. L4 segment O1O2 (green, c) "4 + 9 = 13". L5 dashed line from O1 to H = (12,4) on O2Q.
  L6 triangle O1 H O2 fills pale green, right-angle mark at H, hypotenuse "13". L7 O1H glows with label "= PQ"
  (and PQ glows the same colour); HO2 label "9 − 4 = 5". Rows: `5^2 + PQ^2 = 13^2` → `25 + PQ^2 = 169` → `PQ^2 = 144` →
  `PQ = 12` (L10 = answer reveal, chip 12 green, chime at END of line). L11 chips 13 and 5 grey with "centres" / "radii
  difference" tags. L12 chips 36 ("4 × 9") and 14 grey.

## Figure 5: the fold (ex3, try3, ex3-solve1, ex3-solve2). Maths coords, y up:
A = (0,0), B = (8,0), C = (8,10), D = (0,10). AB = 8 (bottom), AD = 10 (left). E = (5,10) on CD (top side).
D' = (8,6) on BC (right side). Fold line AE. The flap is triangle A E D', the paper's left part (triangle A D E)
folded over. Scale ~55 px/unit (8 × 10 → 440 × 550).
- ex3 L1 rectangle, labels A B C D, "8" on AB, "10" on AD. L2 dashed fold line A→E. L3 animate the fold: triangle ADE
  flips over line AE onto triangle AD'E (a reflection, animate it as a 3D-ish flip or a reflection tween; it's a single
  rigid motion, fine to tween), D' labelled; leave a faint ghost of the old triangle ADE. "?" on DE. L4 chips 3, 4, 5, 6, 8.
  Do NOT show 5 or 6 or 4 as lengths before they are said.
- ex3-solve1 L1 pill "folding keeps lengths". L2 AD' glows with "10", ghost AD "10"; ED' and ED both tagged with the same
  tick marks. L3 triangle A B D' tinted, right-angle mark at B. L4 AD' = 10 (green, c), AB = 8. L5 rows `8^2 + BD'^2 = 10^2`,
  `64 + 36 = 100`, `BD' = 6`, label 6 on BD'. L6 `D'C = 10 - 6 = 4`, label 4.
- ex3-solve2 L1 label x on DE (ghost) and ED'. L2 label `8 - x` on EC. L3 triangle E C D' tinted, right-angle mark at C,
  ED' green (c). Rows on the right panel, one per line, never skip: L4 `(8 - x)^2 + 4^2 = x^2`. L5 `64 - 16x + x^2 + 16 = x^2`.
  L6 the two x² terms strike through, `80 - 16x = 0`. L7 `16x = 80` → `x = 5` — answer reveal (strong beat), chip 5
  green, chime at END of line. L8 chips 6 ("BD'"), 4 ("D'C"), 8 ("whole side"), 3 grey. L9 two small badges
  "Pythagoras #1", "Pythagoras #2 = equation" on the two triangles.

## Tips, summary
- **tips** L2 four triple cards (3-4-5, 5-12-13, 8-15-17, 7-24-25), each a tiny right triangle with its numbers.
  L3 the 8-15-17 card gets a mini ladder icon, the 5-12-13 a mini two-circles icon (or just highlight + tag "Ex 1"/"Ex 2").
  L4 `6, 8, 10 = 2 × (3, 4, 5)`. L5 red: `4^2 + 5^2 = 41 \ne 36 = 6^2` ✗. L6 arrow both ways: `a^2 + b^2 = c^2 \Rightarrow 90°`.
- **summary**: the formula card (figure 1 small + `a² + b² = c²` big + "c = hypotenuse, longest side" + "right
  triangles only"), L5 three mini reminders "Ladder: straight", "Circles: hidden triangle", "Fold: equation". Last line =
  `<SignOff start={at(scene, 5, 0.6)} text="See you at the next formula!" />` (start it late in the line so the summary card is
  visible for a few seconds first).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, lines: `Why`, `a²+b²=c²?` (coloured a/b/c, 96 px — it must fit the 560 px column,
check it; use 2 lines if needed: "Why is", "a²+b²=c²?"), figure 1 big with the three tinted squares (no numbers).

## Meta (videos/2026-11-11-pythagorean-theorem/meta.json)
```json
{"title": "AMC 8 Core Formula: The Pythagorean Theorem — Proof + 3 Problems",
 "description": "AMC 8 core formula: the Pythagorean theorem, with a visual proof and AMC-style practice problems (basic to hard).\nWhy does a² + b² = c²? We prove it by moving four triangles around a square, then use it on a ladder, two touching circles, and a folded rectangle.\nPlus the four traps to avoid and the triples worth memorizing.\n\n<chapters from tts.py>\n\nVantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\nSound effects: Freesound (CC0).",
 "pinned_comment": "Two circles with radius 4 and 9 touch each other. A straight line touches the small circle at P and the big circle at Q. How long is PQ? Comment your answer before you watch the solution!",
 "created": "2026-11-11", "contest": "AMC 8", "formula": "amc8-pythagorean",
 "tags": ["AMC 8", "AMC 8 formulas", "Pythagorean theorem", "math competition", "Vantee", "math for kids"],
 "posts": []}
```
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-11-pythagorean-theorem <sec>` (step 7).
