# Review: 2026-12-15-tetrahedron-ant-detour (Opus, independent)

Verdict: **FIXES 5 MUST + 8 NICE**. Math is correct.

## Checked and OK
- Math: re-solved blind. Net C=(0,0), A=(12,0), B=(6,6√3), D=(−6,6√3), A-copy=(−12,0); M=(9,3√3), G=(−6,2√3);
  L² = 15² + 3 = 228. Crossings at 36/7 on CB and 4.5 on CD, both inside the edges. Law of Cosines: 108 + 48 + 72 = 228.
  Variant N=(−9,3√3): L = 18, crossings at the midpoints. Traps 84 / 156 / 76 / 324 all recompute as spoken. verify.py passes.
- Off-scale: the 3D figure measures 9.6 (true crossings), 11.4 (dashed route) and 4.5 (chord), so nothing lands nearest √228 ≈ 15.1. No 228, net or 120° before the pause.
  No 18 before variant-answer L4. The chips carry no letters.
- Packaging: intro 6.3 s; question card and chips at 6.3 s; total 10484 frames = 5:49; chapters 0:00 / 1:09 / 2:33 / 3:41 / 4:41 / 5:05 / 5:27, each ≥ 10 s.
  Title 58 chars, hook first, ends "| AMC 10 Geometry". Thumb "The Long Way Round?" shares no word with the title and reads at phone size.
  Description has "(Level 5 of 5)". pinned_comment is present. meta.json parses. The hook name Vaughn is unique in hooks.txt.
- Captions: none runs past 2 lines. Stage stays above y ≈ 860. Text is ≥ 48 px.

## Fixes
1. **MUST, sol1-coords L7 → L8 (Composition.tsx `Coords`)**: the row `= 225 + 3` gets its "+ 3" at frame 205 of a 219-frame line.
   At L8 it is replaced by `L^2 = 228` (`end={l8}`), so "+ 3" is on screen for about 0.8 s. At the reveal the kid loses where 228 came from.
   Fix: set `end={l9}` on both Pythagoras rows (`L^2 = 15^2 + (\sqrt3)^2` and `= 225 + 3`) and move the green `L^2 = 228` row from `y={560}` to `y={640}`.
   Today it would collide with the row at 520. 640 stays clear of the ChoiceRow at 740.
2. **MUST, sol1-coords L5–L9 (and L1–L4) G label**: `G (−6, 2√3)` is right-anchored at (530, 414), but the A-copy–D edge crosses y = 414 at x ≈ 441.
   The solid edge cuts through "2√3)". In L1–L4 the bare "G" sits ~300 px left of its dot, beside the "A (copy)" label, because the PL keeps room for the hidden coordinates.
   Fix: keep the letter "G" next to the dot as in `NetLetters` (530, 412). Draw the coordinates as a separate TexAt `(-6,\ 2\sqrt3)` with anchor r at x = 395, y = 470.
   That is left of the edge, which sits at x ≈ 409 at y = 470, and clear of "A (copy)" at y ≥ 500. Add a thin grey leader from (400, 462) to the G dot.
3. **MUST, sol2 L2 (`Sol2`, TexAt `6\sqrt3` at (880, 446))**: the label sits exactly on segment CM (y ≈ 439 at x = 880), and the violet line strikes through it.
   Fix: move it off the line, toward A: TexAt at (905, 492). Check it against the 30° label at pol(270, 13) ≈ (1003, 459), and nudge that label to pol(285, 9) if they touch.
4. **MUST, variant-answer L4 (the answer reveal)**: `L = 18` at (740, 306) sits between the two dash-dot folds, which cross the "L" and the "18".
   The "same height" tag at (740, 454) is crossed by both folds too. Fix: give the `L = 18` TexAt a background pill (fill `#f6f7fb`, opacity 0.92, padding 4px 14px, radius 14).
   Move "same height" outside the net, right of M: Label anchor l at (1080, 430). The AB edge sits at x ≈ 1054 at that height, and the label fits under M's coordinates.
