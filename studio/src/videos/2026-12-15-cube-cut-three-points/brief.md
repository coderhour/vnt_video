# Build brief: 2026-12-15-cube-cut-three-points

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-052` (difficulty 5). Answer **75** (Choice C,
index 2). Variant (edge 12, M and N midpoints, CP = 2) answer **300**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (one `captions` override keeps "in two" as a word). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same METHOD, different solid): `2026-12-15-pyramid-midpoint-plane`** (square pyramid cut by a plane; extend
to a big tetrahedron, trim two corners). Keep visuals different: that video is a pyramid; ours is a cube in an oblique
view with a green solid and an amber "poking-out" colour. Our Solution 2 (horizontal slice at height 2) is a different
route from its Solution 2 (split along V A C). Also topic-near: `2026-12-01-sphere-touches-cube-top` (not the same problem).

Bank prompt (verbatim on the question card): "A cube \(ABCDEFGH\) has edge length \(6\), with \(ABCD\) the bottom face,
\(EFGH\) the top face, and \(E\), \(F\), \(G\), \(H\) directly above \(A\), \(B\), \(C\), \(D\). Point \(M\) is the
midpoint of edge \(AB\), \(N\) is the midpoint of edge \(BC\), and \(P\) is the point on edge \(CG\) with \(CP=2\). The
plane through \(M\), \(N\) and \(P\) cuts the cube into two solids. What is the volume of the smaller solid?"
Choices (in this order, lettered A–E): 69, 72, 75, 78, 81.

Hook pattern: **surprise claim** ("Philippa's flat cut through three points also hits the cube's far top corner!"). True
(verify.py asserts H is on the plane and is the only cube corner on it). No size claim, rules out no choice, names no method.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (bring both in at the start of `question` L1; the intro
  is one line, so this lands at ~4–5 s). The figure is on screen from frame 0.
- Never show 75, a ✓ on choice C, 81, "81/2", X, Y, "9", the extended floor line or any pyramid before sol1. The
  pre-pause figure shows only the cube, M, N, P and the cut section; Q is not labelled yet (it first appears in sol1-vol L6).
- Never show 141 before sol1-vol L9. Never show 24, 72, 21, 51 before sol2.
- Never show the variant's answer 300, 324, 18 or 12 before variant-answer. The variant/try2 cards show only the variant
  question (no choices) and an edge-12 cube with M, N, P (CP = 2) and NO section drawn beyond the floor line M N.
- Shown == said: per line, the numbers listed are the only NEW numbers. Every spoken result stays on screen ≥ 2 s.
- Never write chained false equations. Use `\dfrac` for fractions (81/2, 1/3), never `\tfrac`. Math ≥ 48 px.
- Answer reveals (sol1-vol L8 "Seventy-five!", variant-answer L5 "Three hundred!") are their own lines: chime at the
  start of that line, big number pop, ✓ on choice C at sol1-vol L9.
- Colours: the solid we want (the A/C/D side) green `#0cc281` at ~30 % fill; the other solid stays unfilled/grey;
  the cut section violet `#7b61ff` at ~35 %; poking-out corner pieces amber/orange; traps red `#ef4343`; correct `#21c45d`.
- Not "Vantee" anywhere except the shared "Hi, I'm Vantee." clip (question L7). Don't name the hook character on the
  thumbnail.

