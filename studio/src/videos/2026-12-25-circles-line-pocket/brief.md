# Builder brief: 2026-12-25-circles-line-pocket

Question `amc_practice_amc10_geometry_template:c5-098` (AMC 10, level 4)
Prompt: Circles with radii \(2\) and \(6\) touch each other from outside. A line touches both circles at different points. What is the area of the region bounded by the two circles and this line?
Choices: **A 16√3 − 22π/3 (correct)**, B 16√3 − 20π/3, C 16√3 − 6π, D 16√3 − 4π/3, E 32√3 − 22π/3. Variant: radii 1 and 3 → **4√3 − 11π/6**.
Core trick: trapezoid of the two radii (a 30-60-90 triangle gives the angles) minus a 60° slice of the big circle and a 120° slice of the small one.

`verify.py` asserts every number and coordinate below. 60 lines; `L0` = first line of a scene. Hook pattern: **which is bigger / guess first** (assigned): the gap against half of the small circle; the guess is settled in sol1-area L4 (4.67 < 6.28). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Captions come from the `captions` map in narration.json: if you reword a line, change its key too.
App-first: keep `"mp4": "pending"`, do not render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.

Title + thumb pairs considered:
1. **"The Gap Under Two Tangent Circles: Area? | AMC 10 Geometry" + "Amber or Purple?"** (chosen)
2. "Area Between Two Circles and a Line | AMC 10 Geometry" + "Which is bigger?"
3. "Circles 2 and 6 on a Line: Find the Gap | AMC 10 Geometry" + "Two bites gone"
4. "Two Circles, One Line: What Fills the Gap? | AMC 10 Geometry" + "Straight or curvy?"
5. "The Small Slice Is Wider? Circles 2 and 6 | AMC 10 Geometry" + "60° twice?"
#1 beats #2: it has the search words (area, tangent circles) and a picture (the gap), and the two-colour thumb asks for a guess nobody can skip; "Which is bigger?" is already on sibling thumbs.

## Figure (maths units, y up, floor y = 0; same px per unit on both axes; compute from formulas)
The bank figure has a slanted line above the circles. Ours has the line flat, below them, small circle on the left.
- Small center O1 (0, 2), r 2. Big center O2 (4√3, 6), r 6. Floor points T1 (0, 0), T2 (4√3, 0). The circles touch at K (√3, 3): no gap, no overlap there. K is on the segment O1–O2, 2 from O1.
- Right triangle: O1, P (4√3, 2), O2; right angle at P; sides 4√3, 4, 8. Flipped copy: third corner F (4√3, −2), below the floor.
- **Gap region**: T1 → T2 along the floor; T2 → K along the big circle (its lower-left arc, 60°); K → T1 along the small circle (its right side, 120°, through (2, 2)). Build it as a path with real arcs. Its right end is a thin sliver at T2, its left end a thin sliver at T1; the peak is K. It is NOT the region below y = 3 or a triangle.
- Slices: big = sector O2, from T2 to K, 60°. Small = sector O1, from T1 to K, 120°, bulging right to (2, 2).
- Tip V (−2√3, 0): the line O2–O1 extended meets the floor. V–O1 = 4, V–O2 = 12.
- **Full view**: 54 px/unit, T1 at screen (170, 830): O1 (170, 722), O2 (544, 506), T2 (544, 830), K (264, 668). Circles span x 62–868, y 182–830. Panel x 960–1880.
- **Zoom view** (trapezoid): 95 px/unit, T1 (215, 825): O1 (215, 635), P (873, 635), O2 (873, 255), T2 (873, 825), K (380, 540). Clip the figure to x 20–930, y 190–850.
- **Flip view** (all of sol1-slices): 75 px/unit, T1 (215, 670): O1 (215, 520), P (735, 520), O2 (735, 220), T2 (735, 670), F (735, 820), K (345, 445). Same clip.
- **Tip view** (sol2): 78 px/unit, T1 (330, 800): V (60, 800), O1 (330, 644), O2 (870, 332), T2 (870, 800), K (465, 566). Same clip.
- **Variant** (radii 1, 3): every coordinate is half of the above, so use the same views with twice the px/unit. Centers (0, 1), (2√3, 3); width 2√3; K (√3/2, 3/2). Only the labels change.

Colours: gap amber fill with a dark outline; small circle and its slice purple #7b61ff (slice at ~35% opacity); big circle and its slice teal (not #0cc281); trapezoid outline #0cc281; radii dark ink; traps #ef4343, correct #21c45d. Labels ≥ 48 px with white halos. `\dfrac` in KaTeX. No point letters on screen (none are spoken): use dots, pulses and colours; the word "tip" labels V in sol2.

