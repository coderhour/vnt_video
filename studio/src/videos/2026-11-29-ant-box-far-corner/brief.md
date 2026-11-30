# Build brief: 2026-11-29-ant-box-far-corner

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-478` (difficulty 5). Answer **15** (choice B,
index 1). Variant (closed 3 × 5 × 6 box, corner to farthest corner) answer **10**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "An ant sits at one corner of a closed box that is \(4\) by \(5\) by \(12\).
It crawls on the outside of the box to the corner farthest away. What is the length of the shortest path it can take?"
Choices (in this order): A 13, B 15, C 16, D 17, E 21.

Hook pattern: **real-world setup** ("This ant can't tunnel through the box. How short can its trip to the far corner be?"). Not trap-first: the tempting traps 13 and 16 sit next to the answer. No size claim, no method named.

Near-twin: `2026-11-17-spider-room-path` (same unfold-and-Pythagoras idea, 10×6×8 room, its variant 3×2×12 → 13). Ours
uses a different box, a different variant (3×5×6 → 10) and the "185 + an extra" comparison in Solution 2. Don't reuse its
visuals verbatim; the box drawing here is built fresh.

## Global rules
- **Full question card AND the choice row (A–E with values) on screen by ~8 s**: both appear together on question L1
  ("Hi, I'm Vantee.", ~5–6 s in). Later lines only highlight parts of them.
- Never show 15 / 225 / the 9 × 12 rectangle / any drawn ant path before sol1-unfold. Never show "√185", "185" or the
  phrase "two shortest sides" before sol2. The pre-pause scenes (intro, question, asked, try1) show the box, the ant
  icon at the start corner, the flag at the far corner, and the edge labels 4, 5, 12 only — no path, no straight
  start–far-corner line, no dashed guide.
- The ✓ / green on choice B appears only on sol1-others L7 ("Fifteen! That's choice B."). Chime at the START of that
  line (it is the answer line itself).
- Never show the variant's answer 10, "8 by 6", "100" or "3 + 5" before variant-answer. The variant and try2 cards show
  only the variant question (no choices). Variant answer chime at the start of variant-answer L4.
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Square roots only as `\sqrt{281}` etc. where
  listed; never decimals on screen (no 16.76).
- Trap cards use error red `#ef4343`; the correct path / answer uses success `#21c45d`. Ant path in primary `#0cc281`.
- **No letters on the box corners** (the voice says "Choice A… Choice B" for the choice row; corner letters would clash).
  Mark the start corner with the ant icon and the far corner with a flag; in the asked scene add word tags "start" and
  "far corner". Below, "start" / "far" name those corners.

## The box (pre-pause figure, OFF-scale on purpose — checked in verify.py)
Oblique drawing, NOT to scale (true ratios would let a kid measure the answer). Use exactly these screen vectors:
- start (front-bottom-left) = (200, 780) in the intro/question layout (box on the left, x 200–1220; card + choice row on
  the right x ≈ 1260–1880). In other scenes you may translate/scale the whole box uniformly, keeping the ratios.
- 12 edge (length) = (740, 0); 4 edge (height) = (0, −200); 5 edge (depth) = (280, −100).
- far corner (back-top-right) = start + all three = (1220, 480).
- verify.py checks that the start–far distance measured with any labelled edge, edge sum or face diagonal as a ruler
  reads at least 1 away from 15 (nearest 13, 17 or 21). Don't change the vectors without re-running it.
- Visible faces: front (12 × 4), top (12 × 5), right end (5 × 4). Hidden edges dashed light grey. Labels: "12" under the
  front-bottom edge, "4" left of the front-left edge, "5" along the top-left depth edge. A small ant icon (simple
  vector, brand dark) sits at the start corner; the far corner gets a flag. No corner letters.
