# Build brief: 2026-11-29-cube-crossed-holes

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-922` (difficulty 5). Answer **120** (choice C,
index 2). Variant (6 × 6 × 6 cube, 2 × 2 holes through the middle both ways) answer **272**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A \(4\) by \(4\) by \(4\) cube is made of unit cubes. A \(2\) by \(2\) square
hole is cut straight through the middle from front to back, and another from left to right. What is the total surface
area of the new solid, inside and out?"
Choices (in this order): (A) 96, (B) 112, (C) 120, (D) 128, (E) 144. The bank has no figure: draw it (below).

Hook pattern: **guess-first question** ("Drill two square tunnels through a cube so they cross. Does the surface grow or
shrink?"). No size claim, no method, rules out no choice (all choices are ≥ 96; "grow" is answered in sol1-total L4).
The full question card AND the choice row must be on screen by ~8 s (question L2–L4; put the choice row up with L2's card,
or at the latest as L4 starts if L1+L2+L3 end before 8 s — check the timeline; if L4 starts after 8 s, show the row on L3).

## Geometry and the figure
Axes: x = left→right, y = front→back, z = up. Cube [0,4]³. Hole 1 (front→back): x ∈ [1,3], z ∈ [1,3], all y. Hole 2
(left→right): y ∈ [1,3], z ∈ [1,3], all x. They cross in the central room [1,3]³. Removed: 16 + 16 − 8 = 24 unit cubes.
Isometric helper (u = 75, use one function everywhere):
`iso(x,y,z) = [700 + 0.866*u*(x+y), 580 + 0.5*u*(x−y) − u*z]`.
Visible faces: top (z = 4), front (y = 0), right (x = 4). Key points: front face (0,0,0)(700,580) (4,0,0)(960,730)
(4,0,4)(960,430) (0,0,4)(700,280); right face adds (4,4,0)(1220,580) (4,4,4)(1220,280); top back corner (0,4,4)(960,130).
Front opening: (1,0,1)(765,542) (3,0,1)(895,618) (3,0,3)(895,468) (1,0,3)(765,392). Right-face opening:
(4,1,1)(1025,618) (4,3,1)(1155,542) (4,3,3)(1155,392) (4,1,3)(1025,468).
Draw the unit grid lines faintly on the three visible faces (minus the openings), openings dark (tunnel interior in a
darker tint, with the inner walls visible through the opening). Labels: "4" on three edges, "2" on the front opening's
bottom and side. Scale: the answer is an area, not a length, so true proportions are fine (verify.py notes it); the only
numbers on the figure before the pause are 4 and 2.
Isometric note: (4,0,4) and (0,4,0) project to the same point. The hidden back-bottom corner is never drawn, so no false
coincidence appears; don't draw hidden edges.

## Global rules
- Never show 120, a ✓ on the 120 chip, "80 + 32 + 8", or the totals 56 / 64 before sol1-total L3 ("One hundred twenty!").
- Before the pause (intro, question, asked, try1): no areas at all except the choice chips. No 96 tag on the plain cube,
  no 16 / 80 / 32 / 8, no "minus the openings", no slices or pillars.
- Never show the variant's 272 (or 200, 64, 8 totals) before variant-answer L1/L3/L5 as spoken.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use "×", "+", "−".
- Reveal lines get their own line: sol1-total L3 ("One hundred twenty!") and variant-answer L5 ("Two hundred
  seventy-two!"). The lead-in lines (sol1-total L2, variant-answer L4) end with `<short pause>`; the number appears ON the
  reveal line with the one strong motion beat + chime at the end of the reveal line.
- Trap cards red `#ef4343`; the correct answer green `#21c45d`. Outside faces: primary `#0cc281` tint; tunnel walls:
  secondary `#7b61ff` tint; crossing room floor/ceiling: amber.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the plain 4×4×4 cube (iso figure, with grid), center-left. On "Drill two square tunnels", the front opening and
then the right-face opening cut in (dark squares sink in). A small "Grow or shrink?" pill on "Does the surface grow or
shrink?". No number labels yet ("two" = the two openings you see cut in).

