# Builder brief: 2026-12-21-two-red-edges-per-face

Question `amc_practice_amc10_counting_template:c2-037` (AMC 10, level 5). Answer **C = 20** (8 all-diagonal + 12 with two side pairs).
Choices on screen: A 8, B 12, C 20, D 24, E 36. 60 lines (line numbers below = global, 1-based).
Hook pattern: **trap-first** ("The tempting answer here is eight. It's wrong."). Sign-off: `<SignOff text="Keep exploring!" />` on line 60.
`verify.py` asserts every count and every example painting below (run it; it must print "figure examples ok").
Interpretation: the cube is fixed (12 labelled edges); line 9 says so. Up to rotation there would be 4 (not a choice), so the choices settle it.

## Global conventions
- Cube drawn in oblique projection, viewed from front-right-above. Screen coords (y down), main figure:
  front face FBL(600,700) FBR(1000,700) FTR(1000,300) FTL(600,300); back = front + (220,-160):
  BBL(820,540) BBR(1220,540) BTR(1220,140) BTL(820,140). Scale/translate as needed, keep aspect.
  Hidden vertex BBL: its 3 edges (back-bottom BBL-BBR, left-bottom FBL-BBL, back-left upright BL = BBL-BTL) are DASHED.
  Faces are not squares on screen, but the depth offset is not 45° and no diagonals are drawn, so nothing misleads.
- Edge names used in narration: front-top FTL-FTR, back-top BTL-BTR, front-bottom FBL-FBR, back-bottom BBL-BBR (these 4 run left-right);
  left-top FTL-BTL, right-top FTR-BTR, left-bottom FBL-BBL, right-bottom FBR-BBR (front-back); uprights FL, FR, BL, BR.
- Paint colours: red `#e5484d`, blue `#3b82f6` (thick strokes ~12 px; unpainted = grey `#c7c7c7`). Keep `#ef4343` for trap cards only.
- Direction tags (chips/arrows, never the edge paint): left-right = purple `#7b61ff`, front-back = orange `#f59e0b`, upright = green `#0cc281`.
- **Face scoreboard** (right panel, from line 20 on): 6 tiles Top, Bottom, Front, Back, Left, Right, each with two slots "_ _ / 2";
  red chips drop in, each chip tinted by the direction that gave it. 3 chips = tile flashes red; exactly 2 = green tick.
- **End-on square** (from line 17): a small square with 4 dots = the 4 parallel edges seen end-on; each side of the square is labelled with
  the face it lies on (for upright edges: Front/Back/Left/Right).
- Never show "20" or the C highlight before line 33. Never show 12 as a case result before line 30, or 8 before line 24.
  Never show the variant answer 8 before line 57.

## Scenes
**intro (1–2)** cube from frame 0 with all 12 edges grey; line 1: big "8?" stamped then struck in red ("It's wrong"). Line 2: faint
"+ ?" ghost family hint (no number). Chapter "The question".

**question (3–7)** full question card + choices row A–E by ~8 s; cube beside it. Line 4: paint the thumb example
(front-bottom, back-top, left-top, right-bottom, FL, BR red; others blue) and pop a "2" badge on the top, front and right faces.
Line 6: choices pulse in turn. Line 7: name line.

**asked (8–9)** line 8: each visible face's 2 red + 2 blue edges glow. Line 9: small "fixed cube: 12 labelled edges" note; a turned copy
shown with "counts as different".

**try1 (10)** pause card, `<Countdown seconds={5}>`, question visible.

**sol1-count (11–12)** chapter "Solution 1: Two per direction". Line 11: "6 faces × 2 = 12". Line 12: one red edge glows, both its faces
light up ("counted twice"); row "12 ÷ 2 = 6 red edges".

**sol1-dirs (13–16)** line 13: edges recoloured by direction tag (4 purple, 4 orange, 4 green), labels "left-right / front-back / upright".
Line 14: highlight top + bottom faces; their 8 edges (purple + orange) tick once each, uprights greyed. Line 15: row
"top + bottom: 2 + 2 = 4 red" then "uprights: 6 − 4 = 2". Line 16: same rows quickly for front+back → front-back = 2, sides → left-right = 2;
end card "2 red per direction" (three chips).

**sol1-types (17–21)** line 17: rotate/zoom to look along the upright edges: end-on square with dots FL, FR, BR, BL; sides labelled Front,
Right, Back, Left. Line 18: two red dots on one side, then two on a diagonal. Line 19: list all 6 pairs: 4 side pairs (green "shares a face"),
2 diagonals. Line 20: diagonal pair (FL, BR): chips 1,1,1,1 into Front, Left, Back, Right. Line 21: side pair (FL, FR): Front gets 2,
Back 0, Left 1, Right 1.

