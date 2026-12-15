# Builder brief: 2026-12-15-tetrahedra-in-27-dots

Question `amc_practice_amc10_geometry_template:c2-031`: the 27 points (x, y, z), each coordinate 0, 1 or 2. How many regular tetrahedra have all four vertices among them?
Choices A 2, B 16, **C 18**, D 20, E 24. Answer **C = 18** (8 little cubes × 2 + big cube × 2). `verify.py` brute-forces all C(27,4) quadruples and asserts every claim below (~15 s).
54 narration lines. Hook: **real-world setup** (climbing frame with 27 joints). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
App-first: `"mp4": "pending"` in meta.json. Do NOT render video.mp4 (user: no mp4 yet, vnt app only).
Title: "27 Points, How Many Regular Tetrahedra? | AMC 10 Geometry". **Thumb hook: "Think It's 16?"** (trap B; shares no word with the title).

## The figure (one formula everywhere)
Oblique projection, z up, y = depth: `X = 560 + 210x + 95y`, `Y = 760 − 210z − 60y` (x, y, z ∈ {0,1,2}; scale/shift freely for a left-half layout, keep the shape).
Bounds X 560–1170, Y 220–760. Min dot spacing on screen > 60 px; verify.py checks that NO marked dot falls on (within 12 px of) any drawn tetrahedron edge on screen,
except dots that really lie on the edge in 3D: each edge of the two BIG tetrahedra passes through a face-centre dot (e.g. (0,0,0)–(2,2,0) through (1,1,0)). That is true, so it may show.
- Dots: radius ~11, back layer (y = 2) a bit lighter. Grid lines (the "frame" bars) thin light grey, drawn only in intro/question; afterwards dots only, plus cube outlines when used.
- Little cube at the origin, corners (0/1)^3. Its two tetrahedra:
  - **green #0cc281** "even": (0,0,0), (1,1,0), (1,0,1), (0,1,1)
  - **purple #7b61ff** "odd": (1,0,0), (0,1,0), (0,0,1), (1,1,1)
- Big cube corners (0/2)^3. Big tetrahedra: (0,0,0), (2,2,0), (2,0,2), (0,2,2) and (2,0,0), (0,2,0), (0,0,2), (2,2,2).
- Checkerboard colour (sol2 only): x+y+z even = teal `#0ea5a4`-ish, odd = amber `#f59e0b`. Do NOT use red for a colour class (red = traps). Note: ALL 8 big-cube corners are "even".

## Global rules
- Line numbers are 0-based (`at(scene, i)`). Outside the choices row, never show "18" before sol1 line 8 (and there only as "18?"); the Answer badge "C · 18" + chime lands at the END of sol2-cut line 9.
- Never show "10" before variant-answer line 3. Never animate a tetrahedron sliding through non-grid positions: step cube to cube (ghost + ×n counter).
- Do NOT claim or show "no equilateral triangle with edge √6": such triangles exist (8 of them). The pigeonhole kill of 6 and 12 is about FOUR corners.
- Equations/lists live in a right panel (x ≥ 1250 when the figure is at its default spot; or move the figure left). Stage above y ≈ 860. Math ≥ 48 px.

## Scenes
- **intro** (figure from frame 0): climbing frame = the 27 dots joined by grid-line bars (light grey poles), slight 3D. Line 0: joints pulse once, counter "27". Line 1: four joints
  light up green (the green little tetrahedron), its 6 edges draw in with matching tick marks (they really are equal), and a "?" chip "how many ways?".
- **question**: line 0 name line. Line 1–2: card "27 points (x, y, z), each of x, y, z ∈ {0, 1, 2}" with axes arrows x, y, z labelled at the grid; line 3: "How many regular tetrahedra have all 4 vertices among them?"; line 4: choices row A 2 · B 16 · C 18 · D 20 · E 24 (each chip lights as read).
- **asked**: line 0: a standalone regular tetrahedron icon, its 4 faces tinted as "4 equal triangles". Line 1: all 6 edges flash in turn, label "all 6 edges equal" = our test.
- **try1**: PauseCard, Countdown 5, question + grid still visible.
- **sol1** (chapter "Solution 1: look inside cubes"): line 0: little cube at origin outlined, other dots faded, its 8 corners bright. Line 1: pick (0,0,0) (pop), then the three face-diagonal corners (1,1,0), (1,0,1), (0,1,1) one by one, each with a dashed face diagonal from (0,0,0) on its face (bottom, front, left face shaded lightly).
  Line 2: join all four (green); each of the 6 edges gets its face tinted briefly: one edge per face, 6 faces. Line 3: tick marks on all 6 edges, label "regular!". Line 4: the purple tetrahedron draws on the other 4 corners; chip "2 per cube".
  Line 5: slide the cube outline (with its 2 tetrahedra faint) through the 8 little cubes, step by step, ghosts left behind, counter ×1…×8. Line 6: row "8 × 2 = 16". Line 7: the big cube outline (0/2)^3 draws, its two big tetrahedra (green, purple) draw; row "+ 2". Line 8: row "16 + 2 = 18?" with the "?" in amber, plus a wobbling "tilted?" chip. No tilted shape drawn.