## Global rules: never show X before line Y
- Before sol1-plan L1 the radii are two short arrows with labels 2 and 6 pointing UP from each center, so they don't hint at the trapezoid. No center line before sol1-plan L2.
- "8": not before sol1-plan L2. "4": not before sol1-trapezoid L1. "4√3": not before sol1-trapezoid L4. "16√3" (outside the choice chips): not before sol1-trapezoid L5.
- No angle value (60°, 30°, 120°) before sol1-slices L2, L3, L4 in that order; before that only "?" arcs.
- 6π, 4π/3, 22π/3 (outside the chips): not before sol1-area L0, L1, L2. The full answer and the lit A: not before sol1-area L3.
- Decimals (4.67, 6.28) only at sol1-area L4, never earlier. Trap E may show ≈ 32.4 and ≈ 27.7.
- The floor cuts neither circle, and the tip, the nine triangles and the stretched line appear only in sol2.
- Variant: 4, 2, 2√3, 4√3 and the slices only as spoken.
- Captions own y > 860.

## Scenes
**intro**: full view centred on the frame from frame 0 (shift x by +495), no numbers. L0: gap filled amber; on "half of the small circle" the LEFT half of the small circle fills purple. L1: both fills pulse in turn, a "?" between two small chips "gap" (amber) and "half circle" (purple).
**question** L0: figure slides to full view, the half-circle fill fades, the full prompt card and all five choice chips are up on the right from the first frame of this scene; radius arrows 2 and 6 draw as spoken. L1: the floor line glows, dots at T1 and T2. L2: gap fills amber and its outline traces once. L3–5: chips light as read. L6: name line, nothing new.
**asked** L0: the floor line shimmers left to right; a small thumbnail of the bank's slanted figure turns until it matches ours (optional). L1: 2 and 6 glow, then the gap outline traces, goal chip "Area of gap = ?".
**try1**: `<Countdown seconds={5}>`, figure and choices visible.

**sol1-plan** ease to zoom view. L0: the gap's two curved edges flash. L1: the up-pointing arrows swing down to T1 and T2, labels 2 and 6 kept, right-angle marks at T1 and T2. L2: dashed radii O1–K (2) and K–O2 (6) draw towards K and join into one line; "2 + 6 = 8" on the panel, then 8 on the line. L3: trapezoid outline draws; the two vertical sides pulse with parallel arrows. L4: big slice fills teal, small slice fills purple, gap amber: three pieces; panel picture-equation "gap = trapezoid − slice − slice" (small icons), kept pinned at the top of the panel until the end of sol1-area.
**sol1-trapezoid** zoom view, slices dimmed. L0: "?" bracket under the floor from T1 to T2. L1: flat line O1–P draws; the big radius splits at P into 2 (below) and 4 (above); "6 − 2 = 4". L2: triangle fills light; right-angle mark at P, 4 and 8 on its sides, "?" on the flat side with a tick matching the floor bracket (same width). L3: "8² − 4² = 64 − 16 = 48". L4: "48 = 16 × 3", "√48 = 4√3"; both the flat side and the floor bracket become 4√3. L5: "(2 + 6)/2 = 4", then "4 × 4√3 = 16√3", chip "trapezoid = 16√3" under the pinned equation.
**sol1-slices** ease to flip view, the numbers of L1–L4 cleared except 4 and 8. L0: "?" arcs in both slices; the triangle pulses, "4 = half of 8". L1: a copy flips down over the flat side (hinge O1–P), the original stays; "4 + 4 = 8" on the vertical side, then 8 on all three sides. The copy hangs below the floor: dim the floor line and gap to 30% while it's there. L2: 60° at all three corners; the one at the big center is the slice's own angle, so its "?" becomes 60°. L3: at the small center the 60° corner splits along the flat side into 30° + 30°, then the copy fades and 30° stays above the flat side. L4: right-angle mark between the flat side and the short radius, "30° + 90° = 120°"; the small slice's "?" becomes 120°.
**sol1-area** zoom view, both slices filled, rows stack in the panel. L0: small full circle icon cut in 6 with one part lit; "60°/360° = 1/6"; "π × 6² = 36π"; "36π ÷ 6 = 6π". L1: icon cut in 3; "120°/360° = 1/3"; "π × 2² = 4π"; "4π ÷ 3 = 4π/3". L2: "6π = 18π/3", "18π/3 + 4π/3 = 22π/3". L3: slices lift out of the trapezoid, only the amber gap stays; "16√3 − 22π/3", Answer badge "A", chime at the END of the line. L4: two bars or chips: gap ≈ 27.71 − 23.04 = 4.67 (amber), half circle = 4π ÷ 2 = 2π ≈ 6.28 (purple, tick on it), left half of the small circle filled again.

