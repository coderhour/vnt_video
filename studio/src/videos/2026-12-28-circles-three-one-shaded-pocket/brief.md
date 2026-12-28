# Builder brief: 2026-12-28-circles-three-one-shaded-pocket

Question `amc_practice_amc10_geometry_template:c1-721` (AMC 10, level 4)
Prompt (verbatim): Circles with radii \(3\) and \(1\) are tangent to each other, and both are tangent to a line on the same side of it. What is the area of the shaded region bounded by the two circles and the line?
Choices: **A 4√3 − 11π/6 (correct, index 0)**, B 4√3 − 5π/3, C 4√3 − 3π/2, D 4√3 − π, E 8√3 − 11π/6. Variant: radii 3 and 9 → **36√3 − 33π/2**.
Parent: `2026-12-25-circles-line-pocket` (radii 2 and 6, same scenes and method; copy its Composition.tsx and change what is listed below).

`verify.py` asserts every number, coordinate and screen position here. 58 lines; `L0` = first line of a scene. Badge "AMC 10-style · Level 4". App only: keep `"mp4": "pending"`; never for YouTube.
Captions come from the `captions` map in narration.json: if you reword a line, change its key too. After TTS replace the line `CHAPTERS` in meta.json with the chapter lines.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`. Both pauses `<Countdown seconds={5}>`. Chime at the END of each reveal line.

## What differs from the parent
- **Mirrored: the big circle is on the LEFT, the small one on the right**, as in this question's own figure. Not just new numbers (see "Mirroring").
- Every length is half (radii 1 and 3, centers 4 apart, width 2√3); areas are a quarter. The px boxes stay the same because px/unit doubles.
- Intro has 1 line (parent 2); question has 6 lines and no "Hi, I'm Vantee." line (parent 7). The question says "tangent", so asked L0 explains the word (no turning of a slanted figure: this one is already flat).
- sol1-area L4: the guess is settled with 1½ (parent: "less than five", "more than six").
- **Choice D is a new trap story**: the WHOLE small circle taken away and none of the big one (4√3 − π). In the parent it was the small slice only.
- The variant is radii 3 and 9 (the parent's variant was this very question). Its last line is "three times the length, nine times the area".
- Leftovers to hunt: 2 and 6 as radii, 8 as center distance, 48, 16√3, 32√3, 22π/3, 20π/3, 6π (allowed only as "6π/2" in variant-sol L4), 4.67, 6.28, "half the length, a quarter of the area".

## Figure (maths units, y up, floor y = 0; same px per unit on both axes; compute from formulas)
- Big center O2 (0, 3), r 3. Small center O1 (2√3, 1), r 1. Floor points T2 (0, 0), T1 (2√3, 0). The circles touch at K (3√3/2, 3/2), on the segment O2–O1, 3 from O2 and 1 from O1.
- Right triangle: O1, P (0, 1), O2; right angle at P; sides 2√3 (flat), 2 (vertical, P–O2), 4. Flipped copy: third corner F (0, −1), below the floor.
- **Gap region**: T2 → T1 along the floor; T1 → K along the small circle (its LEFT side, 120°, through (2√3 − 1, 1)); K → T2 along the big circle (its lower-right arc, 60°). Real arcs. Thin slivers at both floor ends, peak at K. It is NOT the region below y = 3/2 or a triangle.
- Slices: big = sector O2 from T2 to K, 60°. Small = sector O1 from T1 to K, 120°, bulging left to (2√3 − 1, 1).
- Half circle for the guess = the RIGHT half of the small circle (away from the gap), x ≥ 2√3.
- Tip V (3√3, 0), at the RIGHT: the line O2–O1 extended meets the floor. V–O1 = 2, V–T1 = √3, V–O2 = 6, V–T2 = 3√3.

| view | px/unit | T2 | T1 | O2 | O1 | K | other |
|---|---|---|---|---|---|---|---|
| full | 108 | (386, 830) | (760, 830) | (386, 506) | (760, 722) | (667, 668) | circles span x 62–868, y 182–830 |
| zoom | 190 | (77, 825) | (735, 825) | (77, 255) | (735, 635) | (571, 540) | P (77, 635) |
| flip | 150 | (215, 670) | (735, 670) | (215, 220) | (735, 520) | (605, 445) | P (215, 520), F (215, 820) |
| tip | 156 | (80, 800) | (620, 800) | (80, 332) | (620, 644) | (485, 566) | V (891, 800) |

Intro = full view shifted right by 495. Panel x 960–1880. Zoom, flip and tip views are clipped to x 20–930, y 190–850. In zoom view the tall radius is at x 77, so its labels go to its RIGHT (room on the left is only 57 px); check that they clear the slice and the flat line.
Variant (radii 3, 9): every coordinate × 3, so use the same views with a third of the px/unit. Only the labels change.

**Mirroring** (from the parent's helpers): the points above already have x running right from the big circle, so `S(v)` stays as it is with `ox`, `oy` = T2's screen position. Then flip the sweep flag of every arc in `gapD`, `bigD`, `smallD`, `halfD`; replace each maths angle a in `RA` / `Arc` by 180° − a (and swap `a1`, `a2` so a2 > a1); move label offsets from left to right and back; hinge the flip on P–O1 as before. Check a still of every view: the arcs must bulge into the slices, not out of them.

Colours: gap amber fill with a dark outline; small circle and its slice purple #7b61ff (slice ~35% opacity); big circle and its slice teal; trapezoid outline #0cc281; radii dark ink; traps #ef4343, correct #21c45d. Labels ≥ 48 px with white halos. `\dfrac` in KaTeX. No point letters on screen (none are spoken); the word "tip" labels V in sol2.

## Not on screen too early
- Before sol1-plan L1 the radii are drawn as in the bank figure: horizontal, big one to the left (3), small one to the right (1). No center line before sol1-plan L2.
- 4 (center distance): not before sol1-plan L2. 2: not before sol1-trapezoid L1. 12: L3. 2√3: L4. 4√3 (outside the choice chips): L5.
- 60°, 30°, 120°: not before sol1-slices L2, L3, L4 in that order; before that only "?" arcs.
- 3π/2, π/3, 11π/6 (outside the chips): not before sol1-area L0, L1, L2. The full answer and the lit A: not before sol1-area L3.
- Decimals 6.93, 5.76, 1.17, 1.57 only at sol1-area L4. Trap E may show ≈ 8.1 and ≈ 6.9.
- The tip, the nine triangles and the stretched line appear only in sol2. Variant: 12, 6, 108, 6√3, 36√3 and the slices only as spoken; never its answer before variant-sol L5.
- Captions own y > 860.

## Scenes
**intro**: the figure from frame 0, no numbers. L0: gap filled amber; on "half of the small circle" its RIGHT half fills purple; then both pulse in turn, "?" between two chips "gap" (amber) and "half circle" (purple).
**question** L0: figure slides to full view, the half-circle fill fades; full prompt card and all five chips are up from the scene's first frame; radius labels 3 and 1 draw as spoken; the touching point pulses. L1: the floor glows, dots at T2 and T1. L2: gap fills amber, its outline traces once. L3–L5: chips light as read (A; B, C; D, E).
**asked** L0: on "just one spot" the touching point K pulses; on "floor" T2 and T1 pulse. L1: 3 and 1 glow, the gap outline traces, goal chip "Area of gap = ?".
**try1**: countdown, figure and choices visible.

**sol1-plan** ease to zoom view. L0: the gap's two curved edges flash. L1: the horizontal radii swing down to T2 and T1, labels 3 and 1 kept, right-angle marks there. L2: radii O2–K (3) and K–O1 (1) draw towards K and join; "3 + 1 = 4" on the panel, then 4 on the line. L3: trapezoid outline draws; the two vertical sides pulse with parallel arrows. L4: big slice teal, small slice purple, gap amber; picture-equation "gap = trapezoid − slice − slice" pinned at the top of the panel until the end of sol1-area.
**sol1-trapezoid** zoom view, slices dimmed. L0: "?" bracket under the floor from T2 to T1. L1: flat line O1–P draws; the big radius splits at P into 1 (below) and 2 (above); "3 − 1 = 2". L2: triangle fills light; right-angle mark at P, 2 and 4 on its sides, "?" on the flat side with a tick matching the floor bracket. L3: "4² − 2² = 16 − 4 = 12". L4: "12 = 4 × 3", "√12 = 2√3"; the flat side and the floor bracket become 2√3. L5: "(1 + 3)/2 = 2", "2 × 2√3 = 4√3", chip "trapezoid = 4√3" under the pinned equation.
**sol1-slices** ease to flip view, old numbers cleared except 2 and 4. L0: "?" arcs in both slices; the triangle pulses, "2 = half of 4". L1: a copy flips down over the flat side (hinge P–O1), the original stays; "2 + 2 = 4" on the vertical side, then 4 on all three sides; dim floor and gap to 30% meanwhile. L2: 60° at all three corners; the one at the big center is the slice's angle, so its "?" becomes 60°. L3: at the small center the 60° corner splits along the flat side into 30° + 30°, then the copy fades and 30° stays above the flat side. L4: right-angle mark between the flat side and the short radius, "30° + 90° = 120°"; the small slice's "?" becomes 120°.
**sol1-area** zoom view, both slices filled, rows stack in the panel. L0: circle icon in 6 parts, one lit; "60°/360° = 1/6"; "π × 3² = 9π"; "9π ÷ 6 = 3π/2". L1: icon in 3; "120°/360° = 1/3"; "π × 1² = π"; "π ÷ 3 = π/3". L2: "3π/2 = 9π/6", "π/3 = 2π/6", "9π/6 + 2π/6 = 11π/6". L3: slices lift out, only the amber gap stays; "4√3 − 11π/6", Answer badge "A". L4: gap ≈ 6.93 − 5.76 = 1.17 < 1½ (amber); half circle = π ÷ 2 ≈ 1.57 > 1½ (purple, tick on it); a 1½ mark between the two bars; right half of the small circle filled again.

**sol2** tip view, solution 1's marks cleared (radii 1 and 3, right angles at the floor and center line 4 kept). L0: the center line grows down-RIGHT from O1 to V, the floor extends right; dot + label "tip" (V is at x 891: keep the label left of x 930 and above the floor). L1: small triangle V–T1–O1 fills purple, big V–T2–O2 outlines in ink; the shared tip angle and both right angles pulse. L2: "3 = 3 × 1", "×3" chip. L3: bar on the slanted side: small part "1 part", then 4; "1 part + 4 = 3 parts", "4 = 2 parts", "1 part = 2"; 2 on V–O1. L4: "1 = half of 2"; show the flip of the small triangle over its floor side V–T1 as a small separate drawing in the panel (on the figure it would cover the caption), then 60° at both centers inside the triangles. L5: big slice fills, 60°; the straight line V–O1–O2 glows, "180° − 60° = 120°", small slice fills. L6: "2² − 1² = 4 − 1 = 3", √3 on V–T1, "½ × 1 × √3 = √3/2". L7: "3 × 3 = 9"; the big triangle splits into its 9 copies (grid points V + (−√3·i, j), 0 ≤ j ≤ i ≤ 3; verify.py lists the tiles), row by row, counter 1…9, thin white seams. L8: the tile at the tip slides out and fades, the other 8 are exactly the trapezoid (outline glows); "8 × √3/2 = 4√3". L9: slices fall away, "4√3 − 11π/6 ✓", badge A, then chip "3 = 3 × 1, so 9 equal tiles".

**traps** zoom view with the trapezoid on the left, one red card at a time on the right.
- L0, B: small slice drawn as only 60° with the missing half hatched red; "(1/6) × π = π/6", "3π/2 + π/6 = 5π/3", "4√3 − 5π/3".
- L1, C: only the big slice removed, small slice hatched red beside the gap; "4√3 − 3π/2".
- L2, D: the whole small circle hatched red (also the parts outside the trapezoid), the big slice still there, teal; "π × 1² = π", "4√3 − π". Not the parent's drawing.
- L3, E: "(1 + 3) × 2√3 = 8√3", "÷ 2 missing"; then "8√3 − 11π/6 ≈ 8.1 > 4√3 ≈ 6.9" with "trapezoid" under 6.9.

**variant** full view, new labels. L0: radii 3 (small) and 9 (big), drawn horizontal. L1: gap fills amber, "Area = ?".
**try2**: countdown, figure and question visible.
**variant-sol** zoom view with the trapezoid and right triangle. L0: "3 + 9 = 12" on the center line, "9 − 3 = 6" on the triangle's leg, "6 = half of 12", then 60° and 120° in the slices. L1: "12² − 6² = 144 − 36 = 108", "108 = 36 × 3", "√108 = 6√3" on the flat side and the floor. L2: "(3 + 9)/2 = 6", "6 × 6√3 = 36√3". L3: "π × 9² = 81π", "81π ÷ 6 = 27π/2". L4: "π × 3² = 9π", "9π ÷ 3 = 3π = 6π/2". L5: "27π/2 + 6π/2 = 33π/2", "36√3 − 33π/2", Answer badge. L6: the first figure and this one side by side at the same px/unit (e.g. 20: about 7.5 vs 22.4 units wide, so 149 vs 448 px), "3 × the length → 9 × the area", "9 × (4√3 − 11π/6) = 36√3 − 33π/2 ✓".
**recap** main zoom view (radii 1 and 3). L0: radii and center line draw, both slices lift out, the gap stays. L1: the right triangle alone, "half" on the short leg, "whole" on the longest side, 60° BETWEEN those two (at the big center). L2: SignOff.

## Traps in one line each
B: 60° for both slices · C: big slice only · D: whole small circle, none of the big one (our reading; the bank has no note, so the line says "what you'd get if") · E: trapezoid not halved.

## Title and thumb
Title "Circles 3 and 1 on a Line: Shaded Area? | AMC 10 Geometry" (57 characters).
`ThumbFrame` chip "AMC 10 Practice", hook **"Gap or Half?"** ("Gap" in amber-dark #d98200, "or", "Half?" in purple #7b61ff). Figure: both circles on the floor, big one on the left, about 84 px/unit, thick dark outlines, gap solid amber, RIGHT half of the small circle solid purple, labels "3" and "1" (≥ 56 px, white halo; "1" in the small circle's white left half). No trapezoid, angles or areas.

## As built
- Composition.tsx keys reveals to `words.json` (`wf` throws on a missing phrase); `EqSeq` shows operands first and the result when it is spoken.
- sol1-area: rows 68 px apart (9 rows); slices lift up (big) / up-right (small). The 1½ mark is a dashed line at x PX+600, label "1½" beside it.
- sol2 L4: the flip of the small triangle is a small drawing in the panel (x 1540, y 690). L3: slanted side highlighted in two parts (purple 1 part, amber 4).
- variant-sol: rows A (L0) and B (L1) fade when the next group starts; L3-L5 rows reuse their slots. L6 figures at 24 and 72 px/unit.
- asked/pause cards use the 30 px question card + chips from the parent (the only text under 48 px); the countdown is scaled 0.66 and ends above the floor line.
