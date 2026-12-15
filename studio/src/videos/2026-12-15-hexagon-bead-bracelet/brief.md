# Builder brief: 2026-12-15-hexagon-bead-bracelet

Question `amc_practice_amc10_counting_template:c1-665` (AMC 10, level 5): paint each corner of a regular hexagon red, blue or
green, neighbors different; paintings equal under turns and flips. Choices A 11, B 13, C 14, D 18, E 66. Answer **13 (B)**.
`verify.py` asserts every number (brute force of all 66 paintings and their 13 groups, the case split 3 + 6 + 4, the odd-corner
count 24 + 36 + 6, every group scoring 12, the per-move kept counts 66/0/6/6/6/0 and 24/24/24/0/0/0, the traps, and the
pentagon variant: 30 paintings, 3 groups).
App-first (`"mp4": "pending"`): build scenes, voice and stills; do NOT render video.mp4.
Hook pattern: real-world setup (bracelet). Sign-off: "See you at the next one!" (`SignOff text="See you at the next one!"`).
Sibling note: `2026-12-15-turn-the-painted-cube` uses the same two methods on cube faces (rotations only); this one is the
flat version with flips, so keep the visuals (hexagon, mirror folds) distinct.
Narration: 60 lines, 18 scenes, 7 chapters. "Line N" below is 0-indexed within its scene (as in `at(scene, N, t)`).

## Title + thumb (chosen)
Title: **Hexagon in 3 Colors: It's Not 14! | AMC 10 Counting** (51 chars). Thumb hook: **"Flipped = Same?"**
Pairs considered: "6 Beads, 3 Colors: It's Not 11!" / "Turn It Too?"; "Hexagon Bracelet: How Many Really Differ?" / "Same Bracelet?";
"Turn or Flip: Same Hexagon?" / "Not 66!"; "Paint a Hexagon: Not 66!" / "Flip It Over?". Winner: names the shape a parent
searches ("hexagon", "colors") and the sharpest trap (14 = turns only, forgets flips), and the thumb hook points straight at the
flip idea without repeating a title word. Runner-up "6 Beads, 3 Colors: It's Not 11!" lost on search words.

## Global rules
- Hexagon figure (pointy-top), center (560, 470), radius 260. Corner index k (0..5) at angle -90° + 60°k (screen, clockwise):
  k0 (560,210) top, k1 (785,340), k2 (785,600), k3 (560,730) bottom, k4 (335,600), k5 (335,340). Stage stays above y 860.
  Right panel x 1000–1880 for rows/cards. On-screen corner labels (when shown) are 1–6 = k0..k5.
- Beads: circles r ≈ 44 at the corners, each with its letter inside (R / B / G, white, 40 px bold) so colour-blind viewers can
  follow. Bead colours: red #e5484d, blue #3a7bf2, green #19a974 (content colours; trap cards still use #ef4343 frames + ✗).
  Hexagon edges: #333 at 6 px. A "bad" edge (two neighbors equal) flashes #ef4343 with a ✗.
- Mini hexagons (galleries): radius 70–90, beads r 16–20 with letters ≥ 24 px is fine for galleries only if a big copy is
  on screen too; any number/label ≥ 48 px.
