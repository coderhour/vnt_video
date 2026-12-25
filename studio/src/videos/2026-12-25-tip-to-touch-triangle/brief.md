# Builder brief: 2026-12-25-tip-to-touch-triangle

Question `amc_practice_amc10_geometry_template:c1-202` (AMC 10, level 4)
Prompt: Two circles have radii \(2\) and \(7\), and their centers are \(10\) apart. Their two common outside tangent lines meet at \(P\) and touch the larger circle at \(T\) and \(U\). What is the area of \(\triangle PTU\)?
Choices: A 49√3/4, B 49√3/2, **C 147√3/4 (correct)**, D 49√3, E 147√3/2. Variant: radii 1 and 5, centers 8 apart → **75√3/4**.
Core trick: similar right triangles put P 14 from the big center, so half the tip angle is 30° and PTU is equilateral.

`verify.py` asserts every number and coordinate below. 59 lines; `L0` = first line of a scene. Hook pattern: **guess first** (assigned): which side is longer, or a tie? Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
App-first: keep `"mp4": "pending"`, do not render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.

Closest sibling: `2026-12-25-snowman-party-hat` (touching circles, triangle made by three tangent lines). Not a duplicate: here the circles don't touch and the triangle joins the tip to the TOUCHING POINTS, so its sides need Pythagoras. Keep this one visually apart: no snowman, no hat, and solution 2 = "three equal pieces".

Title + thumb pairs considered:
1. **"2 Circles, 2 Tangent Lines, 1 Triangle | AMC 10 Geometry" + "Which side wins?"** (chosen)
2. "Slanted or Upright: Which Is Longer? | AMC 10 Geometry" + "Just 2, 7, 10?"
3. "Radii 2 and 7, Centers 10 Apart | AMC 10 Geometry" + "Find the area!"
4. "The Triangle Behind Two Circles | AMC 10 Tangent Lines" + "How big?"
5. "Can You Find the Tip? Two Circles | AMC 10 Geometry" + "Only 3 numbers"
#1 beats #2: the title carries the search words (circles, tangent lines, triangle) and names the whole puzzle, while the thumb adds the guessing game.