**sol1-cases (22–33)** scoreboard on the right, cube left.
- 22: rule "each face: two directions → total 2". Each tile shows its two direction colours (Top: purple+orange, Front: purple+green, Left: orange+green).
- 23–24: all-diagonal (thumb example). Every tile 1+1 = 2, ticks. Row "2 × 2 × 2 = 8" on line 24 (first time 8 appears as a count).
- 25: one side pair, e.g. left-right = front-top + back-top (full on Top), others diagonal: Top tile gets 2 purple + 1 orange = 3, flashes red, "✗".
- 26–28: two side pairs. 26: Top full (2 purple) → the orange slot must be 0. 27: front-back pair moves to the Bottom (empty on top, full on bottom).
  28: example front-top, back-top, left-bottom, right-bottom red; uprights FL + BR (diagonal). All 6 tiles tick.
- 29: three choice chips: "diagonal direction: 3", "top or bottom: 2", "which diagonal: 2". 30: "3 × 2 × 2 = 12".
- 31–32: three side pairs: the two paired directions already give the 4 side faces 1 each; the third must give 1 each = a diagonal, contradiction. "0".
- 33: "8 + 12 = 20", choice C highlighted, answer chime at the end of the line.

**sol2-par (34–39)** chapter "Solution 2: Start at the top". Top face shown flat (square) next to the cube.
- 35: the top's 6 pairs in a strip: 2 parallel (=) and 4 corner (L) shapes.
- 36: front-top + back-top red; purple "left-right: 2/2 used", other two left-right edges (front-bottom, back-bottom) turn blue.
- 37: bottom: its only candidates are left-bottom + right-bottom → red (left-bottom dashed). Orange "2/2 used".
- 38: each side face shows "1 red so far"; uprights FL+BR, then FR+BL (two ways).
- 39: "2 tops × 2 = 4".

**sol2-corner (40–46)**
- 40: front-top + left-top red; right-top, back-top blue. Partner options: front-bottom or back-bottom (purple); left-bottom or right-bottom (orange).
  A 2×2 grid of mini cubes for the 4 mixes.
- 41: mix (front-bottom, left-bottom): Front and Left faces full → FL, FR, BL blue, only BR free → "✗ 0".
- 42: mix (back-bottom, right-bottom): uprights FL+BR or FR+BL → "2".
- 43: mixes (front-bottom, right-bottom) → uprights BL+BR; (back-bottom, left-bottom) → uprights FR+BR → "1" each.
- 44: "0 + 2 + 1 + 1 = 4", "4 corner tops × 4 = 16". 45: "4 + 16 = 20" (C again). 46: two-card compare (Solution 1: directions / Solution 2: face by face).

**traps (47–50)** chapter "Common traps". Red trap cards:
- 8: "only all-diagonal: 8 (missing + 12)". 12: "only two side pairs: 12 (missing + 8)".
- 24: "6 tops × 4 = 24", with "parallel tops finish only 2" note: 2×2 + 4×4 = 20.
- 36: "6 tops × 6 bottoms = 36", note "the sides don't always work".

**variant (51–57)** chapter "Your turn". Line 51: same cube, prompt "every face: exactly 1 red edge". try2 (52): pause card, hold 5, `<Countdown seconds={5}>`.
- 53: "6 × 1 = 6, ÷ 2 = 3 red edges". 54: "top + bottom: 1 + 1 = 2 → uprights 3 − 2 = 1"; "1 per direction".
- 55: Top/Bottom tile: purple and orange chips go to different faces. 56: Front/Back: purple vs green; Left/Right: orange vs green; "2, 2, 2".
- 57: example front-top, right-bottom, BL red; "2 × 2 × 2 = 8".

**recap (58–60)** chapter "Recap". 58: "each face's rule → add faces; every edge counts twice". 59: three direction chips → face scoreboard.
60: `<SignOff start={at(recap, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`)
Chip "AMC 10 Practice"; hook **"Think It's 8?"** (96 px, "8" in red); big cube (oblique as above) painted with the thumb example
(front-bottom, back-top, left-top, right-bottom, FL, BR red; others blue, hidden edges dashed), a small "2" badge on each visible face.
No answer, no choices, no captions. Title "12 Cube Edges, 2 Red Per Face: How Many? | AMC 10 Counting" shares no word with the hook.
