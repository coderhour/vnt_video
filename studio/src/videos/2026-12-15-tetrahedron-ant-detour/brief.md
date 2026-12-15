# Build brief: 2026-12-15-tetrahedron-ant-detour

AMC 10-style explainer (app-first), question `amc_practice_amc10_mock_test_template:c3-016` (difficulty 5).
Answer **L² = 228** (fourth choice, index 3). Variant (same start M, same edges BC then CD, end at N = midpoint of edge AD) answer **L = 18** (L² = 324 is NOT asked;
the variant asks for L).
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (same method, different solid): `2026-12-15-lampshade-ant-lap` (unrolled cone, same batch) and
`2026-11-29-ant-box-far-corner` (box net). Keep visuals different: no cone, no box; our hero picture is the
**half-hexagon fan** of three equilateral triangles. (`2026-12-01-sphere-touches-cube-top`, the nearest by wording, is unrelated.)

Bank prompt (verbatim on the question card): "Regular tetrahedron \(ABCD\) has edge length \(12\). Let \(M\) be the midpoint
of edge \(\overline{AB}\) and \(G\) be the centroid of face \(ACD\). An ant walks along the surface of the tetrahedron from
\(M\) to \(G\), crossing edge \(\overline{BC}\) and then edge \(\overline{CD}\). If the shortest such path has length \(L\),
what is \(L^2\)?"
Choices (in this order): 76, 84, 156, 228, 324.

Hook pattern: **surprise claim** ("Vaughn's ant walks over three faces to reach the face right next door!"). True:
M lies on face ABC, and face ACD shares edge AC with it, yet the rule sends the ant through BCD. No number, no size claim,
no method named. Vaughn is the ant's owner only in the intro line; the question card keeps the bank's "An ant".

## Global rules
- **Full question card AND the answer-choice row on screen by ~8 s** (both appear at question L1 "Hi, I'm Vantee.").
- Never show 228, √228, a ✓ on the 228 chip, the flat net, the half hexagon, 120°, 6√3, 4√3, 15 or √3 before
  sol1-unfold. The pre-pause scenes (intro, question, asked, try1) show only the 3D tetrahedron.
- Never show the variant answer 18, "same height", (−9, 3√3) or the variant segment before variant-answer.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on
  screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Fractions `\dfrac` or `1/2`, never `\tfrac`. One equation per row, never a chained
  false equation (write `2·6√3·4√3 = 144` and `144·(−1/2) = −72` as two rows).
- Answer reveals (sol1-coords L8 "228!", variant-answer L4 "18!"): chime at the END of the line, the
  strong motion beat. The answer is its own line: the lead-in line (sol1-coords L7) must not show 228.
- Trap cards use error red `#ef4343`; the correct path / correct value success `#21c45d`. Ant path: primary `#0cc281`
  (dashed before the pause, solid after). Corner C and the angles at C in secondary `#7b61ff`.
- Point labels: A, B, C, D, M, G in italic KaTeX. In the net the far copy of A is labelled "A" too (a small "(copy)" tag
  under it), never "A′" (narration says "the second copy" / "the second A").

## Figure 1: the 3D tetrahedron (pre-pause, OFF-SCALE on purpose)
Parallel-projection drawing with C nearest the viewer (C sits inside triangle ABD, so the three faces at C are the visible ones):
A (600, 780), B (1320, 760), C (930, 560), D (1010, 230). Outline edges AB, BD, DA solid dark `#333`; edges CA, CB, CD solid
(all visible). Faces lightly tinted: ABC pale teal, BCD pale grey, ACD pale purple. Label "12" on AB only.
M = midpoint AB = (960, 770) (dot + label). G = centroid ACD = (846.7, 523.3) (dot + label).
Pre-pause route: a **dashed** polyline M → (1125, 660) [midpoint of BC] → (970, 395) [midpoint of CD] → G, with a small
"?" tag. These are NOT the true crossing points, on purpose. verify.py checks this drawing: dashed route / AB × 12 ≈ 11.4
(nearest the trap 156), true-crossing route ≈ 9.6 (nearest 84), chord MG ≈ 4.5 (nearest 76): nothing lands nearest 228.
Don't redraw it to scale and don't use the bank SVG.

