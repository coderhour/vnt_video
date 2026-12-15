# Builder brief: 2026-12-15-sixteen-dot-isosceles

Question `amc_practice_amc10_geometry_template:c2-034` (AMC 10, level 5). Answer **148 (choice C)**.
Choices on screen: A 96, B 124, C 148, D 172, E 196. `verify.py` asserts every number below.
59 lines. App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: which is bigger / guess first (corner dot vs middle dot). Sign-off "You've got this!".

## Figure (used in every scene)
4x4 dot grid, maths coordinates (x, y), x, y in {0,1,2,3}, **y UP**. Screen map: X = 300 + 160x, Y = 760 - 160y
(dots from (300,760) to (780,280), dot r ≈ 14, label-free). Right panel x ≥ 940 for tallies/KaTeX. Stage above y ≈ 860.
Distances: never show square roots in sol1; equal distance = "same pair of steps" (true on this grid: offsets ≤ 3, verified).
Rings: a circle centred on the tip with the group's radius passes exactly through that group's dots: draw rings this way,
one colour per group, lone dots (group of 1) greyed.

## Global rules
- Never show 148 (or "148" in any tally) before sol1-total line 2. Choice row may show all five values from `question` on.
- Never show 15 vs 6 hook result before sol1-middle line 5.
- Never show 36 (variant) before variant-sol line 3.
- Flat line-ups: always a red dashed straight line through 3 dots with a small "flat" tag, never filled.
- Triangles: draw self-drawing outlines (`grid.tsx` polygons), tip marked with a filled purple (#7b61ff) dot + small "tip" tag;
  equal sides get matching tick marks.

## Scenes
**intro** (L0-1): grid on screen from frame 0. L0: pulse corner (0,0) in green and middle (1,1) in purple, with "corner?" /
"middle?" tags. L1: big "Guess!" pill; draw one faint example isosceles triangle (1,1),(0,0),(2,0) (tip (1,1)).
**question** (L0-2): question card on the right (prompt text + choices row A-E as KaTeX ≥ 48 px). L0 dots pop in row by row (16).
**asked** (L0-1): L0 triangle (1,0),(0,3),(2,3) with tick marks on the two equal sides (from (1,0)). L1 tip (1,0) gets the "tip" tag.
**try1** pause: `PauseCard`, `<Countdown seconds={5}>`, grid still visible.

**sol1-idea** (chapter): L1 tip (1,1) purple, dots (2,3) and (3,0) highlighted with "same distance?" tag.
L2-3: step arrows from tip (1,1): "1 across, 2 up" to (2,3) and "2 across, 1 down" to (3,0); on screen "(1, 2) steps = (2, 1) steps",
then a ring centred on (1,1) through both (it also passes (0,3) and (3,2); leave those faint here).
**sol1-corner**: tip (0,0). L1 dashed diagonal y = x through (0,0)…(3,3); dots on it grey ("no twin"). Mirror twins pop in
pairs with same colour + a faint ring through each pair: (1,0)/(0,1), (2,0)/(0,2), (2,1)/(1,2), (3,0)/(0,3), (3,1)/(1,3), (3,2)/(2,3).
L2 counter "12 dots → 6 pairs → 6 triangles". L3 all 4 corners flash, tally "4 × 6 = 24" (right panel, stays).
**sol1-edge**: tip (1,0). L1 rings (radius in steps): ring A one step: (0,0),(2,0),(1,1) [3 dots]; ring B diagonal: (0,1),(2,1);
ring C two steps: (1,2),(3,0); ring D one-and-two: (0,2),(2,2),(3,1) [3 dots]; ring E one-and-three: (0,3),(2,3).
Grey loners: (3,2), (1,3), (3,3). L2 a group of 3 shows its 3 pair-links (triangle of chords), group of 2 one link.
L3 tally "3 + 1 + 1 + 3 + 1 = 9" (order A, B, C, D, E). L4 red dashed flat line (0,0)-(1,0)-(2,0), "flat ✗". L5 "9 − 1 = 8".
L6 all 8 edge dots flash, "8 × 8 = 64".
**sol1-middle**: tip (1,1). L0 one-step group (0,1),(1,0),(1,2),(2,1). L1 the six links between those 4 dots ("6 handshakes").
L2 diagonal group (0,0),(0,2),(2,0),(2,2) and one-and-two group (0,3),(2,3),(3,0),(3,2), each "6". L3 two-step pair (1,3),(3,1)
"1"; loner (3,3) grey; tally "6 + 6 + 6 + 1 = 19". L4 four red flat lines: (0,1)-(2,1), (1,0)-(1,2), (0,0)-(2,2), (0,2)-(2,0);
"19 − 4 = 15". L5 hook payoff card "middle 15 vs corner 6" (middle wins, purple), then "4 × 15 = 60".
**sol1-total**: L0 an equilateral triangle sketch with a red ✗ ("can't sit on grid dots"); L1 "one tip each". L2 sum
"24 + 64 + 60 = 148", Answer badge 148 + chime at END of L2.

**sol2-idea** (chapter): L1 example triangle (0,0),(1,2),(2,1) with its snug 2x2 box drawn dashed around it, box sides glow
where the corners touch.
**sol2-boxes**: one row per box size on the right panel, each "holds × boxes = total". Slide ONE box through its spots with
ghosts + ×n counter (never pop all copies). Show the shapes inside (coordinates inside the box, origin lower-left):
- L0 1x1: 3 corners of the unit square, 4 turns. "4 × 9 = 36".
- L1 2x1: (0,0),(1,1),(2,0) and (0,1),(1,0),(2,1); standing 1x2 versions too. "2 × 12 = 24" (6 lying + 6 standing).
- L2 3x1: box empty, grey "0".
- L3 2x2: three shapes: right (0,0),(2,0),(0,2); kite-thin (0,0),(1,2),(2,1); tall (0,0),(2,0),(1,2); "×4 turns" → "12 × 4 = 48".
- L4 3x2: right (0,0),(1,2),(3,1) ×4 turns and thin (0,0),(0,2),(3,1) ×2 → "6 × 4 = 24" (2 lying + 2 standing boxes).
- L5 3x3: (0,0),(2,3),(3,2); (0,0),(1,2),(3,3); (0,0),(1,3),(3,1); (0,0),(0,3),(3,0) ×4 turns → "16 × 1 = 16".
**sol2-total**: L0 column sum "36 + 24 + 0 + 48 + 24 + 16"; L1 "= 148" green check + chime at end of L1. L2-3 two small cards
"small grid → boxes" / "big grid → tips".

**traps** (chapter): one trap card per line, red for wrong:
- L0 D 172 = "172 pairs, but 24 are flat: 8 edge × 1 + 4 middle × 4 = 24". Show a red flat line-up.
- L1 A 96 = "right-angled only" (show a right one (0,0),(1,0),(0,1)), L2 the tall non-right one (1,0),(0,3),(2,3) highlighted
  green: "96 + 52 = 148" (52 non-right ones).
- L3 B 124 = "148 − 24 = 124" (removed twice). L4 E 196 = "172 + 24 = 196" (added instead). Word both as "what you'd get if".
**variant** (chapter "Your turn"): 3x3 grid (same spacing). L1 question card. **try2** pause 5 s.
**variant-sol**: L0 corner tip (0,0): twins (1,0)/(0,1), (2,0)/(0,2), (2,1)/(1,2) → "3 × 4 = 12". L1 edge tip (1,0): groups
(0,0),(2,0),(1,1) [3 pairs, flat (0,0)-(2,0)]; (0,1),(2,1); (0,2),(2,2) → "5 − 1 = 4", "4 × 4 = 16". L2 middle (1,1):
4 + 4 dots → "6 + 6 − 4 = 8". L3 "12 + 16 + 8 = 36", answer badge + chime at end.
**recap**: L0-1 key idea card ("tip → equal pairs → drop line-ups → no double counts"). L2 `<SignOff text="You've got this!">`.

## Thumb (`<slug>-thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Think It's 172?"** with 172 in red. Figure: big 4x4 dot grid with two green
isosceles triangles (tall (1,0),(0,3),(2,3) and thin (0,0),(2,3),(3,2)) and one red dashed flat line-up (0,1)-(1,1)-(2,1)
with a red ✗. Never 148, no captions, no choice row. Title (shares no word with the hook): "How Many Isosceles Triangles in 16 Dots? | AMC 10 Geometry".
