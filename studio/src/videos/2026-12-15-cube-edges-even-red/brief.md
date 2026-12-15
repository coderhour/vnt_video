# Builder brief: 2026-12-15-cube-edges-even-red

Question `amc_practice_amc10_counting_template:c5-134` (AMC 10, level 5): color some of a cube's 12 edges red so every corner
has an even number of red edges. Choices A 16, B 32, C 64, D 128, E 4096. Answer **32 (B)**. `verify.py` asserts every number
(brute force over all 4096 colorings, every loop category, the free/forced walk, every trap, the variant).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: which is bigger / guess first ("More than fifty ways, or fewer?"). Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"`).
Title: "12 Cube Edges, Even Red at Every Corner | AMC 10 Counting". Thumb hook: **"More Than 50?"**. 59 narration lines.
Related (not duplicates, different structure): `2026-11-29-zero-one-even-grid`, `2026-11-17-even-shading-grid` (free/forced parity on a grid).

## Global rules
- Never show "32" as a result, a green badge on choice B, or a running total that reaches 32 before `sol1-total` line 1.
  The loop counters (1, 6, 12, 4, 6, 3) may appear as each is spoken; keep them as separate chips, no running sum, until `sol1-total` L0.
- Never show "2⁵" or "five free edges = 32" before `sol2-last` L4 (the count "5 free edges" itself is fine from `sol2-free` L2).
- Variant answer 16 must not appear before `variant-answer` L3. (Choice A is also 16: in the variant, show no choice row.)
- In the hook, show NO choice values; "50" is only the guess line, not a choice.
- Colours: red edge `#ef4343` (stroke 14), uncolored edge grey `#c8ccd2` (stroke 9), trap red `#ef4343` for trap cards (use a red
  ✗ stamp, not the edge colour alone, so trap cards read differently from red edges), correct `#21c45d`, "free" edges outlined
  in primary `#0cc281` glow, "forced" tag in secondary purple `#7b61ff`.
- Corner parity badge: a small circle at a corner showing its red count ("0", "2" in green; "1", "3" in red with ✗). Use it wherever the
  narration checks corners.
- Keep the stage above y ≈ 860; math ≥ 48 px; rows end before x ≈ 1880.

## The cube figure (shared helper, use everywhere)
Oblique wireframe, all 12 edges drawn solid (no dashed hidden edges: every edge can be red). Left stage:
`P(x, y, z) = (420 + 320x + 150y, 760 − 110y − 320z)`, x: left 0 / right 1, y: front 0 / back 1, z: bottom 0 / top 1.
Corners: (0,0,0)=(420,760) (1,0,0)=(740,760) (0,1,0)=(570,650) (1,1,0)=(890,650) (0,0,1)=(420,440) (1,0,1)=(740,440)
(0,1,1)=(570,330) (1,1,1)=(890,330). Checked: no two corners coincide, no edge passes through a corner; the two crossings
(back-bottom edge × front-right vertical at (740,650), back-left vertical × front-top edge at (570,440)) are plain wireframe crossings,
draw corner dots (r 12) only at real corners so crossings never look like corners. For a smaller copy (tiles, ×n slides) scale about the
cube centre. Names used in the script: "front/back/left/right/top/bottom" match this view (front = the big square at lower left).
Edges: top edges = the 4 at z=1; verticals = the 4 joining z=0 to z=1; bottom edges = the 4 at z=0
("front bottom edge" = (0,0,0)–(1,0,0); "left" bottom = (0,0,0)–(0,1,0); "back" = (0,1,0)–(1,1,0); "right" = (1,0,0)–(1,1,0)).
Right half (x 1000–1880) = text / equation panel.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Cube on screen from frame 0, with a valid red pattern already on it (the top face loop) and
green "2"/"0" badges at the corners. L0: badges pop in corner by corner. L1: two big chips on the right "More than 50?" / "Fewer?"
with a "Guess now!" pill. No choices, no answer.