- Faces: front pale teal, top pale purple, right end pale grey (so "front" and "top" are nameable later).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the box (above), ant at the start corner, flag at the far corner pulsing softly; on "can't tunnel" a small struck-through drill icon
beside the box (no line). Labels 4, 5, 12 visible. Nothing else. Numbers: none said
→ the labels are part of the figure (acceptable: they are the problem's data; they are said within ~6 s).

### question, 5 lines
- L1 ("Hi, I'm Vantee."): prompt card fades in on the right with the full bank prompt, AND the choice row under it
  (A 13 · B 15 · C 16 · D 17 · E 21), together, so both are up by ~8 s.
- L2: highlight "4 by 5 by 12" in the prompt; the three edge labels pulse in sync. Numbers: 4, 5, 12.
- L3: highlight "on the outside" and "corner farthest away"; ant wiggles, flag pulses.
- L4: highlight "shortest path".
- L5: each choice chip pulses as its value is spoken (the row is already there). Numbers: 13, 15, 16, 17, 21.

### asked, 2 lines
- L1: word tags "start" (at the ant) and "far corner" (at the flag). No line between them.
- L2: the three visible outside faces glow one after another, tag "outside faces only", and a small red "no shortcut
  through the middle" tag with a struck-through drill icon beside the box (NOT a line between the corners: pre-pause, no start–far line
  of any kind).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-unfold (chapter "Solution 1: unfold the box"), 5 lines
Box moves left (scale ~0.8).
- L1: a curved "?" path sketch hovering over the box edge, then "flatten it" label. No numbers.
- L2: front face and top face highlight (teal / purple); the shared front-top edge (length 12) glows. Numbers: 2 (caption
  says "2 faces"; show "2 faces" as a small tag).
- L3: animate the top face rotating up about the front-top edge (lid opening) until it is coplanar with the front face:
  the net is front (12 × 4) with top (12 × 5) stacked above it. From here on draw the net **to scale** (50 px per unit:
  600 × 450 px), centred right (x ≈ 1100–1700, y ≈ 250–700). Ant at bottom-left of the net, flag at top-right.
- L4: brace on the left side "4 + 5 = 9", brace under the bottom "12". Numbers: 4, 5, 9, 12.
- L5: the straight diagonal draws from the ant to the flag in green (`#0cc281`) — the strong motion beat. Numbers: none.

### sol1-pyth, 3 lines
- L1: row `9² + 12² = 81 + 144`. Numbers: 9, 12, 81, 144.
- L2: row `= 225`, then `15 × 15 = 225`, then `√225 = 15` label on the diagonal. Numbers: 225, 15.
- L3: reverse the fold: the net folds back into the box, the green line bends over the front-top edge. It crosses that
  12 edge at 16/3 ≈ 5.3 units from the left end (a bit under halfway along; verify.py). Show the bend point as a small
  dot, no number. Numbers: 15.

### sol1-others, 7 lines
Three net cards in a row (each to scale at ~22 px/unit so all fit), card 1 = the 9 × 12 net (green, "15").
- L1: card 2: the left end face (4 tall × 5 deep) unfolded next to the top face (12 × 5) along their shared 5-edge
  (top-left edge): a 16 × 5 strip ("4 + 12 = 16" brace, "5" brace). Diagonal drawn.
  Numbers: 4, 12, 16, 5.
- L2: row `16² + 5² = 256 + 25 = 281`. Numbers: 16, 5, 256, 25, 281.
- L3: rows `16² = 256`, `17² = 289`, so `16 < √281 < 17` under card 2. Numbers: 16, 256, 17, 289.
- L4: card 3: front face (12 × 4) + right end face (5 deep × 4 tall) side by side along their shared vertical 4-edge
  (front-right edge): a 17 × 4 strip.
  Row `17² + 4² = 305`. Numbers: 5, 12, 17, 4, 305.
- L5: `17 < √305 < 18` under card 3. Numbers: 17, 18.
- L6: card 1 scales up slightly, cards 2 and 3 dim. Numbers: 9, 12 (caption "9 by 12"), 3 ("3 unfoldings" tag).
- L7: big "15" pops on card 1, choice B chip turns green with ✓ (chime at line start). Numbers: 15.

