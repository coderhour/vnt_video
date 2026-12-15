# Build brief: 2026-12-14-pegboard-area-six

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-398` (difficulty 5). Answer **4** (third choice,
index 2). Variant (A one row up in column 1, B three across and one up from A, area 3) answer **5**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides (AB, ½ ×). Line numbers below are 1-based within
each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (same topic only, different problem): `2026-11-29-eight-dot-right-triangles` (right triangles on 2×4 dots) and
`2026-11-29-tilted-dot-triangle` (max area on 4×4 dots, same bank). **Keep visuals different**: no Leo, no rectangle /
45° corner pictures, no bounding-box subtraction. This video's look = pegboard + rubber band + sliding peg + parallel rails.

Bank prompt (verbatim on the question card): "The grid has \(7\) rows of \(7\) dots, \(1\) unit apart. For how many dots
\(P\) in the grid does triangle \(ABP\) have area \(6\)?"
Choices (in this order): 2, 3, 4, 6, 8.

Hook pattern: **real-world setup** (Odile, pegboard, rubber band). Trap-first was assigned but NOT used: the most tempting
trap (3, forgetting the side below AB) is the choice next to the answer 4.

## LETTER COLLISION (most important rule)
The points are A, B, P, so the narration never says "choice A/B/…". The choice row = five value chips **without letters**.
The reveal (sol1-count L2, "Four! That's the middle choice.") highlights the **4** chip (the middle one) by value.
A and B are always the points: label them in brand secondary `#7b61ff`, bold, ≥ 48 px. P in primary `#0cc281`.

## Figure (shared): the pegboard
7×7 dots. Grid point (gx, gy) with (0,0) = bottom-left dot → screen **(360 + 100·gx, 780 − 100·gy)**.
So the grid spans x 360–960, y 180–780. A = (1,1) → (460, 680). B = (5,3) → (860, 480). Dots r ≈ 9 px, dark grey
`#333` at 70 %. Segment AB = a rubber band look (thick 8 px, `#7b61ff`, rounded caps). Pegs (A, B) slightly bigger (r 14).
Right panel for equations/notes: x 1060–1880.
This is a lattice-count question: the dot grid must be exact (P sits only on dots). No lengths are labelled before the pause,
so there is no off-scale / ruler concern; verify.py checks the bank SVG really puts A at (1,1) and B at (5,3).
Check: AB has slope 1/2; nothing else is drawn before the pause, so no accidental parallels or right angles.

Useful points (grid → screen):
- top rail dots (1,4)→(460,380), (3,5)→(660,280), (5,6)→(860,180); off-grid ghosts (−1,3)→(260,480), (7,7)→(1060,80)
- bottom rail dot (5,0)→(860,780); off-grid ghosts (3,−1)→(660,880)*, (7,1)→(1060,680), and (1,−2) below A.
  *(3,−1) and (1,−2) fall below y 860 (captions): show "leaves the grid" as a short dashed arrow from (5,0) heading
  down-left that fades out at the grid edge, not as drawn ghost dots in the caption band.
- top rail as a line: y_grid = (x+7)/2; bottom rail: y_grid = (x−5)/2. Line AB: y_grid = (x+1)/2.

## Global rules
- Never show 4, a ✓ on the 4 chip, the two rails, any highlighted P dot, "3 dots", "1 dot", or "gap 3" before sol1-find
  (after the pause). No parallel lines or shading of any kind before try1.
- Never show the variant's answer 5, its rails, or "3 dots"/"2 dots" for it before variant-answer L3/L4; 5 only on
  variant-answer L6. The variant and try2 cards show only the variant question + its grid (no choices).
- Shown == said: numbers listed per line are the NEW numbers on screen for that line.
- Equations: `\dfrac{1}{2} \times \text{base} \times 4 = 6` then on a NEW row `\text{base} = 3` (never chained). Same for
  variant: `\dfrac{1}{2} \times \text{base} \times 3 = 3`, new row `\text{base} = 2`. Use `\dfrac`, never `\tfrac`. ≥ 56 px rows.
