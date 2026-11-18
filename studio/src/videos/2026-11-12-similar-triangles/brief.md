# Build brief: 2026-11-12-similar-triangles

**AMC 8 Core Formulas** series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-pythagorean-theorem`, `2026-11-11-mean-sum`. The AMC 10 sibling
`2026-11-11-area-volume-scaling` uses the same 4-copies tiling idea: you may borrow its tiling/piece-slide code
(`figs.tsx`, `parts.tsx`), but with THIS brief's triangle and coordinates. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-similar"` (already written; add the chapter list from `tts.py` into the description,
between the "Plus four traps…" line and the MAA footer, with a blank line on each side).
Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (84 lines, budget ≈ 8:20) and `verify.py` are the contract: do not change maths or meaning (reword only for
TTS, and list it). Line numbers below are 1-based within each scene.

## Colours (one per role, whole video, figure AND KaTeX)
- scale factor **k** = violet `C.violet` #7b61ff: `{\color{#7b61ff}k}`, `{\color{#7b61ff}k}^2`; also every "×2", "×3", "×k" tag.
- **small / original triangle** = amber `C.amber` #f59f0a (tint ~0.25 + amber outline).
- **big / scaled triangle** = blue `C.blue` #3c83f6 (outline; tint ~0.12 when filled).
- **unknown x** in Example 2 and the unknown side pieces in Example 3 = primary green `C.primary` #0cc281.
- **Equal angles**: ink-coloured arcs with 1, 2, 3 strokes (standard geometry notation: single arc = angle 1, double = angle 2,
  triple = angle 3). Never colour-code angles with amber/blue/violet/green.
- Traps / wrong values red `C.error` #ef4343; correct answers success green.
- Every row in KaTeX: small things amber, big things blue, k violet, x green. E.g.
  `\dfrac{{\color{#3c83f6}\text{big side}}}{{\color{#f59f0a}\text{small side}}} = {\color{#7b61ff}k}`.

## Intro (frame 0 visual) + Figure S: the shadows (intro, ex1, ex1-solve, traps L1–L5, short `use`)
Maths coords, y up, U ≈ 22 px. Ground line y = 0 from x = −2 to 31.
- Tree: trunk segment (0,0)–(0,27) drawn as a thin brown trunk with a simple green-grey crown around its top (the triangle's
  vertex is the TOP of the tree, (0,27)); shadow on the ground (0,0)–(18,0) (dark grey band); sun ray (0,27)–(18,0), dashed amber-yellow.
- Girl: simple stick figure / silhouette from (24,0) to (24,6); shadow (24,0)–(28,0); sun ray (24,6)–(28,0), dashed, same colour.
  Rays are parallel (slope −3/2, verify.py). Small sun icon top-right, rays visibly parallel.
- Labels: girl "6 ft" (vertical, left of her), her shadow "4 ft", tree shadow "18 ft", tree height "?" (NEVER 27 until ex1-solve L5).
- **intro** L1 (frame 0: ground, tree, girl already drawn, no fade): the two shadows grow out along the ground as each is said,
  labels pop as spoken ("6 ft", "4 ft", "18 ft"), then "?" pulses on the tree. L2: title card "Similar Triangles" (≥ 96 px)
  top-left, sub-chip "and the scale factor k" (k violet).
- **ex1** L1 the girl's triangle (base, top, shadow tip) tints amber, labels 6 and 4. L2 the tree's triangle outlines blue, "18", "?".
- **ex1-solve** L1 right-angle marks at both bases (0,0) and (24,0). L2 the two ground angles at the shadow tips (18,0) and (28,0)
  get double arcs, pill "same sun angle"; then the girl's triangle (amber) slides beside the tree's (blue), pill "similar".
  L3 rows `{\color{#7b61ff}k} = \dfrac{18}{4} = \dfrac{9}{2} = 4.5` (shadows glow in turn). L4 rows `6 \times 4.5`,
  `6 \times 4 = 24`, `\tfrac12 \text{ of } 6 = 3` (use `\dfrac{1}{2}` ≥ 48 px). L5 `24 + 3 = 27` — answer reveal: "?" becomes
  "27 ft", tree triangle fills success green briefly, chime at END of the line.