**question**: full question card on the right by ~8 s (prompt text, KaTeX numbers), cube left, all edges grey. L0 "Hi, I'm Vantee."
(shared name line). L1: the 12 edges flash once in turn with a small "12" counter (counter ≠ choice). L2: zoom ring on one corner, its
3 edges pulse. L4/L5: choice row A 16 · B 32 · C 64 · D 128 · E 4096, each chip highlights as read (neutral colours).

**asked**: one corner enlarged in an inset (3 edges): L0 shows the two allowed states side by side: 0 red → green "0 ✓", 2 red →
green "2 ✓". L1 shows 1 red → red "1 ✗" and 3 red → red "3 ✗".

**try1** (pause, hold 5, `<Countdown seconds={5}>`): question card + choice row + cube still visible.

**sol1-loops** (chapter "Solution 1: red loops"). Start from a valid pattern: the 8-loop of the `sol2` example below (it is a single loop).
L1: a moving dot walks along the red edges, pausing at each corner where the "one way out" red edge pulses. L2: the walker returns to
its start; the whole loop glows ("closed loop" label). L3: label "≤ 2 red per corner → ≤ 8 red edges" (show 8 × 2 ÷ 2 = 8 as a small
row). L4: checkerboard the corners: light corners = those with x+y+z even, dark = odd; the walker steps light → dark → light; label
"even number of edges per loop". So loops have 4, 6 or 8 edges.

**sol1-four**: L0: grey cube, chip "0 red edges: 1". L1: the top face loop red on the big cube; then (faces share edges, so no ghost
trail on one cube) 6 small cube tiles appear one by one in a 3×2 grid on the right, each with a different face loop red, counter "×6",
chip "4 red edges: 6".

**sol1-six**: big cube left. L0: label "6 red edges, skips 2 corners". L1: example: skipped corners (0,0,0) and (1,0,0) marked with
hollow grey rings; the red loop = outline of the top + back faces (the two faces that avoid both skipped corners):
red = (0,0,1)–(1,0,1), (0,0,1)–(0,1,1), (1,0,1)–(1,1,1), (0,1,0)–(0,1,1), (1,1,0)–(1,1,1), (0,1,0)–(1,1,0)
(the shared edge (0,1,1)–(1,1,1) stays grey); lightly tint the two faces. L2: the skipped edge (0,0,0)–(1,0,0) highlighted, then
"12 edges → 12 ways" with 12 mini cubes or a ×12 counter, chip "6 red, around 2 faces: 12". L3: skipped (0,0,0) and (1,1,1)
(opposite, rings + a faint dashed space diagonal); red zig-zag = (1,0,0)–(1,0,1), (1,0,1)–(0,0,1), (0,0,1)–(0,1,1), (0,1,1)–(0,1,0),
(0,1,0)–(1,1,0), (1,1,0)–(1,0,0); chip "6 red, zig-zag: 4" (4 space diagonals, a ×4 counter). L4: try skipping (0,0,0) and (1,1,0)
(across the bottom face): corner (1,0,0) has only its vertical edge left (its two bottom edges lead to skipped corners): red "1 ✗"
badge on it.

**sol1-eight**: L0: the U loop: middle = bottom face, sides front + back; tint those 3 faces; red = bottom ⊕ front ⊕ back =
(0,0,0)–(0,1,0), (1,0,0)–(1,1,0), (0,0,0)–(0,0,1), (1,0,0)–(1,0,1), (0,0,1)–(1,0,1), (0,1,0)–(0,1,1), (1,1,0)–(1,1,1), (0,1,1)–(1,1,1).
L1: switch the tint to the other 3 faces (top, left, right): same red loop, label "same loop, 2 U shapes". L2: row "6 middle faces × 2
bends = 12 U shapes". L3: row "12 ÷ 2 = 6", chip "8 red, one loop: 6". L4: top + bottom faces red, then left+right, front+back
(3 pairs), chip "8 red, two squares: 3".