### sol2 (chapter "Solution 2: pair the two shortest sides"), 7 lines
- L1: three side tiles: `4`, `5`, `12`. Numbers: 3 ("3 sides"), 4, 5, 12.
- L2: row `4² + 5² + 12² = 185` (don't show `16 + 25 + 144`: not said). Numbers: 4, 5, 12, 185.
- L3: row `185 + 2 × (one paired side × the other)` as tiles: `185 + 2 × □ × □`. Numbers: 2.
- L4: table row 1: tiles 4 & 5 joined → `2 × 20 = 40`, `185 + 40 = 225`. Numbers: 4, 5, 2, 20, 40, 185, 225.
- L5: rows 2 and 3: 4 & 12 → `+ 96` (→ 281), 5 & 12 → `+ 120` (→ 305); bars showing the extra grow longer.
  Numbers: 4, 12, 96, 5, 120. (281 and 305 may show again: already said in sol1.)
- L6: the 4 and 5 tiles snap together, 12 stands alone, green glow. "Two shortest sides together" pill. No new numbers.
- L7: "When to use it" pill: "corner → far corner on a box: pair the two shortest sides". No numbers.

### traps (chapter "Common traps"), 6 lines
Box back at centre-left, one red trap card per wrong choice on the right, headed by the choice letter + value; voiced card
full opacity, others dimmed.
- L1 (E 21): red path along three edges of the box (4 up, 5 back, 12 along — any order, connected at corners), row
  `4 + 5 + 12 = 21`; then the green 15 line ghosts in over it ("shorter"). Numbers: 21, 3, 4, 5, 12.
- L2 (D 17): row `5 + 12 = 17` with a red tag "4 left out". Numbers: 17, 5, 12, 4.
- L3 (C 16): row `4 + 12 = 16` tag "5 left out"; then mini card 2 (16 × 5 strip) with "diagonal > 16". Numbers: 16, 4,
  12, 5.
- L4 (A 13): bottom face highlighted (the 12 × 5 floor, dashed edges seen through), red diagonal from the start corner across the floor
  to the corner under the flag; row `5² + 12² = 25 + 144 = 169 = 13²`. Numbers: 13, 5, 12, 25, 144, 169.
- L5: the red floor diagonal ends under the flag; a red vertical arrow "4" climbs to it; row `13 + 4 = 17`. Numbers: 4, 17.
- L6: a red dashed tunnel from start to far corner inside the box (post-pause, fine) returns with ✗ "outside only"; tag "shorter than 15, but not allowed".
  Numbers: 15. (Don't show √185's value.)

### variant (chapter "Your turn: a chunkier box"), 2 lines
A new chunkier box, labels 3, 5, 6, drawn OFF-scale too (e.g. 6 edge = (380, 0), 3 edge = (0, −300), 5 edge = (230, −150);
these are not checked by verify.py, so do not draw any path or start–far line), ant at a corner, flag at the far corner.
L1: Numbers 3, 5, 6. L2: "How long is the shortest path?" card. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Chunkier box: the answer"), 5 lines
- L1: side tiles 3, 5, 6; 3 and 5 snap together → `3 + 5 = 8`, 6 alone. Numbers: 2, 3, 5, 8, 6.
- L2: net to scale, 8 × 6 (50 px/unit, 400 × 300), diagonal drawn; row `8² + 6² = 64 + 36`. Numbers: 8, 6, 64, 36.
- L3: row `= 100`. Numbers: 100.
- L4: big green "10" on the diagonal, `10 × 10 = 100` (chime at line start). Numbers: 10, 100.
- L5: small grey net 11 × 3, row `11² + 3² = 130`, `√130 > 10`. Numbers: 5, 6, 11, 3, 130.

### recap (chapter "Recap"), 3 lines
- L1: card "Path on a box? Unfold the faces flat → the shortest path is a straight line." (mini lid-opening loop).
- L2: card "Corner → far corner: put the two shortest sides together, then Pythagoras." with tiles `a + b` and `c`.
  Numbers: 2 (caption "2 shortest sides") only as text.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy crawling!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Far Corner. How Far?"**. Figure: the OFF-scale box from above (same vectors),
big, labels 4, 5, 12, ant at the start corner, flag at the far corner. No corner letters. Never 15, no path, no net, no choice row.

## Title + thumb-hook pairs
1. `Ant on a 4×5×12 Box: Shortest Path? | AMC 8 Geometry` (52) + "Far Corner. How Far?" ← picked
2. `One Ant, One Box, the Far Corner | AMC 8 Geometry` (49) + "Shortest Crawl?"
3. `The Ant Can't Tunnel: Shortest Path? | AMC 8 Geometry` (53) + "4 × 5 × 12 Box"
4. `An Ant, a Box, 5 Answers: Which Path? | AMC 8 Geometry` (54) + "Outside Only!"
5. `Shortest Crawl on a 4×5×12 Box | AMC 8 Geometry` (47) + "Ant vs. Box"
Picked 1 over 2: it carries the problem's numbers and the search words "ant", "box", "shortest path" (queries "AMC 8
shortest path on a box", "ant on a box shortest path"), and the thumb hook shares no words with it.