## Figure N: names + check (names, formula, check)
**names / formula** reuse the proof triangle T (Figure P below) at U ≈ 55 (amber) on the left, and its ×2 copy
(0,0)(10,0)(4,6) at the same U (blue outline) on the right. Angle arcs: angle at (0,0) single arc, at the base-right vertex
double arc, at the top triple arc — on BOTH triangles.
- names L1 the two triangles draw; the arcs appear in pairs (single, double, triple), each pair together; pill "same 3 angles".
  L2 each blue side gets a violet "×k" tag, one at a time. L3 chip `{\color{#7b61ff}k} = 2` (violet). NO side lengths as numbers.
- formula L1 row (≥ 72 px) `\dfrac{\text{big side}}{\text{small side}} = {\color{#7b61ff}k}` and the three side pairs flash
  one pair at a time (amber side + its matching blue side). L2 three-row card, built one row per phrase:
  `\text{lengths} \times {\color{#7b61ff}k}` (small icon: a height line + "perimeter"), `\text{area} \times {\color{#7b61ff}k}^2`,
  `\text{volume} \times {\color{#7b61ff}k}^3` (tiny cube icon). L3 the ×2 triangle rotates 120° in place (rigid), arcs ride
  along; red ✗ over "match by position" and green ✓ "match by angles" (a side's partner is across from the same arc).
  L4 two angle arcs (single, double) on a triangle, the third fills in: row `180° - \angle 1 - \angle 2 = \angle 3`.
**check** (own figure): right triangle 3-4-5 (amber) at U ≈ 45 with right angle at bottom-left, legs 4 (bottom) and 3 (left),
hypotenuse 5; 6-8-10 (blue) at the same U to its right, same orientation. Labels on every side as said.
- L1 both draw, labels 3, 4, 5 and 6, 8, 10. L2 rows `\dfrac{6}{3} = \dfrac{8}{4} = \dfrac{10}{5} = 2`, then
  `{\color{#7b61ff}k} = 2`. L3 rows `\dfrac12 \times 3 \times 4 = 6` (amber) and `\dfrac12 \times 6 \times 8 = 24` (blue).
  L4 rows `24 = 4 \times 6`, `4 = {\color{#7b61ff}2}^2` ✓ (optional: the blue triangle shows 4 dashed amber copies inside it, no new numbers).

## Figure P: the proof (proof1, proof2, Thumb, short) — THE key visual, build it exactly
Small triangle **T** = (0,0) (5,0) (2,3) (scalene, no right angle; angles ≈ 56°, 45°, 79°). Maths coords, y up.
- **×2 big triangle** (blue outline): (0,0) (10,0) (4,6). Pieces (each its own outline + amber tint, thin dark edge):
  - P1 = T = (0,0) (5,0) (2,3); P2 = T + (5,0) = (5,0) (10,0) (7,3); P3 = T + (2,3) = (2,3) (7,3) (4,6)
  - gap G = (5,0) (7,3) (2,3) = T turned 180° about (3.5, 1.5).
- **×3 big triangle**: (0,0) (15,0) (6,9). Upright copies T + (5i + 2j, 3j), j = 0..2, i = 0..2−j (6 of them);
  upside-down copies G + (5i + 2j, 3j), j = 0..1, i = 0..1−j (3). Rows from the top: 1, 3, 5 pieces. verify.py checks the
  tiling exactly (no gap, no overlap).
- Row lines of the ×3: y = 3 from (2,3) to (12,3); y = 6 from (4,6) to (9,6).
- Scale: ×2 at U ≈ 60 (600 × 360 px), ×3 at U ≈ 50 (750 × 450). Keep the small T visible on the left at the SAME U as the big
  one beside it, as the "stamp" the copies come from. Figure on the left/centre; rows on the right panel.

**proof1** (6 lines):
- L1 clear to T (amber) on the left. L2 the blue ×2 outline draws on the right; small tick marks at the midpoints (5,0), (2,3),
  (7,3) show "two small sides" per big side.
- L3 P1, P2, P3 slide in ONE AT A TIME from T's spot (pure translations, ~35 frames each, each its own amber tint + outline while
  moving), counter `×1 ×2 ×3`.