**sol1-total**: the six chips line up as a sum row: 1 + 6 + 12 + 4 + 6 + 3 (L0). L1: "= 32", green, choice B badge (chime at line end).

**sol2-free** (chapter "Solution 2: free and forced"). Fresh grey cube. L1: the 4 top edges and the front bottom edge get a green "free"
glow. L2: label "5 free edges"; example: red = top front (0,0,1)–(1,0,1), top back (0,1,1)–(1,1,1), top left (0,0,1)–(0,1,1), and the front
bottom edge (0,0,0)–(1,0,0); top right (1,0,1)–(1,1,1) stays grey.

**sol2-forced**: L0/L1: at each top corner its count badge appears from the two top edges: front-left top "2" → vertical stays grey;
front-right top "1" → vertical (1,0,0)–(1,0,1) turns red (purple "forced" tag); back-left top "2" → grey; back-right top "1" → vertical
(1,1,0)–(1,1,1) red. L2: bottom front-left corner: front (red) + vertical (grey) = 1 → left bottom edge (0,0,0)–(0,1,0) turns red.
L3: back-left: left (red) + vertical (grey) = 1 → back bottom edge (0,1,0)–(1,1,0) red; back-right: back (red) + vertical (red) = 2 →
right bottom edge (1,0,0)–(1,1,0) stays grey. Number the forced edges ①–⑦ in purple in the order they are settled (4 verticals, then
left, back, right).

**sol2-last**: L0: front-right bottom corner (1,0,0) ringed with a "?". L1: every red edge shows 2 small dots at its ends; row
"red ends = 2 × red edges → even". L2: badges at all 8 corners: seven green, the last one turns green "2" (front + vertical). L3: row
"each free choice → exactly 1 coloring". L4: row "2 × 2 × 2 × 2 × 2 = 2⁵ = 32" (chime at line end). L5: small takeaway card
"free first, then forced".

**traps** (chapter "Common traps"), trap cards on the right, cube left as needed:
- L0/L1 card A: "12 − 8 = 4 free → 2⁴ = 16 ✗" then subline "the last corner checks itself → only 7 forced, 12 − 7 = 5".
- L2/L3 card C: on the cube flip the edges of top face then of front face: the shared edge (0,0,1)–(1,0,1) flips twice → grey; result
  = loop around 2 faces. Row "6 faces → 2⁶ = 64 ✗"; L3: all six faces flip → every edge flips twice → blank cube; row "each pattern
  twice: 64 ÷ 2 = 32".
- L4 card D: "2⁷ = 128 ✗": the 7 forced edges (4 verticals + left, back, right bottom edges) all red: the four top corners get red "1 ✗"
  badges.
- L5 card E: "2¹² = 4096 ✗ no rule".

**variant** (chapter "Your turn: a variant"): triangular prism, centre stage: bottom triangle (1220,760), (1620,760), (1470,640); top =
same points 300 px higher: (1220,460), (1620,460), (1470,340). (Or place it left with the same shape.) L0: labels "6 corners, 9 edges,
3 at each". L1: question card "even red at every corner: how many ways?" (no choices).

**try2** (pause, hold 5, `<Countdown seconds={5}>`): prism + question visible.

**variant-answer**: L0: top 3 edges + bottom edge (1220,760)–(1620,760) glow green "free". L1: 3 uprights tagged purple ①②③, then the
other two bottom edges ④⑤. L2: the last bottom corner gets its green badge. L3: row "4 free → 2⁴ = 16" (chime at line end).

**recap** (chapter "Recap"): L0 card "Free edges first, the odd-or-even rule forces the rest." L1: cube with 5 green free edges + 7 purple
forced edges, row "12 = 5 free + 7 forced → 2⁵". L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "More Than 50?" at 96 px (3 words; "50" in red). Figure: the big cube (same projection, scaled up) with
the zig-zag 6-loop in red and the other edges grey, green "2"/"0" badges on the corners. No answer, no choices, no count of patterns.