5. **MUST, sol1-unfold L3 (copied wording)**: "On flat paper, the shortest path is a straight segment." is near-verbatim from
   `2026-11-29-ant-box-far-corner` sol1-unfold ("On flat paper, the shortest path is a straight line."). New line (re-TTS):
   "The net is half a regular hexagon. Stretch a string from M to G: it pulls perfectly straight."
6. **NICE, recap L1–L2 (copied structure)**: ant-box's recap says "The big idea: for a path on a box, unfold the faces flat. Then the shortest path is a straight line."
   Ours runs the same two beats with the same opener. New lines: "Remember: for the shortest walk on a solid, flatten the faces it crosses." /
   "In the flat net the walk is one straight segment: use coordinates or the Law of Cosines." Update the two recap cards to match.
7. **NICE, sol2 L1**: "Here's a faster way" also opens ant-box's sol2. New line: "Shortcut: measure everything from corner C."
8. **NICE, sol1-coords L1/L5 (kid jump)**: G "averages C, D and the second A", but the second A's coordinates (−12, 0) are never said or shown, so −6 has no visible "where from".
   Reword L1 to "Put C at the origin. Corner A is at twelve, zero; its second copy at negative twelve, zero."
   Show `(12,\ 0)` and `(-12,\ 0)` as PL parts on the two A labels, on the words.
9. **NICE, sol2 L3**: "2/3" floats at (445, 362), at the far end of the faint median, so it reads as a label of edge A-copy–D. Also, "four root three" has no on-screen working.
   Move `2/3` onto the CG part, as a green TexAt at the midpoint of C–G offset 40 px up-left (≈ (620, 430)). Add a row `\dfrac23 \cdot 6\sqrt3 = 4\sqrt3` at PX on "four".
   It can sit at y = 150 until L4, because the 120° row only arrives on L4's "thirty". Or put it at y = 820 if you'd rather keep slots fixed; keep it above 860.
10. **NICE, traps L6 (76 card)**: the Strike (`x=24, w=150`) overhangs the 76 chip to the right, and only this card gets a strike.
    Either drop `strikeAt` for consistency with 84 / 156 / 324, or set `w={120}`.
11. **NICE, sol1-coords L6**: the amber "15" at (785, 460) is crossed by the CB fold, which sits at x ≈ 775 at that height. Move it to (640, 460), inside face CDA-copy.
    The G-to-corner dashed lines there end at L6's start, so the spot is free.
12. **NICE, variant-answer L1**: same PL issue as item 2. The bare "N" shows at x ≈ 150, about 300 px left of its orange dot, until the coordinates arrive on L2.
    Put the letter next to the dot (anchor r at NN.x − 20). The coordinates go in a separate right-anchored TexAt left of the letter, or show the whole PL only from L2.
13. **NICE, thumb**: the "G" label touches the inner C–D edge. Shift it about 20 px down-left so it sits clearly on the purple face.

## Fixed
1. done (Pythagoras rows end at l9, 228 row at y=640)
2. done (G letter at dot, coordinates TexAt at (395,420) with leader; moved up from 470 to clear the "A (copy)" letter)
3. done (6√3 label moved off CM, 30° nudged)
4. done (L = 18 pill, raised; "same height" right of M)
5. done (re-TTS: half hexagon / string line; he/segAt cues re-keyed to words)
6. done (recap lines and cards reworded)
7. done ("Shortcut: measure everything from corner C.")
8. done (L1 reworded; (12, 0) and (-12, 0) shown on the words)
9. partly: 4√3 working row added at PX; floating 2/3 label removed (it sat on the G-M segment and nothing clear was free; the row and narration carry 2/3)
10. done (Strike w=120)
11. done (15 moved to (640, ...))
12. done (N letter at the dot, coordinates as separate TexAt)
13. done (thumb G label moved down-left)
