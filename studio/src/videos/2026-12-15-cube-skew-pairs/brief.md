# Builder brief: 2026-12-15-cube-skew-pairs

Question `amc_practice_amc10_geometry_template:c2-029`: the 8 corners of a cube make 28 segments (12 edges, 12 face diagonals,
4 space diagonals). For how many pairs are the LINES through them skew? Choices A 24, B 174, C 180, D 186, E 210.
Answer **B = 174** = 378 − 168 (share a corner) − 24 (parallel) − 12 (cross away from corners) = 210 − 12 × 3 (flat groups).
`verify.py` brute-forces all 378 pairs with exact integer geometry and asserts every number below (also the variant).
60 narration lines. Hook: **surprise** (two lines point different ways yet never meet, even stretched forever).
Sign-off: "Happy solving!" → `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
App-first: `"mp4": "pending"` in meta.json. Do NOT render video.mp4 (user: no mp4 yet, vnt app only).
Thumb hook (chosen with the title): **"How Many Pairs?"** (title: "Never Meet, Not Parallel: Cube Skew Lines | AMC 10 Geometry"; no shared word).

## The figure (one formula everywhere)
Corner names (builder-only, NOT in the question; may be shown as small grey letters from sol1 on, ≥ 40 px, never needed by the voice):
A(0,0,0) B(1,0,0) C(1,1,0) D(0,1,0) bottom; E(0,0,1) F(1,0,1) G(1,1,1) H(0,1,1) top. x = right, y = back, z = up.
Orthographic view, yaw 38°, pitch 20° (searched so no corner sits on a segment it isn't on, and the cube centre / face centres are ≥ 20 px from every
segment that does not really pass through them):
```
x,y,z -= 0.5;  X = cos38*x + sin38*y;  Y1 = -sin38*x + cos38*y
screenX = cx + s*X;  screenY = cy - s*(cos20*z + sin20*Y1)       (s = 360, cx = 470, cy = 500 for a left-half figure)
```
Screen (s=360, cx=470, cy=500): A(217,680) B(501,756) C(723,659) D(439,583) E(217,341) F(501,417) G(723,320) H(439,244).
Cube centre (470,500). Face centres: front ABFE (359,549), back DCGH (581,451), left ADHE (328,462), right BCGF (612,538), bottom (470,669), top (470,331).
**D is the hidden corner**: dash DA, DC, DH (and any diagonal ending at D) when the solid look matters. Scale/shift freely, keep the formula.
Segment colours: edges = dark grey #333, face diagonals = secondary #7b61ff, space diagonals = amber #f59e0b (thin, ~4 px; highlighted ones 8 px).
All 28 at once only as a thin, low-opacity web (never as a focus); highlight one or two at a time.

**Global projection rule (important):** in any 2D picture, non-parallel lines always seem to cross somewhere. Mark a REAL meeting point with a dot
(face centres, cube centre, corners) and NEVER put a dot or highlight at a fake on-screen crossing. When a skew pair is shown extended, draw the farther
line with a small white halo gap where it passes behind the nearer one, and clip extended lines to the stage (x 40–960, y 120–860) so their on-screen
crossing (if any) stays off-stage. Check every extended pair you draw.

## Global rules
- Line numbers below are 0-based (as in `at(scene, i)`).
- Never show 174 outside the choices row before sol1-answer line 1. Never show 210 (outside the choices) before sol2-flat line 1, 36 before sol2-answer line 0.
  No running total readout that passes through a choice value (e.g. animate 378 → 210 → 186 → 174 as separate rows, not a ticking counter).
- Equations on a right panel (x ≥ 1000), one per row, `\dfrac` for fractions, longest row ends before x ≈ 1880, ≥ 48 px. Stage above y ≈ 860.
- Captions use digits (`caption_digits`).

## Scenes
- **intro** (figure from frame 0): the cube (light grey, no diagonals) slowly turning (yaw 30° → 38° over the scene, ending on the standard view, same formula). Line 0: edge AB (front bottom,
  green #0cc281) and edge EH (top left, going back, purple #7b61ff) thicken, then both extend into long lines in both directions (clip to stage; with this view their
  on-screen crossing is far off-stage left, ~x = −260; re-check over the yaw range). Line 1: the lines keep growing to the stage edges with arrowheads; a small
  dotted grey connector along edge AE with a "gap" tag shows they stay apart (optional), and a red-ish "never meet · not parallel" chip. No numbers.
- **question**: cube left, question card right: "8 corners → 28 segments: 12 edges, 12 face diagonals, 4 space diagonals. How many pairs of lines are skew?" +
  choices row A 24 · B 174 · C 180 · D 186 · E 210. Line 0: the 8 corners pop as dots (one by one, quick). Line 1: draw the 12 edges (grey), then 12 face diagonals
  (purple), then 4 space diagonals (amber), each group with a count chip "12", "12", "4" → "28". Line 2: highlight "skew". Lines 3–4: choices row lights up in
  reading order. Line 5 = shared name line.
- **asked**: line 0: two definition chips: "not parallel" and "never meet" (both must be true). line 1: pick 2 segments (AB and EH again), stretch both into
  lines, then a "skew?" tag. Keep the web of 28 faint behind.
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-total**: line 0: chip "count what is NOT skew, then subtract". line 1: three mini icons side by side: parallel (two rails), meet (an X with a dot), skew
  (two lines at different depths, one with a halo gap). line 2: `\dfrac{28 \times 27}{2} = 378` (row 1, kept for the whole of solution 1).
- **sol1-share**: line 0: corner A glows; two segments at A meet at the dot. line 1: the 7 segments at A highlight in their colours: edges AB, AD, AE (grey),
  face diagonals AC, AF, AH (purple), space diagonal AG (amber); chip "3 + 3 + 1 = 7". line 2: `\dfrac{7 \times 6}{2} = 21`. line 3: the glow steps corner to corner
  (A, B, C, … H, one at a time, faint ghost glow left behind, counter ×1…×8): `8 \times 21 = 168`. line 4: two segments sharing corner A; show that a second shared
  corner would make them the same segment (small ✗ card "same 2 corners = same segment").
- **sol1-par**: line 0: edges recoloured by direction: across AB, DC, EF, HG (green); back AD, BC, EH, FG (purple); up AE, BF, CG, DH (amber); a direction arrow per group.
  line 1: `\dfrac{4 \times 3}{2} = 6`, `3 \times 6 = 18`. line 2: front-face diagonal AF and its twin DG on the back face glow together (they ARE parallel; equal
  slope on screen), then the 12 face diagonals pair up 6 ways: `\dfrac{12}{2} = 6`. line 3: the 4 space diagonals meet at the centre dot (470,500) → "0 parallel".
  line 4: `18 + 6 = 24`.
- **sol1-meet**: line 0: chip "meet, but not at a corner". line 1: front face tinted, diagonals AF and BE cross at its centre dot (359,549); then each of the 6
  faces in turn (ghost tint stays), counter ×6 → `6`. line 2: the 4 space diagonals AG, BH, CE, DF draw, dot at the centre (470,500); `\dfrac{4 \times 3}{2} = 6`.
  line 3: `6 + 6 = 12`, plus a small "all found? → Solution 2" tag.
- **sol1-answer**: line 0: `378 - 168 - 24 - 12` (each number lands as said, colour-coded to its scene). line 1: `= 174`, Answer badge **B 174**, chime at the END of line 1.
- **sol2-flat**: line 1: `378 - 168 = 210`. line 2: example pair with 4 different corners, e.g. AB and GH (4 corner dots). line 3: the rectangle ABGH shades as a flat
  sheet, AB ∥ GH shown (both green); then a pair that meets: AG and BH crossing at the centre, same sheet. line 4: a skew pair AB and EH: the 4 corners A, B, E, H
  form a bent (non-flat) shape: show its two triangles ABE and BEH tinted at visibly different angles, red "not flat" chip, "skew ✓".
- **sol2-sheets**: line 0: the 6 faces tint one at a time (ghosts kept), counter "6 faces". line 1: the 6 diagonal rectangles, ONE sheet sliding/flipping through its
  6 positions with a ×6 counter (never all 6 at once): ABGH, CDEF, ADGF, BCHE, AEGC, BFHD (each = 2 opposite edges). line 2: a "4 random corners" example that is not flat
  (e.g. A, B, C, H) with a red "not flat" chip. line 3: four dots on a card, three pairings drawn as three mini cards (12|34, 13|24, 14|23). line 4: front face card:
  AB ∥ EF, AE ∥ BF, AF × BE (crossing dot). line 5: rectangle ABGH card: AB ∥ GH (edges), AH ∥ BG (face diagonals), AG × BH (space diagonals, crossing dot at centre).
- **sol2-answer**: line 0: `12 \times 3 = 36`. line 1: `210 - 36 = 174`, green ✓ "same answer", chime at the END of line 1. line 2: "when to pick it" card:
  "flat groups easy to list".
- **traps** (one red card per choice, with its sum): line 0: E `378 - 168 = 210` "forgot parallel + crossing". line 1: D `378 - 168 - 24 = 186` "forgot the 12 crossing pairs".
  line 2: C `168 + 12 = 180` "these MEET". line 3: "opposite of skew" on C; then A `18 + 6 = 24` "these are PARALLEL". Then all four cards dim, B 174 in green.
- **variant**: new card "Triangular prism, 6 corners → 15 segments: 9 edges + 6 face diagonals. How many pairs of lines are skew?" Prism (world coords
  P(0,0,0) Q(1,0,0) R(0.5,0.87,0), P′ Q′ R′ at z = 1.1, same formula with centre (0.5,0.29,0.55) instead of 0.5s, yaw 22°, pitch 25°, s = 360, cx = 470, cy = 500):
  P(264,692) Q(598,749) R(548,598) P′(264,333) Q′(598,390) R′(548,239). **R is hidden**: dash RP, RQ, RR′. Line 1: 9 edges then 6 face diagonals (purple)
  draw, count chips 9, 6 → 15. **try2**: pause, `<Countdown seconds={5}>`.
- **variant-sol**: line 0: `\dfrac{15 \times 14}{2} = 105`. line 1: corner P glows with its 5 segments (PQ, PR, PP′ edges; PQ′, PR′ diagonals): `\dfrac{5 \times 4}{2} = 10`,
  `6 \times 10 = 60`. line 2: `105 - 60 = 45`. line 3: the 3 side faces tint one at a time (the triangles have only 3 corners: small "3 corners" tag on the top
  triangle): `3 \times 3 = 9`. line 4: `45 - 9 = 36`, green Answer chip **36**, chime at END. (In the variant, never show 36 before line 4.)
- **recap**: line 0: card "skew = total − (share a corner) − parallel − crossing". line 1: card "not skew ⇔ the 4 corners lie flat" with a mini face + rectangle.
  line 2: `<SignOff>` as above.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook at 96 px: **"How Many Pairs?"**. Figure: the cube big (same formula, s ≈ 420) with all 28 segments as a thin faint web, and two
skew lines highlighted thick and extended past the cube: AB (green) and EH (purple), the farther one with a halo gap, no crossing dot. A small "?" between them is fine.
No answer, no numbers, no captions, no choices row.
