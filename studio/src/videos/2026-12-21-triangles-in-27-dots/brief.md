# Builder brief: 2026-12-21-triangles-in-27-dots

Question `amc_practice_amc10_geometry_template:c2-030`: the 27 points (x, y, z), each coordinate 0, 1 or 2. How many equilateral triangles have all three vertices among them?
Choices A 64, B 72, **C 80**, D 88, E 96. Answer **C = 80** = 64 (side √2, corner cuts of the 8 little cubes) + 8 (side 2√2, corner cuts of the big cube) + 8 (side √6, tilted, in the 4 hexagon slices).
`verify.py` brute-forces all C(27,3) triples and asserts every claim below plus the screen projection (runs in < 1 s).
60 narration lines. Hook: **which is bigger / guess first** ("more tiny ones, or more big ones?", paid off in sol1-hex line 6: 64 tiny vs 16 big).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
App-first: `"mp4": "pending"` in meta.json. Do NOT render video.mp4.
Title: "27 Dots, How Many Equilateral Triangles? | AMC 10 Geometry". **Thumb hook: "Think It's 72?"** (trap B; shares no key word with the title).
Sister video: `2026-12-15-tetrahedra-in-27-dots` (same 27-dot grid, regular tetrahedra). Copy (don't import) its 3D helpers (`mk`, `P`, dot drawing, parity colours) into this folder; same look is fine, but this video's new beat is the hexagon slice.

## The figure (one formula everywhere)
Oblique projection, z up, y = depth: `X = 560 + 210x + 95y`, `Y = 760 − 210z − 60y` (scale/shift freely for a left-half layout, keep the shape). Bounds X 560–1170, Y 220–760.
verify.py checks: all 27 dots > 60 px apart on screen; the 4 triangles named below that are drawn in 3D have NO dot falling on their edges on screen.
**Warning:** 8 other side-√6 triangles DO pass over unrelated dots in this projection (list: `false_hits` in verify.py). Never draw all 8 tilted triangles at once in the 3D view, and never draw a tilted triangle other than the two listed here in 3D.
Never use an isometric view straight down a long diagonal: (0,0,0), (1,1,1), (2,2,2) would coincide.
- Dots radius ~11, back layer (y = 2) a bit lighter. Light grey grid lines only in intro/question; afterwards dots only, plus cube outlines when used.
- Colours: small corner cuts (side √2) **green #0cc281**; big corner cuts (side 2√2) **blue-ish / navy**; tilted (side √6) **purple #7b61ff**. Red #ef4343 only for traps / ✗.
- Triangles drawn in 3D (all checked):
  - small corner cut at corner (0,0,0) of the origin cube: (1,0,0), (0,1,0), (0,0,1)
  - big corner cut at (0,0,0): (2,0,0), (0,2,0), (0,0,2)
  - hexagon slice x + y + z = 3 (6 dots + centre (1,1,1)). Hexagon order around the centre: (0,1,2), (1,0,2), (2,0,1), (2,1,0), (1,2,0), (0,2,1).
    Tilted triangle 1 (purple): (0,1,2), (2,0,1), (1,2,0). Tilted triangle 2 (purple, lighter): (1,0,2), (2,1,0), (0,2,1).
  - Screen positions (default scale): (0,1,2) 655,280 · (1,0,2) 770,340 · (2,0,1) 980,550 · (2,1,0) 1075,700 · (1,2,0) 960,640 · (0,2,1) 750,430 · centre 865,490.
- The slice looks squashed in the oblique view, so ALSO show it face-on in a right-panel inset: a true regular hexagon (circumradius ~170) with the centre dot, the 6 dots in the order above (matching colours / a soft number badge, labels ≥ 48 px if any), and the two purple triangles. That inset is where "regular hexagon" and "every other dot" are seen.

## Global rules
- Line numbers are 0-based (`at(scene, i)`). Outside the choices row: never show "80" before sol1-hex line 5 (Answer badge "C · 80" + chime at the END of that line). Never show "72" as a total before sol1 line 6 (it appears there as "64 + 8 = 72", then gets a "?" / "not done" mark on line 7).
- Never draw a √6 (tilted) triangle before sol1-hex line 2. Never show "16 big" before sol1-hex line 6. Never show "48" before variant-answer line 3.
- Counting copies: step the little-cube outline cube to cube (ghost + ×n counter), never tween through non-grid positions. Same for corner-cut triangles inside one cube: one corner at a time, ×1…×8.
- Equations/lists in a right panel (x ≥ 1250 at the default figure spot, or move the figure left). Stage above y ≈ 860. Math ≥ 48 px. Use \sqrt{2}, \sqrt{6}, 2\sqrt{2} on screen when the voice says root two / root six / two root two.
- Do NOT say/show "a triangle with side √6 can't exist" anywhere: they exist (8). Side² 4 and 12 are the impossible ones.

## Scenes
- **intro** (figure from frame 0): 3×3×3 dots with light grid lines. Line 0: dots pulse once, counter "27"; one tiny green triangle (the small corner cut) flashes in. Line 1: two chips side by side, "tiny?" (with the green triangle icon) vs "big?" (with a bigger outline icon), a "?" between them, slight wobble. No counts.
- **question**: line 0 name line. Lines 1–2: card "27 points (x, y, z), each of x, y, z ∈ {0, 1, 2}", axis arrows x, y, z at the grid. Line 3: "How many equilateral triangles have all 3 vertices among the points?". Line 4: choices row A 64 · B 72 · C 80 · D 88 · E 96 (each chip lights as read).
- **asked**: line 0: an equilateral triangle icon with tick marks on all 3 sides, then it rotates/tilts in 3D a little; label "3 equal sides · any tilt".
- **try1**: PauseCard, `<Countdown seconds={5}>`, question + grid still visible.
- **sol1** (chapter "Solution 1: cut off corners"): line 0: little cube (0/1)^3 outlined, other dots faded, its 8 corners bright. Line 1: corner (0,0,0) pops; its 3 edge-neighbours (1,0,0), (0,1,0), (0,0,1) light up, edges from (0,0,0) drawn with "1" labels.
  Line 2: join the three neighbours (green); each side lies on a face: shade that face briefly (bottom face z=0 for (1,0,0)–(0,1,0), front face y=0 for (1,0,0)–(0,0,1), left face x=0 for (0,1,0)–(0,0,1)); label each side √2 with tick marks.
  Line 3: the corner (0,0,0) visibly "cut off" (small tetrahedron tinted, triangle as the cut); then the 8 corners one by one each get their triangle (×1…×8 counter; draw only the current one bright, earlier ones as thin faint ghosts); chip "8 per cube".
  Line 4: step the cube outline through the 8 little cubes (ghosts, counter ×1…×8), row "8 × 8 = 64". Line 5: big cube (0/2)^3 outline, its corner (0,0,0) cut: big triangle (2,0,0), (0,2,0), (0,0,2), chip "8 corners → 8".
  Line 6: big triangle side label "2\sqrt{2}", row "64 + 8 = 72". Line 7: "72" gets an amber "?"; chip "tilted?" wobbles. No tilted triangle drawn yet.
- **sol1-hex**: line 0: the long diagonal (0,0,0)–(2,2,2) drawn dashed; the slice plane x+y+z=3 fades in as a translucent purple hexagon through the centre. Line 1: its 6 dots + centre (1,1,1) glow; the face-on inset hexagon appears on the right, "regular hexagon".
  Line 2: every other dot joined: tilted triangle 1 draws (3D and inset), then triangle 2. Line 3: side label \sqrt{6}; size bar: \sqrt{2} < \sqrt{6} < 2\sqrt{2} (≈ 1.41 < 2.45 < 2.83 small grey).
  Line 4: the 4 long diagonals: 4 mini cubes (small, top or right) each with a DIFFERENT long diagonal dashed and its slice as a translucent hexagon only (no triangle edges in the minis), counter "4 slices × 2 = 8". Line 5: row "64 + 8 + 8 = 80", Answer badge "C · 80" + chime at line END.
  Line 6: back to the hook chips: "tiny: 64" vs "big: 8 + 8 = 16", tiny chip grows, "tiny wins!".
- **sol2-lengths** (chapter "Solution 2: check every side length"): line 1: sample pair (0,0,0) and (2,1,0) with Δx = 2, Δy = 1, Δz = 0 arrows; "0² = 0, 1² = 1, 2² = 4". Line 2: nine chips with their sums: 1 = 1+0+0, 2 = 1+1+0, 3 = 1+1+1, 4 = 4+0+0, 5 = 4+1+0, 6 = 4+1+1, 8 = 4+4+0, 9 = 4+4+1, 12 = 4+4+4.
  Line 3: recolour the 27 dots teal/amber by parity of x+y+z (label "x+y+z even / odd"; NOT red). Line 4: "odd² = odd, even² = even"; example (0,0,0)–(1,0,0) colours differ, d² = 1 odd; (0,0,0)–(1,1,0) same colour, d² = 2 even.
  Line 5: three dots of a triangle, two share a colour, that side glows "even". Line 6: strike odd chips 1, 3, 5, 9 (grey strike); 2, 4, 6, 8, 12 remain.
- **sol2-cases**: line 0: chip 12 = 4+4+4, "every coordinate jumps 2". Line 1: x number line with slots 0, 1, 2; three tokens can't be pairwise 2 apart (3rd token bounces, red ✗); strike 12.
  Line 2: chip 4 = 4+0+0: from (0,0,0) arrows to (2,0,0) and (0,2,0); dashed segment between them labelled "\sqrt{8}, not 2"; strike 4.
  Line 3: chip 2 = 1+1+0: three green dots inside one little cube outline, "each coordinate: two neighbouring values". Line 4: it IS a corner cut (the sol1 triangle reappears), tag "64 ✓".
  Line 5: chip 8 = 4+4+0: a dot with a 1, e.g. (1,0,0): "1 can't jump by 2", so the other corners keep x = 1: the slice x = 1 (3×3 square of dots) highlights. Line 6: in that slice y and z must both jump 2 on every side → "twelve problem" ✗; then only 0/2 dots remain = the 8 big corners, big corner cut reappears, tag "8 ✓".
- **sol2-six**: line 0: chip 6 = 4+1+1, "1, 1, 2 in some order". Line 1: no 0 → x values 0, 1, 2 (slots filled, one each). Line 2: y and z slots likewise; a test corner (1,1,0) with "two ones?".
  Line 3: from (1,1,0) both sides need their 2 in z → both other corners at z = 2, they "match" in z, red ✗. Line 4: the 12 edge-midpoint dots of the big cube glow (one coordinate 1, the others 0 or 2), others faint.
  Line 5: the 4 midpoints with x = 1: (1,0,0), (1,2,0), (1,0,2), (1,2,2) pulse; pick (1,2,0); "4". Line 6: y = 1 candidates with z jumping 0 → 2: (0,1,2) and (2,1,2) pulse; pick (0,1,2); "× 2".
  Line 7: the last corner snaps to (2,0,1) (forced) → this is tilted triangle 1 from the hexagon (purple draws; hexagon ghost flashes); row "4 × 2 = 8 ✓". Line 8: summary rows 2 → 64, 6 → 8, 8 → 8; side² 4 and 12 struck.
- **traps** (chapter "Common traps"): red-edged cards with sums:
  A 64 = "64 only (√2)" · B 72 = "64 + 8 (tilted left out)" · D 88 = "64 + 8 + 16 (one big kind twice)" · E 96 = "64 + 16 + 16 (both big kinds twice)". Correct row for contrast: "64 + 8 + 8 = 80" in green.
- **variant** (chapter "Your turn: remove the corners"): line 0: the 8 big-cube corner dots fade out with a small ✗ each; 19 dots remain; "How many equilateral triangles?".
- **try2**: PauseCard, `<Countdown seconds={5}>`, the 19-dot grid visible.
- **variant-answer** (chapter "No corners: the answer"): line 0: big corner cut struck, "− 8". Line 1: origin little cube: corner (0,0,0) is gone; the 3 corner cuts that used it (cut at (1,0,0), (0,1,0), (0,0,1)) flash red one by one; then "8 corners × 3 = 24". Line 2: tilted triangle 1 (edge midpoints) stays, "+ 8".
  Line 3: rows "64 − 24 = 40", "40 + 8 = 48", answer badge "48" (chime at line end).
- **recap** (chapter "Recap"): line 0: three rows, side length → count: \sqrt{2} → 64 (corner cuts), 2\sqrt{2} → 8, \sqrt{6} → 8 (hexagon slices). Line 1: small figure with green corner cut + purple hexagon triangle. Line 2: SignOff card.

## Thumb (`Thumb` export, `ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook "Think It's **72**?" at 96 px, "72" in red #ef4343. Figure big on the right: the 27 dots in the projection above, green small corner cut (1,0,0), (0,1,0), (0,0,1) and the purple tilted triangle (0,1,2), (2,0,1), (1,2,0) (both checked, no dot on an edge). No answer, no captions, no choices.