- L4 the gap G outlines dashed; its three sides flash one at a time, each together with the corner copy it borders.
- L5 a fourth copy of T appears beside the figure, ROTATES 180° in place, then translates into the gap (rigid, never overlapping
  another piece). Counter `×4`; row `\text{area} \times 4 = \text{area} \times {\color{#7b61ff}2}^2`.
- L6 cross-fade to the ×3 outline (blue); pieces fill row by row from the top (1, then 3, then 5), quick staggered translations
  from the stamp (upside-down pieces rotate 180° beside the figure first, as in L5); row counters "1", "3", "5" at the right end
  of each row; row `1 + 3 + 5 = 9 = {\color{#7b61ff}3}^2`.

**proof2** (7 lines; the full ×3 tiling stays on screen):
- L1 the two row lines y = 3 and y = 6 thicken (dark, 5 px) with parallel arrow marks matching arrow marks on the base.
- L2 the region above y = 6 (one copy) glows amber, tag "1 copy"; then the region above y = 3, triangle (2,3)(12,3)(6,9),
  gets a blue dashed outline and the tag "4 copies = ×2".
- L3 three nested triangles from the apex, tags on their left sides `1`, `2`, `3` (small sides), pill
  "parallel cut → scaled copy". (No length numbers; the counts are numbers of small sides.)
- L4 a NEW triangle with T's angles and k = 2 (same shape as (0,0)(10,0)(4,6), amber-outlined with the three arcs) appears to
  the right of the figure, then translates (no rotation) until its apex sits on (6,9): it becomes (2,3)(12,3)(6,9). On "top
  angles match" the triple arc at the apex glows on both; its two sides lie along the big triangle's two sides.
- L5 its single and double arcs at (2,3) and (12,3) glow together with the big triangle's arcs at (0,0) and (15,0); its bottom
  side snaps exactly onto the y = 3 row line, pill "same angle → parallel". Tag "= our cut-off triangle".
- L6 inset: the same ×2 triangle tiled with 16 tinier copies (k = 4 grid of T at half size, faint) to suggest finer steps.
  No numbers.
- L7 tie-back card "Same angles → a scaled copy." Hold 1.5 s.