### question, 4 lines
Cube moves left (scale ~0.8), prompt card on the right.
- L1 ("Hi, I'm Vantee."): card appears (full prompt text). L2: highlight "4 by 4 by 4" + cube edge labels 4.
- L3: highlight "2 by 2 … front to back" and "another from left to right"; labels 2 on the front opening; a faint arrow
  through each hole (front→back, left→right).
- L4: highlight "inside and out"; choice chips A–E slide in, one per value as said: 96, 112, 120, 128, 144.

### asked, 2 lines
- L1: the outside faces flash green, then the tunnel walls flash purple (seen through the openings). Tag "every unit
  square: outside + tunnel walls". No numbers.
- L2: cut-away / x-ray view: the two tunnels drawn as translucent purple bars, meeting in an amber central room. Tag
  "they meet in the middle". No numbers.

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, the prompt card + choice chips still visible.

### sol1-outside (chapter "Solution 1: outside, then inside"), 3 lines
- L1: plain cube ghost; one face highlighted with its 4×4 grid, row `4 × 4 = 16`. Numbers: 6, 4, 16.
- L2: row `6 × 16 = 96`. Numbers: 6, 16, 96.
- L3: the four side faces (front, back, left, right) each show their 2×2 opening in red, `4 × 4 = 16` (four openings of
  four), then `96 − 16 = 80` in green. Note top and bottom have no opening. Numbers: 4, 2, 16, 96, 80.

### sol1-tunnels, 5 lines
Cut-away view of the front tunnel (front wall of the cube removed or translucent).
- L1: the 2×2 cross-section square at the front opening with its four sides labelled 2, row `2 + 2 + 2 + 2 = 8`.
  Numbers: 2, 8.
- L2: one unit-long ring of wall (floor, ceiling, two sides: 8 unit squares) lights up purple. Numbers: 8.
- L3: the four arms (front, back, left, right; each 1 unit long, from an outside face to the room) light up one after
  another with a "×4" counter, row `4 × 8 = 32`. Numbers: 1, 4, 8, 32.
- L4: the central room [1,3]³ in amber, its four side openings drawn as dashed outlines with arrows into the arms
  ("open"). Numbers: 4.
- L5: the room's floor and ceiling (2×2 each) fill amber, row `4 + 4 = 8`. Numbers: 2, 4, 8.

### sol1-total, 4 lines
- L1: three tiles: green "80 outside", purple "32 arms", amber "8 middle", joined with "+". Numbers: 80, 32, 8.
- L2: "= ?" waits (lead-in, nothing new).
- L3: "= 120" in green, the 120 chip (C) turns green with ✓. Strong beat + chime at line end. Numbers: 120.
- L4: small row `96 → 120` with an up arrow ("grew"). Numbers: 96, 120.

### sol2 (chapter "Solution 2: slabs and pillars"), 10 lines
Exploded view: the solid split into 4 horizontal layers (z = 0..1 .. 3..4), pulled apart vertically.
- L1: slice lines appear, layers separate. Numbers: 4.
- L2: bottom and top layers (4×4 full slabs) in green. No numbers.
- L3: the two middle layers: each a 4×4 square with a plus-shaped hole; only the 4 corner unit squares remain. Numbers: 2, 4.
- L4: re-stack into the "table" picture: bottom slab, 4 corner pillars (each 2 cubes tall), top slab, slightly
  separated so the gaps read. Numbers: 2, 4.
- L5: arrows up/down; top face (16) and bottom face (16) highlighted. Numbers: 16.
- L6: the inner floor and ceiling: 4×4 with the 4 pillar spots crossed out: `16 − 4 = 12` each; row
  `16 + 16 + 12 + 12 = 56`. Numbers: 16, 4, 12, 56.