- Answer reveals (sol1-count L2, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct dots/answer use success `#21c45d`.
- Full question card AND the choice row must be on screen by ~8 s (question L3–L4).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the pegboard (grid + A, B pegs + the band AB), big, center-left. On "third peg", a peg labelled "P ?" bobs gently
ABOVE the board (not on any dot, e.g. at (1150, 300) on the right), with a dashed band from A and B to it. No numbers.

### question, 4 lines
Board shrinks to the left (scale ~0.8, keep mapping consistent: just scale the group); prompt card on the right appears on
L1 so the full question is up by ~5–7 s.
- L2: highlight "7 rows of 7 dots, 1 unit apart". Numbers: 7, 7, 1.
- L3: highlight "triangle ABP" and "area 6". Numbers: 6.
- L4: five value chips slide in under the card, one per value as said: 2, 3, 4, 6, 8 (no letters).

### asked, 2 lines
- L1: on the board, a small step-arrow from the bottom-left dot to A ("1 across, 1 up"), then a step-arrow staircase from A to
  B: 4 right then 2 up (labels "4 across", "2 up"). Numbers: 1, 1, 4, 2.
- L2: right panel row "Goal: every dot P with area ABP = 6". Numbers: 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the board (A, B, band only) + prompt + chips visible, calm.

### sol1-find (chapter "Solution 1: find one dot, then slide"), 4 lines
- L1: a P peg appears on A's column and hops up dot by dot (stepping, not tweening between dots) toward (1,4) — stop it on
  (1,2) for now, with a faint vertical dashed column above A.
- L2: draw side AP vertical (green) and label it "base"; draw a horizontal dashed arrow from the column to B labelled
  "height 4". Numbers: 4.
- L3: right panel rows: `\dfrac{1}{2} \times \text{base} \times 4 = 6`, then `\text{base} = 3`. Numbers: ½, 4, 6, 3.
- L4: P hops to (1,4) (3 above A); triangle ABP fills light green. A green ring on (1,4) stays.
  Numbers: 3.

### sol1-slide, 5 lines
- L1: draw the TOP RAIL through (1,4) parallel to AB (green, full width of the grid, extending a little past it, fading).
- L2: P slides along the rail to (3,5) — step between dots, the triangle redrawn at each stop, a dashed perpendicular
  "height" marker from P to line AB keeps its length (same mark at both stops). "same base · same height · same area" pill.
- L3: on AB, a small staircase "2 across, 1 up" (one step from A); copy the same staircase on the top rail. Numbers: 1, 2.
- L4: P steps (1,4)→(3,5) ("a dot!" ring), (3,5)→(5,6) (ring); then a ghost step to (7,7) and one to (−1,3) shown as
  arrows that leave the grid, marked with a small red ✕ outside the board. Keep the ghosts above y 860.
- L5: counter chip "top rail: 3" (green). Numbers: 3.

### sol1-other, 4 lines
- L1: flip arrow across AB to the region below; "two sides!" note.
- L2: P drops 3 dots straight below B to (5,0); triangle ABP shaded; dashed horizontal arrow from A's column to B's column
  labelled "4 across" (reuse the base/height look). Numbers: 3, 4, 6.
- L3: draw the BOTTOM RAIL through (5,0) parallel to AB; staircase arrows "2 back, 1 down" (heads off the bottom edge →
  red ✕, at the grid edge, not in the caption band) and "2 over, 1 up" to (7,1) outside the right edge → red ✕.
  Numbers: 2, 1, 2, 1.
- L4: counter chip "bottom rail: 1". Then a quick visual: one dot between AB and the top rail (e.g. (3,4)) flashes amber
  "too close", one dot beyond the rail (e.g. (1,6)) flashes "too far". Numbers: 1.

### sol1-count, 2 lines
- L1: both rails, the 4 dots ringed (3 top, 1 bottom), row "3 + 1". Numbers: 3, 1.
- L2: "= 4" appears, the 4 chip (middle) lights green with ✓, `Answer` reveal + chime at end of line. Numbers: 4.

### sol2 (chapter "Solution 2: check every column"), 6 lines
Board with line AB extended across the whole grid (from column 1 to column 7, thin purple), columns numbered 1–7 under the
grid (small, ≥ 40 px, grey; only 2, 4, 6 bold when spoken).
- L1: columns light up one by one as vertical stripes (left to right, quick).
- L2: both rails back; at two or three columns, a vertical "3" bracket between line AB and each rail. Numbers: 3.
- L3: where line AB meets columns 2, 4, 6 → green dots at (1,1), (3,2), (5,3); in columns 1, 3, 5, 7 a small hollow amber
  marker halfway between dots (at y_grid ½, 1½, 2½, 3½). Numbers: 2, 4, 6.
- L4: the amber halfway markers jump 3 up/3 down and stay halfway (still between dots, then fade); columns 2, 4, 6 stay lit.
  Numbers: 3.
- L5: from (1,1),(3,2),(5,3) arrows 3 up → (1,4),(3,5),(5,6) green; 3 down → (1,−2) and (3,−1) leave the grid (red ✕ at
  the bottom edge), (5,0) green. Numbers: 3, 3, 6.
- L6: row "3 + 1 = 4" (one equation, fine: 4 already revealed). Numbers: 3, 1, 4.

### traps (chapter "Common traps"), 7 lines
Four small trap cards in red `#ef4343`, one per wrong value, each with a mini board on the left of the card.
- L1–L2: card "3": mini board with only the top rail + its 3 dots; the bottom side greyed with a "?" — then L2 the bottom
  half flashes back in. Numbers: 3, 2 ("two sides").
- L3: card "2": only (1,4) and (5,0) ringed; a "stop" hand/✕ on the rails. Numbers: 2.
- L4–L5: card "6": top rail 3 dots, bottom rail with 3 dashed "imagined" dots (at (5,0), (3,−1), (1,−2) — draw this mini
  board small enough that they sit inside the card), then L5 the two off-grid ones turn into red ✕. Numbers: 6, 3, 1.
- L6–L7: card "8": every crossing of the rails with a column inside the grid marked: top rail columns 1–6 (y_grid 3½, 4, 4½,
  5, 5½, 6), bottom rail columns 6–7 (y_grid 0, ½); L7 counts "6 on top, 2 below", then the 4 halfway ones get a red ✕.
  Numbers: 8, 6, 2.

### variant (chapter "Your turn: a variant"), 2 lines
New board, same mapping. A = (0,1) → (360,680), B = (3,2) → (660,580); band AB.
- L1: "same grid"; A's peg pops in. Numbers: none new (say "first column" → show column 1 tag). 
- L2: B pops in with step arrows "3 across, 1 up"; question card "How many dots P make triangle ABP with area 3?". Numbers: 3, 1, 3.
No rails, no highlighted dots.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant board + question card.

### variant-answer, 6 lines
- L1: vertical dashed column above A; horizontal arrow from column 1 to B "height 3". Numbers: 3.
- L2: rows `\dfrac{1}{2} \times \text{base} \times 3 = 3`, new row `\text{base} = 2`. Numbers: ½, 3, 3, 2.
- L3: top rail through (0,3)→(360,480): dots (0,3), (3,4)→(660,380), (6,5)→(960,280) ringed with "3 across, 1 up"
  staircases; chip "top: 3". Numbers: 2, 3, 1, 3.
- L4: bottom rail through (3,0)→(660,780) and (6,1)→(960,680) ringed; chip "bottom: 2". Numbers: 2, 3, 1, 2.
- L5: row "3 + 2". Numbers: 3, 2.
- L6: "= 5", reveal + chime at end of line; the bottom-rail dots pulse. Numbers: 5.

### recap (chapter "Recap"), 3 lines
- L1: original board, band AB, the two rails glowing, a P peg sliding back and forth on the top rail. Text card:
  "Fixed base + fixed area → two parallel rails".
- L2: rails' dots counted with ticks, one rail then the other.
- L3: `<SignOff start={at(recap, 2, 0.1)} text="Happy pegging!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice"; hook **"Which Pegs Work?"** at 96 px (no word shared with the title). Figure: the pegboard big, band
AB in purple, a floating "P ?" peg with dashed bands to A and B, and a small "Area = 6" tag. No rails, no ringed dots,
no answer, no choice row.

## Title + thumb-hook pairs
1. "Triangle Area 6 on a Dot Grid: How Many P? | AMC 8 Geometry" (59) + "Which Pegs Work?" ← **picked**
2. "Two Dots Fixed, Area 6: Where's the Third? | AMC 8 Geometry" (59) + "Pick the Peg!"
3. "Triangle ABP, Area 6: How Many Dots Work? | AMC 8 Geometry" (58) + "Where Can P Go?"
4. "A Third Corner for Area 6: How Many Dots? | AMC 8 Geometry" (58) + "Rubber Band Puzzle"
5. "Area 6 Triangles on a 7×7 Grid: How Many Dots? | AMC 8 Geometry" (63, too long)
Why 1 beat 2: it carries the search words "triangle", "area", "dot grid" in the hook (query test: "AMC 8 triangle area dot
grid", "triangle area 6 grid points"), where 2 has neither "triangle" nor "grid".

Sign-off text (SignOff): "Happy pegging!" (spoken: "Grab a pegboard, stretch a band, and hunt for your own area six. Happy pegging!")