- Never show 13 as a result before `sol1-total` line 0 (it is fine inside the question's choice row). The running group tally
  (3, then 6, then 4) appears case by case only.
- Never show 156 before `sol2-total` line 0, nor 5.5 before `sol2-score` line 1.
- Never show the variant answer 3 (or the 3 pentagon groups) before `variant-sol` line 2; pause cards show the question only.
- Never animate a painting through a state with equal neighbors except where the line says it fails (sol1-222 lines 6–7,
  sol2-moves lines 1 and 5), and there mark it red with ✗.
- Turns/flips are shown as rigid motions of the whole hexagon (rotate about the center; flips = scaleX/scaleY fold about the
  dashed mirror line). Snap only to the six exact positions; never stop mid-turn on a frame that looks like a new painting.

## Scenes

**intro** (2 lines, chapter "The question" at 0:00). Frame 0: big bracelet hexagon (beads on a thin ring-wire following the
hexagon) painted R B R B R G (k0..k5). Line 0: beads pop one by one (seeded). Line 1: the bracelet turns 60° (snap), then flips
about the vertical axis through k0–k3 (fold animation), landing on the same pattern turned/mirrored; small caption chips
"turn" / "flip" next to curved arrows. (R B R B R G after a 60° turn is B R B R G R; that is fine to show, it is a valid painting.)

**question** (4 lines). Full question card on the right panel by ~8 s (the text, 40–44 px), hexagon left (plain corners
become small dots → beads). Line 0: corners fill with R/B/G chips legend. Line 1: highlight one edge with two different
neighbor beads + "neighbors differ". Line 2: icons "turn ↻" and "flip ⇋". Line 3: choice row A 11, B 13, C 14, D 18, E 66
(`Choices`, ≥ 48 px, no highlight).

**asked** (2 lines). Line 0: Mark "neighbors never match" + "3 colors". Line 1: one painting with 2–3 ghost copies (turned,
flipped) collapsing into one card labelled "1 group".

**try1** (pause, hold 5): `PauseCard` / `<Countdown seconds={5}>`, question + choices still visible.

**sol1-plan** (chapter "Solution 1: sort by color counts"). Line 0: three bins "3 + 3", "3 + 2 + 1", "2 + 2 + 2" appear as
headers (empty). Line 1: try 4 reds on the hexagon (k0,k1,k2,k4 say): edge k0–k1 flashes red ✗; text "at most 3 of a colour".

**sol1-two**. Line 0: R B R B R B on the big hexagon, alternating arrows. Line 1: the three pairs RB, RG, BG as mini hexagons
(R B R B R B, R G R G R G, B G B G B G); then a 60° turn of R B R B R B gives B R B R B R (show it slide onto the first mini
as a ghost: same group). Tally "Case 1: 3 groups".

**sol1-321** (5 lines). Line 0: big hexagon R ? R ? R ? (R on k0,k2,k4). Line 1: highlight k0,k2,k4 "every other corner",
then show the other set k1,k3,k5 is the same after a one-step turn; "×3" for the colour. Line 2: the gaps k1,k3,k5 get B, B, G
("used twice / used once"), "×2". Line 3: G slides k5 → k1 → k3 by 120° turns of the whole hexagon (show three snap positions).
Line 4: row `3 × 2 = 6`; six mini hexagons: R B R B R G, R G R G R B, B R B R B G, B G B G B R, G R G R G B, G B G B G R.
Tally "Case 2: 6 groups".

**sol1-222** (9 lines). Line 0: header "2 + 2 + 2". Line 1: two same-colour corners: "opposite" (k0,k3 joined by a dashed
diagonal) vs "two apart" (k0,k2, arc over k1); neighbors crossed out. Line 2: R B G R B G with all three diagonals k0–k3, k1–k4,
k2–k5 drawn in the bead colours. Line 3: flip about the vertical axis k0–k3 → R G B R G B (k1↔k5, k2↔k4 swap), "= 1 group".
Line 4: R at k0,k3 (red diagonal); sides labelled "right side" (k1,k2) and "left side" (k4,k5); one blue on each side.
Line 5: show blue's 4 combos, cross out k1–k4 and k2–k5 (opposite); the two that remain: R B G R G B (B at k1,k5) and
R G B R B G (B at k2,k4); dashed HORIZONTAL mirror line y = 470 (through the midpoints of sides k1–k2 and k4–k5) and fold one
onto the other. Then three minis "only R / only B / only G opposite": R B G R G B, B R G B G R, G R B G B R. "= 3 groups".
Line 6: R at k0 and k2, B at k1. Line 7: the other blue tries k3 → greens forced to k4,k5 (neighbors, edge k4–k5 red ✗); then
tries k5 → greens at k3,k4 (edge k3–k4 red ✗); k4 is greyed out as "opposite" (not allowed in this case). Stamp "Impossible".
Line 8: row `1 + 3 = 4`. Tally "Case 3: 4 groups".

**sol1-total** (1 line, hold 1.5): gallery of all 13 minis in three labelled rows (3 / 6 / 4), row `3 + 6 + 4 = 13`, Answer
badge "B 13" with chime at the END of the line. This is the strong motion beat.

**sol2-count** (chapter "Solution 2: score every move", 4 lines). Big hexagon with labels 1–6; odd corners 1,3,5 (= k0,k2,k4,
an upward triangle) ringed. Line 1: odd corners all R → each in-between corner (2,4,6) shows "2 choices" (B/G); row
`3 × 2 × 2 × 2 = 24` (spoken "three times eight": show `3 × 8 = 24` with `8 = 2 × 2 × 2` beneath). Line 2: odd corners R,R,B
(1,3 = R, 5 = B): corner 2 (between two R's) "2 choices", corners 4 and 6 (between R and B) "1 choice" (G only); row
`3 × 2 × 3 = 18`, `18 × 2 = 36`. Line 3: odd R,B,G: each in-between corner 1 choice; row `3 × 2 × 1 = 6`, `6 × 1 = 6`;
then total `24 + 36 + 6 = 66`.

**sol2-score** (6 lines). Line 0: a 2 × 6 grid of 12 move icons: top row turns 0° (do-nothing), 60°, 120°, 180°, 240°, 300°;
bottom row 3 flips through opposite corners (axes k0–k3, k1–k4, k2–k5) and 3 flips through opposite side midpoints. Line 1:
`66 ÷ 12 = 5.5` with a red "not whole". Line 2: definition card "score = moves that leave it looking the same".
Line 3: R B R B R B: 2 looks (R B R B R B / B R B R B R), each with "kept by 6" (0°, 120°, 240° and the 3 flips through
opposite corners; show those six icons lighting up), row `2 × 6 = 12`. Line 4: R B R B R G group: 6 looks, each "kept by 2" (do-nothing + its own
mirror flip through the G corner and the opposite corner), row `6 × 2 = 12`. Line 5: `every group → 12`, so
`groups = total score ÷ 12`.

**sol2-moves** (6 lines). The 12-icon grid from sol2-score; each icon gets its kept-count as the line says it:
line 0 do-nothing 66; line 1 60° and 300°: 0 (show a turned painting where every corner would equal its neighbor, edge red ✗);
line 2 120° and 240°: 6 each (A B A B A B pattern, `3 × 2 = 6`); line 3 180°: 6 (A B C A B C, `3 × 2 × 1 = 6`); line 4 the three
corner flips: 24 each (fold about the vertical axis k0–k3: the hexagon becomes the path k0 – (k1=k5) – (k2=k4) – k3,
`3 × 2 × 2 × 2 = 24`, then copy "24" to all three corner-flip icons); line 5 the three side-midpoint flips: 0 (axis through the
midpoints of k0–k1 and k3–k4; k0 and k1 would swap, so they must match: red ✗).

**sol2-total** (3 lines, hold 1). Line 0: row `66 + 0 + 6 + 6 + 6 + 0 + 3 × 24 + 3 × 0 = 156` (or `66 + 12 + 6 + 72 = 156`
on a second row; keep each row < x 1880). Line 1: `156 ÷ 12 = 13` + chime at end, "Same answer!". Line 2: two method chips
"Sort cases: small shapes" / "Score moves: when listing gets messy".

**traps** (chapter "Common traps", 4 lines; one red-framed card per line):
- A 11: `66 ÷ 6 = 11` "pretends every painting has 6 different copies"; small R B R B R B showing only 2 looks.
- C 14: `(66 + 6 + 6 + 6) ÷ 6 = 14` "turns only"; R B G R B G and R G B R G B shown as two cards that a flip merges.
- D 18: "too many": `3 × 2 + 10 × 6 = 66`: 3 two-look groups + 10 six-look groups already use all 66 paintings.
- E 66: "counts paintings, not groups".

**variant** (chapter "Your turn: a pentagon", 2 lines). Regular pentagon, pointy-top, center (560,470), radius 250, corners
at -90° + 72°k. Card: "Pentagon · 3 colours · neighbors differ · turns and flips count as the same · how many?"

**try2** (pause, hold 5): `<Countdown seconds={5}>`, pentagon question only.

**variant-sol** (3 lines, hold 1). Line 0: try 3 reds → two adjacent (red ✗); try 2 colours alternating → last edge red ✗;
chip "2 + 2 + 1". Line 1: G at top, the other four corners R B R B and B R B R; fold about the vertical axis through G: they
swap. Line 2: three pentagons, single colour at the top, clockwise from the top: R B G B G, B R G R G, G R B R B;
Answer badge "3" + chime at end of line.

**recap** (chapter "Recap", 3 lines, hold 1.5). Line 0–1: key card "groups = (total kept by each move, do-nothing included)
÷ number of moves" + small "or: sort by colour counts". Line 2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook "Flipped = Same?" at 96 px ("Same?" in #ef4343). Figure: two big hexagons side by side with
letter beads: left R B G R B G, right R G B R G B (k0..k5), a curved double arrow labelled "flip" between them and a dashed
vertical mirror line through each (k0–k3). No 13, no choice row, no captions.