## Figure E2: the square in the triangle (ex2, try2, ex2-solve, pinned comment)
Maths coords, y up, U ≈ 50: B = (0,0), C = (15,0), A = (6,10). Height foot H = (6,0), dashed A→H, label "10" on it. "15" under BC.
Square (3.6,0) (9.6,0) (9.6,6) (3.6,6), pale grey fill; its top corners lie exactly on AB and AC (verify.py).
Top triangle A, (3.6,6), (9.6,6). Labels A, B, C outside the vertices.
- ex2 L1 triangle, "15", dashed height "10". L2 the square grows up from BC to its place, "?" on its side. L3 chips 5, 6, 10, 15, 30 (A–E).
- Do NOT show 6, 4, or 2/5 on the figure before ex2-solve L8.
- ex2-solve L1 green label "x" on the square's left side and top side; the top triangle tints amber. L2 parallel arrow marks
  on the square's top and on BC; the big triangle outlines blue; pill "scaled copy". L3 the dashed height splits at (6,6): the
  top part (6,6)–(6,10) glows green with label "10 − x" (the top triangle's height); the top triangle's base (the square's
  top side) keeps its green "x".
  L4 row `\dfrac{{\color{#f59f0a}\text{small base}}}{{\color{#3c83f6}\text{big base}}} = \dfrac{{\color{#f59f0a}\text{small height}}}{{\color{#3c83f6}\text{big height}}}`.
  Rows, one per line, never skip: L5 `\dfrac{x}{15} = \dfrac{10 - x}{10}`. L6 `10x = 15(10 - x)` (a small "× 150" tag on both
  sides first). L7 `10x = 150 - 15x`, then `25x = 150`. L8 `x = 6` — answer reveal (strong beat): labels become 6 and
  "10 − x" becomes 4, chip 6 green, chime at END of the line. L9 rows `\dfrac{6}{15} = \dfrac{2}{5}`, `\dfrac{4}{10} = \dfrac{2}{5}` ✓.
  L10 chip `{\color{#7b61ff}k} = \dfrac{2}{5} < 1`. L11 chips 10 and 15 grey; ghost squares of side 10 and 15 on BC in red outline
  sticking out of the triangle. L12 chip 30 grey (tag "wider than BC"), red row `\dfrac{5}{15} \ne \dfrac{5}{10}`, chip 5 grey.

## Figure E3: the bowtie trapezoid (ex3, try3, ex3-solve1, ex3-solve2, traps L7, tips L3–L4)
Maths coords, y up, U ≈ 60 (non-isosceles ON PURPOSE, so the equal side pieces don't look like a symmetry trick):
A = (0,0), B = (10,0), C = (7,8), D = (1,8). Diagonals AC and BD cross at P = (35/8, 5) = (4.375, 5). AB bottom, DC top.
Areas (true to scale, verify.py): DPC 9, APB 25, APD 15, BPC 15, total 64.
- ex3 L1 trapezoid, labels, parallel arrows on AB and DC. L2 diagonals draw, P; triangle DPC tints amber with "9", APB tints
  blue with "25". L3 "?" over the trapezoid, chips 34, 50, 60, 64, 68. Do NOT show 15, 3:5 or 64 before their lines.
- ex3-solve1 L1 bowtie outline pulses. L2 the two angles at P get matching double arcs, tag "vertical angles". L3 diagonal AC
  glows; the angle at A (between AB and AC) and at C (between CD and CA) get matching single arcs, a "Z" traced along D C → C A → A B,
  tag "Z-angles". L4 pill "similar". L5 rows `\dfrac{25}{9} = \left(\dfrac{5}{3}\right)^2`, `{\color{#7b61ff}k} = \dfrac{5}{3}`.
  L6 the small triangle is copied out, rotated 180° beside the big one so the arcs line up (rigid motion), DP and PB glow the
  same colour; row `DP : PB = 3 : 5`.
- ex3-solve2 L1 triangle APD tints green, "?" inside; APB stays blue. L2 line BD glows; dashed height from A perpendicular to
  line BD (foot on BD's line), shared by both triangles. L3 row `APD : APB = 3 : 5`. L4 row `\dfrac{3}{5} \times 25 = 15`,
  "15" in APD. L5 BPC tints green, "15" (brief flash of line AC and the height from B). L6 row `9 + 25 + 15 + 15 = 64` —
  strong motion beat (all four pieces pulse in turn, then the trapezoid fills success green), chip 64 green, chime at END of
  the line. L7 chips 34 ("9 + 25") and 50 ("2 × 25") grey. L8 red row `9 + 25 + 17 + 17 = 68`, chip 68 grey, tag `17` "halfway".
  L9 red row `4 \times 15 = 60`, chip 60 grey.

## Traps, tips, summary
- **traps** (Figure S small): L1 the shadow figure returns (tree "?" again — the answer 27 was already revealed, fine to show it
  in green on L3). L2 red row `18 \times \dfrac{4}{6} = 12` ✗. L3 red mini-tree 12 drawn shorter than its 18 shadow next to the
  girl (taller than her 4 shadow); then the correct 27 in green. L4 red rows `18 - 4 = 14`, `6 + 14 = 20` ✗. L5 pill
  "scaling multiplies, never adds", red `18 + 6 = 24` ✗. L6 T and its ×2 (4-copy tiling, small): red `\times 2` struck,
  green `\times 4`. L7 Figure E3 bowtie small: red link DP ↔ PA ✗, green link DP ↔ PB ✓ (arcs shown).
- **tips** L1 three small cards, appearing on L2 in order: "parallel line" (a triangle with a parallel cut, the A-shape),
  "bowtie" (X-shape between two parallel lines), "shadows" (mini Figure S). L3 Figure E3 with 15 and 15 in both side pieces,
  `=` between them. L4 rows `15 \times 15 = 225`, `9 \times 25 = 225` ✓.
- **summary** (the screenshot frame: clean): card with Figure P ×2 tiling small (4 copies) + rows `\dfrac{\text{big side}}{\text{small side}} = k`,
  `\text{lengths} \times k`, `\text{area} \times k^2`, `\text{volume} \times k^3` (k violet, ≥ 72 px for the first row) + pill
  "same angles → similar". L4 three mini reminders "Tree: k from the shadows", "Square: parallel cut", "Bowtie: k from areas".
  Last line = `<SignOff start={at(scene, 4, 0.6)} text="Happy hunting!" />` (`at` is 0-based: line 5) — start late so the card is readable first.

## Answer-leak rules
- 27 never on screen before ex1-solve L5 (the intro tree has "?").
- Ex2: no 6, 4, 2/5 before ex2-solve L8; the square must not carry a side number.
- Ex3: no 15, 3:5, 5/3, 64 before ex3-solve1 L5 / ex3-solve2 L4 / L6; no height numbers (5, 3) ever.
- Pinned comment / short / thumbnail: never 6 or 64; the short's `use` shows 27 only on its spoken answer word.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `One Triangle,` / `Four Copies?` (96 px; "Four" violet; check the 560 px
column, break into 3 lines if needed). Figure: amber T on the left and the blue ×2 triangle tiled with its 4 copies (P1–P3
amber, the upside-down gap copy amber-darker), big; a violet `×2` tag on the big triangle's base. No example answers.

## Meta
Already written at `videos/2026-11-12-similar-triangles/meta.json`; only add the chapter list (see top). Poster: from `Thumb`.
Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-similar-triangles <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number; meta `short` block already written)
Suggested lines (builder may tune wording for TTS, not the maths; total 30–40 s):
- **hook** (~3 s): "AMC eight formula! Why do triangles with the same angles have scaled sides?" Frame 0: card
  `\text{same angles} \Rightarrow \times k` (96 px, k violet) at y ≈ 385; under it Figure P re-laid out big: amber T + empty blue ×2
  outline (U ≈ 95: 950 × 570 px, inside x 65…1015). No fade-in.
- **proof** (15–18 s), 4 lines: "Build the big triangle out of copies. Three slide into the corners." (P1–P3 slide in, SFX.click
  each) / "The gap is one more copy, flipped. Twice the sides, four times the area!" (fourth copy rotates in, counter ×4) /
  "Triple the sides: one, three, five rows. Nine copies!" (cross-fade to ×3, rows fill, counter ×9, zoom ~1.3 and back,
  SFX.whoosh) / "Any line parallel to the base cuts off a scaled copy." (row lines glow, the 1- and 4-copy tops tint in turn).
- **use** (~8 s), 2 lines: "A six-foot girl casts a four-foot shadow. The tree's shadow is eighteen feet." (Figure S, k row
  `k = 18/4 = 4.5`) / "So the tree is six times four and a half: twenty-seven feet!" — answer chip `27 ft` pops ON
  "twenty-seven" (riser 31 frames before, chime at end of line). Only 6, 4, 18, 4.5, 27 on screen.
- **reveal** (~5 s): "Save this for the AMC 8! Which formula should I do next? Tell me below!" with `<CtaPill start={at(scene, 0)} />`;
  the last frame returns to frame 0's layout (card + T + empty ×2 outline, same place) for a clean loop.
Every number in the short is from the long video and checked in verify.py.