**sol2** tip view, solution 1's marks cleared (radii 2 and 6, right angles at the floor and center line 8 kept). L0: the center line grows down-left from O1 to V, the floor extends left; dot + label "tip". L1: small triangle V–T1–O1 fills purple, big V–T2–O2 outlines in ink; shared angle arc at the tip and both right angles pulse. L2: "6 = 3 × 2"; "×3" chip. L3: bar on the slanted side: small part "1 part", then 8; "1 part + 8 = 3 parts", "8 = 2 parts", "1 part = 4"; 4 on V–O1. L4: "2 = half of 4"; ghost flip of the small triangle over the floor side (T1–V) for half a second, then 60° at both centers inside the triangles (at O1: between the slanted side towards the tip and the short radius). Don't let the ghost copy cover the caption: it reaches y = −2 (956 px), so show the flip in the panel instead, as a small separate drawing. L5: big slice fills, 60°; at O1 the straight line V–O1–O2 glows, "180° − 60° = 120°", small slice fills. L6: "4² − 2² = 16 − 4 = 12", "√12 = 2√3" on V–T1, then "½ × 2 × 2√3 = 2√3". L7: "3 × 3 = 9"; the big triangle splits into its 9 copies (grid points V + (2√3·i, 2·j), 0 ≤ j ≤ i ≤ 3; verify.py lists the tiles), popping in row by row with a counter 1…9. Thin white seams only. L8: the tile at the tip slides out and fades, the other 8 are exactly the trapezoid (outline glows); "8 × 2√3 = 16√3". L9: slices fall away as in sol1, "16√3 − 22π/3 ✓" with badge A; then a chip "6 = 3 × 2, so 9 equal tiles" for "neat multiple".

**traps** zoom view left with the trapezoid, one red card at a time on the right.
- L0, B: small slice drawn as only 60° (from K, half of the real one) with the missing half hatched red; "(1/6) × 4π = 2π/3", "6π + 2π/3 = 20π/3", "16√3 − 20π/3".
- L1, C: only the big slice removed, small slice hatched red beside the gap; "16√3 − 6π".
- L2, D: only the small slice removed, big slice hatched red; "16√3 − 4π/3".
- L3, E: "(2 + 6) × 4√3 = 32√3", "÷ 2 missing"; then "32√3 − 22π/3 ≈ 32.4 > 16√3 ≈ 27.7" with the word "trapezoid" under 27.7.

**variant** variant full view. L0: radius arrows 1 and 3 (pointing up). L1: gap fills amber, "Area = ?".
**try2**: `<Countdown seconds={5}>`, figure and question visible.
**variant-sol** variant zoom view with the trapezoid and right triangle. L0: "1 + 3 = 4" on the center line, "3 − 1 = 2" on the triangle's leg, "2 = half of 4", then 60° and 120° in the slices. L1: "4² − 2² = 12", "√12 = 2√3" on the flat side and the floor. L2: "(1 + 3)/2 = 2", "2 × 2√3 = 4√3". L3: "π × 3² = 9π", "9π ÷ 6 = 9π/6". L4: "π × 1² = π", "π/3 = 2π/6". L5: "9π/6 + 2π/6 = 11π/6", "4√3 − 11π/6", Answer badge, chime at the end. L6: the first figure and this one side by side at the same px/unit, "½ the length → ¼ the area", "(16√3 − 22π/3) ÷ 4 = 4√3 − 11π/6 ✓".
**recap** main zoom view. L0: radii and center line draw, both slices lift out, the gap stays. L1: the right triangle alone, with "half" on the short leg, "whole" on the longest side and 60° BETWEEN those two (at the big center). L2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", lines "Amber" (amber-dark, e.g. #d98200) and "or Purple?" (#7b61ff). Check "or Purple?" fits the 500 px text column at 96 px; if not, use three lines "Amber / or / Purple?". Figure: both circles on the floor at about 42 px/unit (627 × 504 px), thick dark outlines, gap solid amber, LEFT half of the small circle solid purple, radius labels "2" (on the right half) and "6" (≥ 56 px, white halo). No trapezoid, no angles, no areas.
