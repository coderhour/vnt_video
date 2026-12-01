# Build brief: 2026-12-01-sliced-corner-64-cubes

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c1-985` (difficulty 5). Answer **16** (choice B,
index 1). Variant (5x5x5 cube, same cut) answer **25**. App-first: `meta.json` has `"mp4": "pending"` (its description has a
`CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. 3D figure in the left half (x 240-830), panels on
the right (x 960-1880). Numbers/labels >= 48 px.

Bank prompt (verbatim on the question card): "A \(4\) by \(4\) by \(4\) cube is built from \(64\) unit cubes. A flat cut passes
through the three corners of the big cube that share an edge with corner \(A\). How many unit cubes are cut into two pieces?"
Choices A-E: 10, 16, 19, 22, 31.

Hook pattern: **trap-first** (assigned; fits: 31 = every cube the cut touches, the bank's most tempting count).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="Now go try the variant again without me!" />`.
Title "64 Cubes, One Flat Cut: How Many Split? | AMC 10 Geometry"; thumb hook **"Think It's 31?"** (no shared words).

## The maths in one place (verify.py)
Put A at the origin; the three corners are (4,0,0), (0,4,0), (0,0,4); the cut is x + y + z = 4 ("score four").
A unit cube's corners score from L (its near corner, "lowest score") to L + 3. Cut in two iff L < 4 < L + 3, i.e. L = 2 or 3.
Counts of cubes by lowest score: L=0: 1, L=1: 3, L=2: 6, L=3: 10, L=4: 12. Cut = 6 + 10 = 16.
Layers (bottom k=0 .. top k=3): cut cubes are top-view squares (i,j) with i+j = 2-k or 3-k: 7, 5, 3, 1.
Traps: E 31 = 3 + 6 + 10 + 12 (every cube touched, even at one corner); C 19 = 16 + 3; A 10 = score-3 only; D 22 = 10 + 6 + 6.
Variant 5x5x5: cut is score five; layers 9, 7, 5, 3, 1; scores 3 and 4: 10 + 15 = 25.

## Figure 1: the big cube (oblique view, NOT isometric)
Unit vectors along the three edges from A: EX = (78, -32) (towards right, slightly up), EY = (-62, -38) (towards left, up),
EZ = (0, -98) (straight up). P(x,y,z) = (500 + 78x - 62y, 840 - 32x - 38y - 98z). Corners (checked distinct; isometric was
rejected because the hidden corner (4,4,0) landed exactly on (0,0,4)):
A (0,0,0) (500, 840); X4 (4,0,0) (812, 712); Y4 (0,4,0) (252, 688); Z4 (0,0,4) (500, 448);
(4,0,4) (812, 320); (0,4,4) (252, 296); (4,4,4) (564, 168); hidden (4,4,0) (564, 560) - do NOT draw hidden cube edges.
Visible faces: y=0 (A, X4, (4,0,4), Z4) = front-right; x=0 (A, Y4, (0,4,4), Z4) = front-left; top z=4. Fill them light
(three slightly different greys) and draw the unit grid lines (4x4 on each face, thin #333 at 35%). Label "A" at (470, 880)
(below/left of the corner, 52 px). Dot on A.
The cut: triangle X4-Y4-Z4, translucent primary `#0cc281` (opacity ~0.3), edges X4-Z4 and Y4-Z4 solid green (they lie on the
visible faces), edge X4-Y4 dashed green (it runs across the hidden bottom face). The three corners X4, Y4, Z4 get green dots.
Edge-length tags "4" (52 px) along A-X4 at (680, 805), A-Y4 at (355, 795), A-Z4 at (455, 640).

## Scenes

### intro (1 line)
Figure 1 with the cut from frame 0. Red tag "31" (`#ef4343`, 96 px) at (1300, 420), struck through with a red line at the end of
"It's wrong". No 16 anywhere.

### question (6 lines)
Question card on the right (x 960-1880) with the prompt text; figure stays left. L3: pulse the three corner dots X4, Y4, Z4 and
A's dot (different colour: A purple `#7b61ff`). L5-L6: choice row A-E (10, 16, 19, 22, 31) under the card, each lights as read.

### asked (3 lines)
L1: highlight the three edges from A in purple with "4" tags. L2: shade the corner piece (tetrahedron A-X4-Y4-Z4): fill faces
A-X4-Z4 and A-Y4-Z4 a bit darker green, so it reads as a pointed piece at A. L3: small side note on the right: two mini cubes,
one with the cut line going through it (tag "cut in two", green) and one where the line just touches a corner (tag
"only touched", grey). Keep these generic (no counts).

### try1 (pause)
`<Countdown seconds={5}>`, question card + figure still visible. Nothing new.

### sol1-bottom (9 lines) - chapter "Solution 1: one layer at a time"
L1: draw the horizontal layer lines on the two front faces at z = 1, 2, 3 (thicker): front-right face from (0,0,z) to (4,0,z),
front-left from (0,0,z) to (0,4,z). z=1: (500,742)-(812,614) and (500,742)-(252,590). z=2: (500,644)-(812,516), (500,644)-(252,492).
z=3: (500,546)-(812,418), (500,546)-(252,394). Tint the bottom layer (z 0-1) faces light purple.
L2: highlight the dashed bottom diagonal X4-Y4 (green, thicker); tag "on the floor".
L3: highlight the cut edge on the front-right face, X4 (812,712) to Z4 (500,448). Tags "4 along" on A-X4, "4 up" on A-Z4.
L4: step marks on that face: from X4 go up 1 to (4,0,1) (812,614) and 1 towards A to (3,0,1) (734,646) - draw a small
staircase "1 up, 1 in" along the cut edge (each step from integer point to integer point: (4,0,0) -> (3,0,1) -> (2,0,2) ->
(1,0,3) -> (0,0,4), screen (812,712) -> (734,646) -> (656,580) -> (578,514) -> (500,448)).
L5: draw the cut's line at height 1: (3,0,1) (734,646) to (0,3,1) (314,628), dashed green (inside the cube). Tag "3 from A".
L6: TOP VIEW panel on the right: 4x4 grid, squares 110 px, A at bottom-left (1120, 700); point (x,y) -> (1120+110x, 700-110y).
Label "A" at (1085, 735). Lines: x+y=4 from (1560,700) to (1120,260) (solid green, "floor"); x+y=3 from (1450,700) to (1120,370)
(dashed green, "1 up"). Shade the strip between them (polygon (1450,700), (1560,700), (1120,260), (1120,370)), green ~0.35.
L7: highlight the squares the strip passes through: diagonal i+j=2 (3 squares: (2,0),(1,1),(0,2)) in one green and diagonal
i+j=3 (4 squares: (3,0),(2,1),(1,2),(0,3)) in a slightly darker green; counters "3" and "4". (Square (i,j) spans
(1120+110i .. +110, 700-110(j+1) .. 700-110j).)
L8: outline in grey the squares beside the strip: i+j=1 ((1,0),(0,1)) and i+j=4 ((3,1),(2,2),(1,3)); pulse the single corner
each shares with the strip (for i+j=1 the far corner on x+y=3; for i+j=4 the near corner on x+y=4). Tag "touch at a corner =
whole".
L9: row `3 + 4 = 7` (56 px) under the grid at y ~ 790; badge "bottom layer: 7".

### sol1-stack (6 lines)
Replace the big top view with four mini top views in a row, each 4x4 with 45 px squares (180 px wide), A at the bottom-left
of each: bottom-left corners at (990,560), (1220,560), (1450,560), (1680,560). Headings above at y ~ 345 ("layer 1" = bottom ...
"layer 4" = top, 48 px). Mini grid for layer k (k=0 bottom) shades squares with i+j = 2-k or 3-k and draws the strip
x+y = 3-k .. 4-k.
L1: layer 1 already filled (7); animate the strip sliding one unit towards A for layer 2 (show the arrow "1 closer to A").
L2: layer 2: shade i+j=1 (2 squares) and i+j=2 (3 squares); count "5" below at y ~ 630. Optionally also tint the matching layer
on the 3D figure.
L3: layer 3: i+j=0 (1) and i+j=1 (2); "3".
L4: layer 4: only square (0,0); "1". On the 3D figure highlight the top-layer cube above A (the cube touching Z4: its front
faces are the squares just below Z4 on both front faces).
L5: row `7 + 5 + 3 + 1 = 16` at y ~ 740 (56 px); boxed 16, check on choice B; chime at END of L5.
L6: row `1 + 3 + 5 + 7 = 4^2` at y ~ 820 (smaller, purple).

### sol2-score (6 lines) - chapter "Solution 2: corner scores"
Back to Figure 1 (full width left). L2: from A draw three arrows along the edges (EX, EY, EZ directions), and a sample corner
point, e.g. (2,0,1) on the front-right face at P(2,0,1) = (656, 678), with a label "2 + 0 + 1 = 3". Right panel heading
"score = steps from A, added".
L3: tag each of X4, Y4, Z4 with "4 + 0 + 0 = 4" / "0 + 4 + 0 = 4" / "0 + 0 + 4 = 4" (48 px, placed outside the cube:
X4 tag at (840, 712), Y4 tag left of (252,688) ending x ~ 225 (shift the figure right by ~60 px in this scene if it does not fit),
Z4 tag on the right panel with a leader line).
L4: the cut triangle glows; panel row `x + y + z = 4` (KaTeX) with caption "score 4".
L5: panel: "< 4" next to A's side of the triangle (green tint on the corner piece), "> 4" on the far side (grey tint on the
rest). A scores 0.
L6: right panel: a single unit cube drawn big (same edge directions, x 2.2): near corner N at (1400, 800);
N+x (1572, 730); N+y (1264, 716); N+z (1400, 584); N+x+z (1572, 514); N+y+z (1264, 500); N+x+y+z (1436, 430);
hidden N+x+y (1436, 646) - this lone cube DOES show its 3 hidden edges dashed. Label near corner "lowest", far corner
"+1 +1 +1 = +3" (the three steps drawn as small arrows from N to the far corner).

### sol2-test (5 lines)
Use the big single cube from sol2-score. Corner score labels (48 px) at each corner; colours: score < 4 green `#0cc281`,
score = 4 purple `#7b61ff`, score > 4 dark `#333`.
L1: tag "(1, 1, 0)" (KaTeX) above the cube; label corners: N 2; N+x 3; N+y 3; N+z 3; N+x+y 4; N+x+z 4; N+y+z 4; far 5.
On Figure 1 (shrunk to scale ~0.7 on the left) mark where cube (1,1,0) is: it's hidden inside the bottom layer, so just mark
its near corner point P(1,1,0) = (516, 770) with a small dot and the same tag.
L2: draw the cut through the single cube: the cross-section is the triangle on the three score-4 corners
(N+x+y, N+x+z, N+y+z) - fill green; badge "cut in two" (green check).
L3: relabel for "(1, 0, 0)": N 1; N+x 2; N+y 2; N+z 2; N+x+y 3; N+x+z 3; N+y+z 3; far 4.
L4: only the far corner is purple (4); pulse it; badge "only touched" (grey). No green triangle.
L5: rule card: "cut  <=>  lowest score = 2 or 3" (KaTeX `2` and `3` boxed), plus a small number line 0..7 with the window
L..L+3 for L=1 (touches 4 only at its end), L=2, L=3 (contain 4 strictly inside), L=4 (starts at 4).

### sol2-count (7 lines)
Right panel lists the addresses (KaTeX, 48 px, two rows max per group, each row <= 3 triples).
L1: "lowest score 2:" row (2,0,0) (0,2,0) (0,0,2) - counter 3.
L2: row (1,1,0) (1,0,1) (0,1,1) - counter 3; subtotal `3 + 3 = 6`.
L3: "lowest score 3:" row (3,0,0) (0,3,0) (0,0,3) - 3.
L4: rows (2,1,0) (2,0,1) (1,2,0) / (0,2,1) (1,0,2) (0,1,2) - `3 \times 2 = 6` (3 choices for the "two" direction, 2 left for
the "one").
L5: row (1,1,1) - 1; subtotal `3 + 6 + 1 = 10`.
L6: row `6 + 10 = 16`, boxed, check on choice B; chime at END of L6.
L7: small card "pick it when: the cut is tilted".
(If space is tight, fade the score-2 rows to a single "6" chip before L3.)

### traps (6 lines) - chapter "Common traps"
Top: four tiles "lowest score 1 / 2 / 3 / 4" with counts 3, 6, 10, 12 (tiles 2 and 3 green = cut; 1 and 4 grey = touched).
Trap cards appear one per choice (red `#ef4343` border, the sum in KaTeX):
L1-L3: card E: `3 + 6 + 10 + 12 = 31`; L2 highlights tiles 1 and 4; L3 shows the "only touched" mini cube from sol2-test
and a red cross on card E.
L4: card C: `16 + 3 = 19`.
L5: card A: `10` with tile 3 lit and tile 2 flashing "forgot 6".
L6: card D: `10 + 6 + 6 = 22`.
Show the correct `16` chip (green) at the side throughout.

### variant (2 lines) - chapter "Your turn: a 5 by 5 by 5 cube"
Figure 1 rebuilt as a 5x5x5 cube with the SAME outline (unit = 0.8 of Figure 1, so the corners are at the same screen points:
A (500,840), X5 (812,712), Y5 (252,688), Z5 (500,448), (5,0,5) (812,320), (0,5,5) (252,296), (5,5,5) (564,168)); 5x5 grid
lines on the visible faces; cut triangle as before; edge tags "5". Text "125 unit cubes". Question mark tag. Never show 25, 9,
10, 15 before variant-answer.

### try2 (pause)
`<Countdown seconds={5}>`; variant figure stays.

### variant-answer (4 lines) - chapter "Five by five: the answer"
L1: five mini top views (5x5, 30 px squares, 150 px wide), bottom-left corners at (1000,560), (1175,560), (1350,560),
(1525,560), (1700,560). Layer k shades i+j = 3-k and 4-k. First grid: diagonal rows of 4 and 5, count "9".
L2: the other four fill in: 7, 5, 3, 1; row `9 + 7 + 5 + 3 + 1 = 25`; boxed 25; chime at END of L2.
L3: row `x + y + z = 5` and "cut <=> lowest score = 3 or 4".
L4: row `10 + 15 = 25`, green check; chime at END of L4.

### recap (3 lines) - chapter "Recap"
L1: the single cube with corners on both sides of a green cut (green check) next to the touched-at-a-corner one (grey).
L2: two chips: "layer by layer" and "score the corners"; strike-through on "only touched".
L3: `<SignOff start={at(recap, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Global rules
- Never show 16 (other than in the choice row) before sol1-stack L5; never show the per-layer counts 7/5/3/1, the strip, or the
  scores before the pause. The intro's 31 is only the struck-out trap tag.
- Pre-pause scenes show only Figure 1, the question card, the corner dots and the "4" edge tags (plus the generic cut/touch
  mini cubes in asked L3).
- Point labels and numbers >= 48 px; KaTeX rows end before x 1880.
- SFX: chime at the END of sol1-stack L5, sol2-count L6, variant-answer L2 and L4; tick per countdown second.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's 31?" at 96 px, top-left, with "31" in red `#ef4343`. Figure: Figure 1 big on the right
(scale ~0.85, A near the bottom), unit grid on the three visible faces, translucent green cut triangle with its two visible
edges bold. No answer, no 16, no layer counts, no captions or choice row.