- **sol2-lengths** (chapter "Solution 2: check every edge length"): line 1: two sample dots, e.g. (0,0,0) and (2,1,0), with Δx = 2, Δy = 1, Δz = 0 arrows. Line 2: "0² = 0, 1² = 1, 2² = 4" and "d² = □ + □ + □".
  Line 3: nine chips, each with its sum: 1 = 1+0+0, 2 = 1+1+0, 3 = 1+1+1, 4 = 4+0+0, 5 = 4+1+0, 6 = 4+1+1, 8 = 4+4+0, 9 = 4+4+1, 12 = 4+4+4. Line 4: recolour all 27 dots teal/amber by x+y+z parity (label "x+y+z even / odd").
  Line 5: "odd² = odd, even² = even" (0→0, 1→1, 2→4). Line 6: example pair of different colours, e.g. (0,0,0)–(1,0,0): d² = 1 odd; same colours (0,0,0)–(1,1,0): d² = 2 even. Line 7: a triangle of 3 dots, two share a colour → that edge glows "even".
  Line 8: cross out odd chips 1, 3, 5, 9 (grey strike); 2, 4, 6, 8, 12 stay.
- **sol2-cut**: line 0: chip 4 = 4+0+0; from corner (0,0,0) arrows to (2,0,0), (0,2,0), (0,0,2). Line 1: dashed line between two of them, label "d² = 8, not 4"; strike 4. Line 2: chips 6 = 4+1+1 and 12 = 4+4+4, the "no 0" fact highlighted (every part non-zero).
  Line 3: x number line with slots 0, 1, 2 and four corner tokens trying to sit in different slots: the 4th has no slot (bounce, red ✗); strike 6 and 12. Line 4: chip 2 = 1+1+0. Line 5: a little cube outline appears around 4 green corners ("each coordinate: two neighbouring values").
  Line 6: in that cube, its 4 teal and 4 amber corners → the green and purple tetrahedra (colour groups) "2 per cube" ✓. Line 7: chip 8 = 4+4+0. Line 8: layer-1 dots fade, the 8 big-cube corners light. Line 9: two big tetrahedra; row "16 + 2 = 18", Answer badge C · 18 at the line end (chime at the end).
  Line 10: tip card "Pick it when: you must be sure nothing tilted hides".
- **traps** (chapter "Common traps"): one red card per line. A: "2 = big cube only" (2 big tetrahedra shown). B: "16 = little cubes only (8 × 2)". D: "20 = 18 + 2 extra?" with the edge-length chips 2 ✓ 8 ✓, all others struck: "no others".
  E (lines 3–4): the big cube's 8 corners each spawn one big tetrahedron (step through corners, ×8 counter): "16 + 8 = 24"; then the 8 starts group into 2 tetrahedra, 4 corners each: "8 ÷ 4 = 2".
- **variant** (chapter "Your turn: remove the center"): grid with the centre dot (1,1,1) removed (dashed empty ring at its spot). Line 0 shows "(1, 1, 1) removed"; line 1 "How many regular tetrahedra now?". No choices.
- **try2**: PauseCard, Countdown 5, variant grid visible.
- **variant-answer** (chapter "No center: the answer"): line 0: the 8 little-cube outlines flash in turn, each sharing the centre corner (the empty ring). Line 1: in one little cube, the tetrahedron through (1,1,1) (in the origin cube that is the purple one) gets a red ✗; the other (green) stays; then "×8 lost".
  Line 2: "16 − 8 = 8". Line 3: big tetrahedra (only 0s and 2s) untouched; "8 + 2 = 10" with the Answer badge 10 (chime at line end).
- **recap** (chapter "Recap"): line 0: little cube + big cube, each with its two alternate-corner tetrahedra. Line 1: "count cubes × 2" and "check edge lengths". Line 2: SignOff "See you at the next one!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's **16**?" (96 px, "16" in red #ef4343). Figure: the 27-dot 3×3×3 grid big on the right half (same projection), the green little tetrahedron at the origin cube drawn bold and the purple one faint; no 18, no choice row, no captions.

## Meta
`videos/2026-12-15-tetrahedra-in-27-dots/meta.json` written; replace the line "CHAPTERS" with the tts.py chapter lines. Title runner-up: "27 Dots: How Many Perfect Pyramids?" (kid-friendly but misses the search term "regular tetrahedra").