## Figure (maths units, y up, tip P at the origin; equal px per unit on both axes; compute from formulas)
- P (0, 0). Small center C (4, 0), r 2. Big center O (14, 0), r 7. The circles are 1 apart (gap from x = 6 to x = 7): never let them touch.
- Small touching point T1 (3, √3), mirror (3, −√3). Big touching points T (10.5, 7√3/2 ≈ 6.062), U (10.5, −7√3/2). TU is NOT through O.
- Tangent lines y = ±x/√3, drawn from x = 0 to about x = 13. Triangle PTU: sides PT, PU slanted, TU upright.
- M (7, 0) = where the center line enters the big circle; MO = MT = MU = MP = 7.
- Solution 1 flip of O over line PT: O' (7, 7√3 ≈ 12.124). T is the midpoint of O–O'.
- Solution 2 slid line: from C to Z (11.5, 5√3/2 ≈ 4.330) on radius OT; OZ = 5, ZT = 2, right angle at Z. Flip of O over the slid line: O'' (9, 5√3 ≈ 8.660), on ray OT beyond T; Z is the midpoint of O–O''.
- **Full view**: 40 px/unit, P at screen (60, 500): C (220, 500), O (620, 500), T1 (180, 431), T (480, 258), U (480, 742), M (340, 500), Z (520, 327), O'' (420, 154). Big circle spans x 340–900, y 220–780. Panel x 960–1880.
- **Flip view** (sol1-side only, so O' fits): 32 px/unit, P at (80, 600): C (208, 600), O (528, 600), T (416, 406), U (416, 794), O' (304, 212). Big circle y 376–824.
- **Zoom view** (sol2-cut, traps): 56 px/unit, P at (70, 500): C (294, 500), M (462, 500), O (854, 500), T (658, 161), U (658, 839). Clip the figure to x 40–930, y 105–855; the big circle runs out on the right. Zoomed, the small circle is at 25% opacity.
- **Variant**: P (0, 0), C (2, 0) r 1, O (10, 0) r 5, T (7.5, 5√3/2 ≈ 4.330), U mirror, T1 (1.5, √3/2). 56 px/unit, P (60, 500): C (172, 500), O (620, 500), T (480, 258), U (480, 742), T1 (144, 452). The big circle has the same pixels as in the full view; only the small circle differs. That is correct, not a bug.

Colours: slanted side orange #f59e0b, upright side purple #7b61ff (intro, question, sol1-area L2 only), triangle fill pale green with #0cc281 outline, radii dark ink, center line grey dashed, traps #ef4343, correct #21c45d. On-screen labels: only P, T, U (as in the question); C, O, M, Z, T1, O', O'' are names for this brief, draw them as plain dots. Labels ≥ 48 px with white halos. `\dfrac` in KaTeX.

## Global rules: never show X before line Y
- The bank figure draws the radii 2 and 7 STRAIGHT UP from the centers. Use those in question, asked and try1, with no right-angle mark, and fade them at sol1-tip L2 when the perpendicular ones draw.
- Center line: in question only the piece between the centers, with "10". Extended to the tip at sol1-tip L1.
- "4" (tip to small center): never spoken in the main problem; may appear only as "2 parts" at sol1-tip L6. "14": not before sol1-tip L6.
- 147 and 147√3/4 outside the choice chips: 147 not before sol1-side L1, 147√3/4 and the lit C not before sol1-area L5.
- No angle values before sol1-side L3; no 60° at P (full tip angle) before sol1-area L0; no "equilateral", "tie" or equal-side ticks on PTU before sol1-area L2.
- The three pieces and M: not before sol2-cut L0. No 14, no 7√3 and no 147 on the figure during sol2 until the last sum: this way claims not to need the tip distance.
- No decimals on screen. Captions own y > 860.

## Scenes
**intro**: full view from frame 0: both circles, both tangent lines, filled triangle. No numbers, no letters. L0: slanted side PT glows orange on "slanted", upright side TU glows purple on "upright". L1: chips "slanted?", "upright?", "tie?" on the right, equal size, none favoured.
**question** L0: full prompt card and all five choice chips on the right from the first frame (must be up by ~8 s); radii 2 and 7 and the segment "10" draw as spoken. L1: tangent lines glow, then labels P, T, U pop as spoken. L2: triangle fill pulses. L3–5: choice chips light as read. L6: name line, nothing new.
**asked** L0: dots pulse where the top line touches each circle. L1: 2, 7 and 10 glow, then the triangle outline traces; goal chip "Area = ?".
**try1**: `<Countdown seconds={5}>`, figure and choices visible.

**sol1-tip** full view. L0: tip pulses, a "?" bracket from P to the big center (below the center line). L1: dashed center line runs through both centers to the tip; bottom half folds onto the top half and back once. L2: straight-up radii fade; radii to T1 and T draw with right-angle marks, labels 2 and 7. L3: right triangles P–T1–C and P–T–O fill in two tints, the shared angle arc at P pulses; a copy of the small one grows ×3.5 about P onto the big one. L4: panel: two bars from the tip, "small center: 2 parts", "big center: 7 parts", next to "radii 2 : 7". L5: the last five blocks of the long bar light up, "7 − 2 = 5 parts = 10", "1 part = 2". L6: "7 parts = 7 × 2 = 14"; the "?" becomes 14.
**sol1-side** flip view. L0: big right triangle strong, 14 on the center line, 7 on the radius, right-angle mark at T, "?" on the slanted side. L1: "side² = 14² − 7²", "= 196 − 49 = 147"; the slanted side is tagged "side² = 147". L2: "7 = half of 14"; the triangle flips over the line P–T (hinge), the original stays. The side O–T–O' is straight because the two right angles at T make a line: show both marks. Fade the circles to 30%. L3: "7 + 7 = 14" on the new side, 14 on the other two; then 60° in all three corners. L4: the 60° at P splits into 30° + 30°; the flipped copy fades; the 30° below the center line mirrors in.
**sol1-area** full view, circles at 40%. L0: "30° + 30° = 60°" at P; equal ticks on PT and PU only. L1: "180° − 60° = 120°", "120° ÷ 2 = 60°", 60° at T and U. L2: third tick on TU; the intro's orange and purple colours come back and the "tie?" chip lights. L3: center line from P to TU drops as the height, right-angle mark; panel "height² = s² − (s/2)² = ¾s²", "height = (√3/2) s". L4: "½ × s × (√3/2) s = (√3/4) s²". L5: "s² = 147", "(√3/4) × 147 = 147√3/4", Answer badge "C · 147√3/4", chime at the END of the line.

**sol2-angle** full view, solution 1 marks cleared, only the given 2, 7 and 10. L0: title chip "Cut it in three". L1: a copy of the top tangent line slides 2 units straight inward (perpendicular to itself, staying parallel) and stops when it goes through the small center; the radius to T1 shows the "2". L2: big radius splits at Z into 2 (outer) and 5 (inner), "7 − 2 = 5"; right-angle mark at Z (parallel to the tangent line, so also ⟂ to the radius); triangle C–Z–O fills, 10 on the center line. L3: it flips over the slid line; "5 + 5 = 10", 10 on all three sides. L4: 60° at the big center; the flipped copy fades, the 60° stays and is seen to be the angle between the center line and the radius to T.
**sol2-cut** zoom view. L0: M pops as a dot; segments M–T, M–U draw, plus radii O–T, O–U. L1: triangle O–T–M fills, "7" on O–T and O–M, 60° between them, then "7" on M–T. L2: O–U–M fills the same way; both together outline the diamond O–T–M–U; the upright side TU sweeps through it. L3: the left half M–T–U takes the triangle colour and the tag "1 piece"; beside it in the panel, "half of 2 equilateral triangles = 1 equilateral triangle". L4: thin triangle P–M–T fills in a second tint; at T the right angle (P–T–O) splits: "90° − 60° = 30°". L5: at P, "180° − 90° − 60° = 30°"; equal angles, so "7" lands on P–M (M–T already has its 7). L6: base ticks "7" on P–M and M–O, one dashed height from T down to the center line (at x = 10.5: outside the thin triangle, so extend its base line dashed); tag "1 piece" on the thin one. L7: P–M–U mirrors in, "1 piece"; the three pieces separate by ~10 px and close again (the one strong beat). L8: "1 piece = (√3/4) × 7² = 49√3/4", then "3 × 49√3/4 = 147√3/4 ✓", chime at the end. L9: compare card "Solution 1 → tip, side, area" / "Solution 2 → 60° between two radii".

**traps** zoom view, pieces outlined; one red card at a time on the right. Every trap is a whole number of pieces (1 piece = 49√3/4), and C is 3.
- L0, A: "side = 7?", "(√3/4) × 7² = 49√3/4"; triangle O–T–M, a real side-7 equilateral, lights: "1 piece".
- L1, B: right triangle P–T–O lights (P–M–T + O–T–M): "½ × 7√3 × 7 = 49√3/2", "2 pieces". Small note "√147 = 7√3" on the slanted side.
- L2, D: "side = 14?", "(√3/4) × 14² = 49√3"; the kite P–T–O–U lights, cut in its 4 pieces: P–M–T, P–M–U, M–T–U, O–T–U.
- L3, E: "7√3 × 21/2 = 147√3/2", "× ½ missing"; the figure keeps PTU (3 pieces) and the panel shows "2 × 3 = 6 pieces". Note "height = (√3/2) × 7√3 = 21/2".

**variant** variant view. L0: radii 1 and 5 (drawn straight up, no right-angle marks), segment "8". L1: triangle PTU fills, "Area = ?".
**try2**: `<Countdown seconds={5}>`, figure and question visible.
**variant-sol** L0: perpendicular radii with right-angle marks; bars of 1 and 5 blocks, "5 − 1 = 4 parts = 8". L1: "1 part = 2", "5 × 2 = 10", 10 from tip to big center. L2: "5 = half of 10", 30° + 30° = 60° at the tip, then three equal ticks. L3: "s² = 10² − 5² = 75", "(√3/4) × 75 = 75√3/4", Answer badge "75√3/4", chime at the end; small extra on screen is not needed.
**recap** main full view. L0: radius to T draws with its right-angle mark. L1: right triangle P–T–O with one leg marked "half", its longest side marked "whole", and 60° at the big center, the corner between them. L2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", lines "Which side" and "wins?" ("wins?" in red #ef4343). Figure: both circles, both tangent lines and the triangle filled pale green, about 32 px/unit (21 units ≈ 672 px wide, 448 px tall); slanted side PT thick orange, upright side TU thick purple. No numbers, letters, angles, center line or ticks, and no answer.