## Figure 2: the net (post-pause, to scale is fine)
Scale 40 px per unit, C at the origin (960, 760), y up. Three equilateral triangles fanned around C:
C (960, 760), A (1440, 760), B (1200, 344.3), D (720, 344.3), A-copy (480, 760). Faces: ABC right (teal tint), BCD middle
(grey), CDA-copy left (purple tint). Edges CB and CD drawn as folds (dash-dot).
M (1320, 552.2), G (720, 621.4). True crossings: P on CB (1062.9, 581.8) [36/7 from C], Q on CD (870, 604.1) [4.5 from C].
Variant end N = midpoint of edge A-copy–D (600, 552.2), same height as M; variant crossings at the midpoints of CB
(1080, 552.2) and CD (840, 552.2).
If the stage needs it, shift the whole net up (keep it above y ≈ 860) and scale uniformly.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: Figure 1, big, centered, with the dashed route and an ant icon at M. On "three faces" the three tinted faces pulse
one after another (ABC, BCD, ACD); on "next door" edge AC glows briefly. Numbers: none (the "12" label is part of the figure).

### question, 6 lines
Figure 1 shrinks to the left half (scale ~0.7); the full prompt card appears on the right at L1 and the choice row
as five value chips **without letters** (76, 84, 156, 228, 324: the vertex letters A–D would collide with choice letters; the narration never says "choice D") under it at L1 too, so both are on screen by ~8 s.
- L2: highlight "Regular tetrahedron ABCD" and "edge length 12". Numbers: 12.
- L3: highlight M and G in the prompt; M and G dots pulse on the figure.
- L4: highlight "crossing edge BC and then edge CD"; edges BC then CD glow on the figure.
- L5: highlight "L" and "L²".
- L6: the choice chips pulse one by one as said: 76, 84, 156, 228, 324.

### asked, 2 lines
"What we know" panel under the figure.
- L1: row "start: face ABC → face BCD → end: face ACD", the three faces tint in turn on the figure.
- L2: an inset small triangle ACD with its three medians drawn and G where they meet; row "find L, then L²". No lengths.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`: prompt card + choice row + Figure 1 still visible, calm.

### sol1-unfold (chapter "Solution 1: unfold the faces"), 3 lines
- L1: the three faces at C peel open around C (fan animation, like a paper fan) from Figure 1 into Figure 2. The strong
  "aha" motion beat of the solution. Numbers: none.
- L2: arc marks at C: 60°, 60°, 60° appear one per face, then `60° + 60° + 60° = 180°` and the line A-copy–C–A glows as a
  straight line. Numbers: 60, 180.
- L3: a faint dashed outline completes the full regular hexagon below (then fades), tag "half a regular hexagon". Then the
  ant path from M to G becomes one straight green segment (no lengths yet). Numbers: none.

### sol1-coords, 9 lines
Figure 2 with light axes through C. Coordinate labels appear next to points as said.
- L1: C labelled "(0, 0)"; arrows "12" to A and "12" to A-copy. Numbers: 12.
- L2: in triangle ABC, the height from B to CA drawn, row `height = 6√3`. Numbers: 12, 6, √3 (6√3).
- L3: B "(6, 6√3)", D "(−6, 6√3)". Numbers: 6, 6√3, −6.
- L4: M "(9, 3√3)" (halfway marks on AB). Numbers: 9, 3√3.
- L5: G "(−6, 2√3)"; thin lines from G to C, D, A-copy. Numbers: −6, 2√3.
- L6: right-triangle legs on segment MG: horizontal leg labelled `15` (row `9 − (−6) = 15`), vertical leg labelled `√3`
  (row `3√3 − 2√3 = √3`). Numbers: 9, −6, 15, 3√3, 2√3, √3.
- L7: row `L² = 15² + (√3)²`, then a second row `= 225 + 3` (no total yet). Numbers: 15, √3, 225, 3.
- L8: row `L² = 228`; the 228 chip turns green with ✓. Chime at line end. Numbers: 228.
- L9: P and Q pulse where the green segment crosses CB and CD (no lengths labelled), tag "inside the net ✓". Numbers: none.

### sol2 (chapter "Solution 2: the Law of Cosines"), 8 lines
Same net, rows on the right.
- L1: corner C glows; the other points dim. Numbers: none.
- L2: segment CM drawn (it is the height of ABC, right-angle mark at M), label `6√3`; the 60° angle at C splits into
  `30°` + `30°`. Numbers: 6√3, 60, 30.
- L3: segment CG on face CDA-copy, a tick showing CG = 2/3 of the median from C, label `4√3`; angle `30°` between CG and
  CD. Numbers: 2/3, 4√3, 30.
- L4: one arc from CM to CG: `30° + 60° + 30° = 120°`. Numbers: 30, 60, 120.
- L5: rows `(6√3)² = 108` and `(4√3)² = 48`. Numbers: 6√3, 108, 4√3, 48.
- L6: rows `2 · 6√3 · 4√3 = 144` and `cos 120° = −1/2`. Numbers: 2, 6√3, 4√3, 144, 120, −1/2.
- L7: rows `144 · (−1/2) = −72`, then `L² = 108 + 48 + 72` and `= 228` (green). Numbers: −72, 72, 108, 48, 228.
- L8: "When to use it" pill: "both points an easy distance and angle from one shared corner". Numbers: none.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; the voiced card at full opacity, others dimmed.
- L1–L2 (84): row `108 + 48 − 72 = 84` with "cos 120° = +1/2 ?" in red; L2: a unit-circle sketch with 120° in the
  second quadrant, cosine arrow pointing left (negative), tag "between 90° and 180°: cos < 0". Numbers L1: 84, 1/2, 120, 108, 48, 72.
  L2: 90, 180, 72.
- L3–L4 (156): row `108 + 48 = 156` with a red right-angle mark at C; L4: the arc back with row `30° + 60° + 30° = 120°`, tag "not 90°".
  Numbers L3: 156, 108, 48. L4: 30, 60, 120, 90.
- L5–L6 (76): rows `CM = 6?`, `CG = 4?` and `36 + 16 + 24 = 76` (red). L6: in triangle ABC, "6" marked as half of side
  AB vs the height `6√3` (green). Numbers L5: 76, 6, 4, √3, 36, 16, 24. L6: 6, 6√3.
- L7 (324): rows `CG = 6√3?` (red) and `108 + 108 + 108 = 324`, then the median from C with G at the 2/3 tick (green).
  Numbers: 324, 108, 2/3. (verify.py checks all four stories.)

### variant (chapter "Your turn: a new finish line"), 2 lines
A small fresh 3D tetrahedron (Figure 1 coordinates, scale ~0.6, no dashed route) with M and a new dot N at the midpoint of
edge AD (label "finish"). L1: M pulses, then edge AD and N glow. L2: edges BC then CD glow; card "How long is the shortest
path?". Numbers: none new (edge label 12 only). No choices, no hints, no net.
(N also sits on face ABD, right next to M: don't point that out; the rule about BC and CD is what matters.)

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New finish line: the answer"), 4 lines
- L1: Figure 2 again (fan opens quickly); edge A-copy–D glows (far left edge). Numbers: none.
- L2: N "(−9, 3√3)", then M "(9, 3√3)"; a horizontal dotted guide through both, tag "same height". Numbers: −9, 3√3, 9.
- L3: the straight green segment M → N drawn left along the guide (it crosses CB and CD at their midpoints), tick marks at
  9 and −9; no length. Numbers: 9, −9.
- L4: label `L = 18` on the segment. Chime at line end. Numbers: 18.

### recap (chapter "Recap"), 3 lines
- L1: card "Shortest path on a solid: unfold the faces it crosses into one flat net." with a mini fan icon. No numbers.
- L2: card "Then it's a straight segment: coordinates or the Law of Cosines." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the walk!" />`
  (spoken line: "Tape four paper triangles into a tetrahedron tonight and trace the ant's path. Enjoy the walk!").