## Shared figure: oblique cube (3D → screen)
screen = (560 + 55·x + 30·y, 760 − 55·z − 22·y), with x along A→B, y along A→D (depth), z up. Edge 6.
| pt | 3D | screen |  | pt | 3D | screen |
|---|---|---|---|---|---|---|
| A | (0,0,0) | (560,760) | | M | (3,0,0) | (725,760) |
| B | (6,0,0) | (890,760) | | N | (6,3,0) | (980,694) |
| C | (6,6,0) | (1070,628) | | P | (6,6,2) | (1070,518) |
| D | (0,6,0) | (740,628) | | Q | (0,0,2) | (560,650) |
| E | (0,0,6) | (560,430) | | X | (9,6,0) | (1235,628) |
| F | (6,0,6) | (890,430) | | Y | (0,−3,0) | (470,826) |
| G | (6,6,6) | (1070,298) | | R (above D, z=2) | (0,6,2) | (740,518) |
| H | (0,6,6) | (740,298) | | B₂ (above B, z=2) | (6,0,2) | (890,650) |
Hidden edges (meeting at D: DA, DC, DH) dashed. The cut section is the pentagon **M N P H Q** (all five on the plane,
verify.py). Shift the whole figure left (e.g. −250 px) when a right-side text panel is needed; keep labels ≥ 40 px.
Off-scale check: the true-scale drawing is fine here: the choices are 32–37.5 % of the cube (verify.py prints them),
no length on screen can serve as a volume ruler, and the only labels before the pause are 6 and 2.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the cube, M N P marked, the violet section M N P H Q drawn. On "far top corner" H pulses with a small ring and
a label "H". Numbers: none (the word "three" = the three dots M, N, P, flash them). No choices yet.

### question, 7 lines
Cube shrinks to the left half (scale ~0.8); the full prompt card on the right and the A–E choice row under it appear at
L1 (by ~5 s). Highlight phrases as read: L1 "edge length 6" (label 6 on edge AB); L2 face labels A–H; L3 M, N dots +
tick marks on AM/MB and BN/NC; L4 P with "2" on CP; L5 the section flashes, then highlight "smaller solid"; L6 each choice chip pulses as read.
L7 "Hi, I'm Vantee." (no visual change).

### asked, 1 line
Fill the A/C/D solid green (A, C, D corners glow). Equation chip "6 × 6 × 6 = 216". Text "smaller piece = ?".
Numbers: 216 (and 6).

### try1 (pause, hold 5): `<Countdown seconds={5}>`, question card + cube still visible.

### sol1-floor (chapter "Solution 1: one big pyramid"), 2 lines
- L1: floor only: draw line M N and extend both ways (dashed violet). "MB = BN" tick marks, a 45° mark at M.
- L2: extend lines DC and DA (dashed grey) past C and A; X appears at (1235,628) with "3" on CX, Y at (470,826) with
  "3" on AY. Then braces "DX = 9", "DY = 9". Numbers: 3, 3, 9, 9.

### sol1-back, 4 lines
Highlight back face C D H G (pale violet). Optional: inset a flat 2D view of face CDHG + X (square 6×6, X 3 to the right
of C), clearer than the oblique view.
- L1: line from X through P (violet).
- L2: "3 across, up 2" step triangle X→C→P. Numbers 3, 2.
- L3: continue the line 6 more across to the edge above D: step "6 across, up 4". Numbers 6, 4.
- L4: "2 + 4 = 6" and the line lands on H, H ring + green check. Numbers 2, 4, 6.

### sol1-vol, 9 lines
- L1: big tetrahedron D-X-Y-H in pale green outline (it sticks out of the cube past C and A). Label "pyramid DXYH".
- L2: base triangle DXY shaded; "base = 1/2 × 9 × 9 = 81/2", "height DH = 6" (two rows). Numbers 9, 9, 81/2, 6.
- L3: "V = \dfrac{1}{3} × \dfrac{81}{2} × 6 = 81". Numbers 1/3, 81.
- L4: the two outside corners turn amber: C-N-X-P and A-M-Y-Q (Q unlabelled until L6). Label CN = 3, CX = 3, CP = 2.
- L5: "\dfrac{1}{3} × \dfrac{1}{2} × 3 × 3 × 2 = 3" next to the C corner. Numbers 1/3, 1/2, 3, 3, 2, 3.
- L6: Q labelled on AE, "AQ = 2"; "= 3" next to the A corner. Numbers 2, 3.
- L7: "81 − 3 − 3 =" (no result). L8: "75" pops, chime. L9: "less than half the cube" (words, no 108) and "other solid: 141"; ✓ on choice C. Number: 141.