- L7: slab rims: each 16 around × 1 tall → 16; `2 × 16 = 32`. Numbers: 16, 32 (and "1 tall" is a word, no new number).
- L8: one pillar: 4 sides of 1×2 = 2 squares: `4 × 2 = 8`; four pillars `4 × 8 = 32`. Numbers: 4, 2, 8, 32.
- L9: `56 + 32 + 32 = 120`, "Same answer!" badge. Numbers: 56, 32, 120.
- L10: "When to use it" pill: "holes cross → slice into simple blocks". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card at a time headed by the choice letter + value; others dimmed.
- L1 (A 96): plain cube, both holes ghosted out. Numbers: 96.
- L2 (B 112): `80 + 32 = 112`, only one tunnel lit. Numbers: 112, 80, 32.
- L3: each tunnel full length: `4 × 8 = 32` beside it; both: `32 + 32 = 64`. (Say only 32 and 64; show `2 × 32 = 64`.)
  Numbers: 32, 64.
- L4 (E 144): `80 + 64 = 144`, then the central room flashes red, both tunnels overlapping in it ("counted too much").
  Numbers: 80, 64, 144.
- L5 (D 128): the room's 4 open sides (2×2 each) drawn red dashed, `144 − 16 = 128` (strike the row only at L6's end:
  the subtraction is right, the result is incomplete). Numbers: 16, 128.
- L6: floor + ceiling flash twice ("counted twice"), `128 − 8 = 120` in green. Numbers: 8, 120.
(Each tunnel's middle section has floor, ceiling and 2 sides, 4 squares each: open sides 2 × 4 × 2 tunnels = 16; floor +
ceiling 8 counted by both tunnels. All checked in verify.py.)

### variant (chapter "Your turn: a bigger cube"), 2 lines
Iso 6×6×6 cube (use u = 50 with the same helper, re-centered) with the two 2×2 holes through the middle (x, y ∈ [2,4],
z ∈ [2,4]). L1: labels 6; L2: labels 2 on the openings, "Total surface area?". Numbers: 6, 2. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Bigger cube: the answer"), 5 lines
- L1: `6 × 36 = 216`, `4 × 4 = 16`, `216 − 16 = 200`. Numbers: 6, 36, 216, 4, 200.
- L2: one arm (2 units long) lit: `2 × 8 = 16`. Numbers: 2, 8, 16.
- L3: `4 × 16 = 64`; room floor + ceiling `4 + 4 = 8`. Numbers: 4, 64, 8.
- L4: `200 + 64 + 8 = ?` (lead-in). Numbers: 200, 64, 8.
- L5: "= 272" green badge, chime at line end. Numbers: 272.

### recap (chapter "Recap"), 3 lines
- L1: card "Where tunnels cross: open sides vanish, floor and ceiling count once" with the amber room picture. No numbers.
- L2: three-step strip "outside (with openings) → tunnel arms → crossing room". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy building!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Grow or Shrink?"**. Figure: the iso 4×4×4 cube big with both dark 2×2 openings
(front + right) and a faint drill arrow into each. Never 120, no choice row, no area numbers.

## Title / thumb pairs (picked #1)
1. "Two Tunnels Cross a Cube: Surface Area? | AMC 8 Geometry" (56) + "Grow or Shrink?"  ← picked
2. "Holes Through a Cube: More Surface or Less? | AMC 8 Geometry" (60) + "Inside and Out?"
3. "Drill Two Holes in a Cube: New Surface Area? | AMC 8 Geometry" (61, too long) + "Count Every Wall"
4. "A Cube With Crossing Holes: Total Surface Area | AMC 8 Geometry" (63, too long) + "Where They Cross?"
5. "Two Square Holes, One Cube: Surface Area? | AMC 8 Geometry" (58) + "Inside Walls Too?"
#1 beats #2: it carries the search words "cube" + "surface area" and the hook "tunnels cross" names the twist; #2's
"more or less" would duplicate the thumb's promise. Query test: "AMC 8 surface area cube with holes", "cube with tunnel
surface area": cube / surface area / holes / tunnels are all in the title or description lines 1–3.

## meta.json (videos/2026-11-29-cube-crossed-holes/meta.json): written by the solver; the builder adds chapters.