## TTS notes
- Letter runs are spaced on purpose ("A B C D", "C M", "M C G"). If `--check` hears "a" for A, "see"/"sea" for C or
  "be" for B, reword minimally ("corner C", "point B") and list the change. No line starts with a bare letter.
- "six root three", "two root three": if TTS drops "root", use "six times root three".

## Titles (5 title + thumb-hook pairs)
1. `Ant's Shortest Path Across a Tetrahedron | AMC 10 Geometry` (58) · thumb **"The Long Way Round?"** ← picked
2. `Ant Crosses 3 Faces of a Tetrahedron | AMC 10 Geometry` (54) · thumb "Shortest Detour?"
3. `Edge 12 Tetrahedron: The Ant's Shortest Walk | AMC 10 Geometry` (62, too long)
4. `Tetrahedron Ant Walk: Find L² | AMC 10 Geometry` (47) · thumb "Over Two Edges?"
5. `From Midpoint to Centroid on a Tetrahedron | AMC 10 Geometry` (60) · thumb "Which Way, Ant?" (used before)
Picked 1 over 2: it carries the search words a parent types ("ant", "shortest path", "tetrahedron"), and its thumb hook
shares no word with it. Query test: "AMC 10 tetrahedron shortest path", "ant on tetrahedron shortest path",
"unfold tetrahedron net shortest path": key words are in the title or the first description lines.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"The Long Way Round?"**. Figure: Figure 1 big (three tinted faces at C, M and G dots,
the dashed route with an ant icon at M). Never 228, no net, no choice row, no 120°.

## meta.json
Written at `videos/2026-12-15-tetrahedron-ant-detour/meta.json` (title 1; builder adds chapters).