### sol2-top (chapter "Solution 2: slice at P's height"), 3 lines
- L1: horizontal plane at z = 2 through Q, B₂, P, R (pale blue rectangle). Labels P, Q. Number 2.
- L2: above the slice, the green solid is the tetrahedron Q-R-P-H; base triangle Q R P (right angle at R), legs 6, 6.
- L3: "\dfrac{1}{2} × 6 × 6 = 18", "height 4", "\dfrac{1}{3} × 18 × 4 = 24". Numbers 18, 4, 24.

### sol2-slab, 6 lines
- L1: the slab z ∈ [0,2] outlined; "6 × 6 × 2 = 72"; the wedge at B (bottom triangle M B N, top triangle Q B₂ P) red-amber.
- L2: wedge extended down to a point 2 below the floor (under B): legs 6, height 4, "= 24". Numbers 6, 4, 24.
- L3: the tip (below the floor) highlighted: legs 3, height 2, "= 3"; "24 − 3 = 21". Numbers 3, 2, 3, 21.
- L4: "72 − 21 = 51", then "51 + 24 =" (no result). L5: "75" pops. L6: small tip card "Slice into easy layers".

### traps (chapter "Common traps"), 4 lines
Four red cards, each with its choice letter: L1 E 81 = "big pyramid only"; L2 D 78 = "81 − 3"; L3 B 72 = "81 − 3 − 3 − 3"
with the cube top glowing and "nothing above H"; L4 A 69 = "81 − 3 × 4". Numbers as on the cards.

### variant (chapter "Your turn"), 2 lines
New cube labelled edge 12, M, N midpoints, P with CP = 2 (drawn so CP looks like 1/6 of the edge). Card text = the two
lines. Numbers 12, 2.

### try2 (pause, hold 5): `<Countdown seconds={5}>`, variant card visible.

### variant-answer, 5 lines
- L1: "DX = DY = 18"; back-face line from X through P reaches the edge above D at height 6 (NOT at H: mark the point
  halfway up DH). Numbers 18, 6.
- L2: "\dfrac{1}{3} × \dfrac{1}{2} × 18 × 18 × 6 = 324". L3: "\dfrac{1}{3} × \dfrac{1}{2} × 6 × 6 × 2 = 12".
- L4: "324 − 12 − 12 =" (no result). L5: "300" pops, chime.

### recap (chapter "Recap"), 2 lines
L1: key-idea card "Grow the cut piece into a pyramid you can measure, then take back the corners that stick out."
L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy slicing!" />` (sign-off line: "Next time you slice a block of
cheese, look for the hidden pyramid. Happy slicing!").

## Thumbnail (`Thumb`, `ThumbFrame`, chip "AMC 10 Practice")
Hook "How Much Breaks Off?" (96 px; "Breaks Off" in red). The oblique cube big on the right with the violet section
M N P H Q, the A/C/D solid green, labels 6 and 2. No answer, no choices, no captions.

## Title + thumb pairs (picked #1)
1. "Cube Cut Through 3 Points: Smaller Piece? | AMC 10 Geometry" + "How Much Breaks Off?"
2. "One Plane Through a Cube: Which Piece Is Smaller? | AMC 10 Geometry" (too long) + "Find the Small Half"
3. "Edge-6 Cube, One Flat Cut: Volume? | AMC 10 Geometry" + "Where Does It Exit?"
4. "Cut a Cube at M, N and P: Small Volume? | AMC 10 Geometry" + "One Slice, Two Pieces"
5. "Plane Through a Cube's Midpoints: Volume | AMC 10 Geometry" + "Hidden Pyramid?" (leaks the method)
#1 beat #4: "Cube Cut Through 3 Points" reads alone at 40 chars and holds the search words cube/cut; #4's letters mean
nothing in a feed. Searches: "AMC 10 cube cut by a plane volume", "cube sliced by plane through midpoints volume".
