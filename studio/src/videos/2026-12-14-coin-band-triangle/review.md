# Review: 2026-12-14-coin-band-triangle (Opus, independent)

**Verdict: FIXES 2 MUST + 3 NICE.** The math is correct.

## What I checked
- **Math:** I solved it blind first. The strips give 2 × (3 + 4 + 5) = 24. The three corner wedges are (180° − angle) each, which sums to 540° − 180° = 360°, so they make one disc of radius 2 with area 4π. Total **24 + 4π (D)**. The center-path check gives (12 + 2π) × 2, the same answer. Variant: square side 5, coin r = 2, so 4 × 5 × 4 = 80, plus π·4² = 16π, total **80 + 16π**. `verify.py` passes: brute force 36.565 vs exact 36.566, and the variant matches too. The off-scale rulers land on A or E. Each trap story, as spoken, is true and uses "what you'd get if" wording: A leaves out the corners, B uses r = 1, C takes π = 3, and E puts strips on both sides (12 × 4).
- **Packaging:** The intro is 6.8 s. The question card and choices are up by about 7 s. The hook (Nell, "Spot her mistake!") is not used anywhere else in hooks.txt. The title is 58 chars, puts the hook first and has no answer. The thumb "Think It's 24?" shares no key word with the title, reads at phone size and shows no answer. Chapters are all ≥ 10 s and match timeline.json. The description says "(Level 5 of 5)". pinned_comment is present and meta.json is valid JSON. Duration is 5:04.
- **Leaks and sync:** Nothing shows before it is spoken. No 4π, ✓, coloured wedge, center path or circle appears before the pause. The variant's 80 and 16π appear only after try2. Rows are synced to words.json.
- **Near-twins** (disc-rolls-in-square, coin-around-half-disk): only the shared template lines repeat. The visuals are different.
- **Builder's note on the wedge fly-in:** recap is clean, because the wedges only cross the figure. variant-answer does pass over row text (item 2).

## Fixes
1. **MUST, sol1-corners L4 ("…the 2 right angles beside the strips"), Composition.tsx lines 527–528 / 563–564.** The two right-angle marks render as closed **triangles**, which look like arrowheads. `sqm` returns only 3 points (u, u+v, v), and `<polygon>` closes them into a triangle, so a kid never sees the two right angles. Fix: start the polygon at P so it draws a square:
   `const sqm = (ux, uy, vx, vy, z) => \`${PX},0 ${PX + ux * z},${uy * z} ${PX + (ux + vx) * z},${(uy + vy) * z} ${PX + vx * z},${vy * z}\`;`
   Alternatively, keep 3 points and change both `<polygon>` to `<polyline>`. Re-check frame 2671+640.
2. **MUST, variant-answer L2 ("Four corners… Together…"), frames ≈ 8091–8100 (scene frame ≈ 341–350).** The purple top-right quarter flies across the row `20 × 4 = 80`, which sits at (980, 210). Fix: send the disc to the empty space between the figure and the rows, and move the rows to the right.
   - In `VarAnswer`: `DX = (1100 - 520) / 0.9, DY = (600 - 560) / 0.9`. The disc then spans x 974–1226, right of the track, whose edge is at x ≈ 880.
   - Move the `sides = 20`, `20 × 4 = 80`, `strips + circle` and green `80 + 16π` rows from x=980 to **x=1300**, keeping their y.
   - Move the `π × 4 × 4 = 16π` row from (1560, 625) to **(1100, 790)**, centered. Its text ends above y ≈ 830.
   - The wedge paths then stay at x < 1230 and never cross a row. Re-render frames 8085–8110 every 3 frames.
3. **NICE, sol1-corners L1–L5 (zoom on P).** At the 1.6× zoom, the figure runs off the top-left edge and sits under the "Solution 1" chapter chip: you see a strip and a dashed arc behind the chip. Fix: zoom to 1.4× or move the camera's ty down by about 80 px, so nothing of the figure is above y ≈ 100.
4. **NICE, sol2 L3 ("Those arcs also make one full circle: 2π").** sol1 used 4π for an **area**. Here 2π is a **length**, and the label next to the ring is a bare "2π", so a kid may mix the two. Fix on screen only, with no TTS: change the label at line 679 to `2π long`, size 64, x=1710 → 1700 so it still ends before x ≈ 1880. Then L4's `path = 12 + 2π` reads as a length.
5. **NICE, traps L5–L6 (card E mini figure).** The red inner strips cover the "3" and "5" side labels, and the ✗ sits on the "5". Fix: draw the labels after the inner strips (on top), and move the ✗ to the strip overlap near the right-angle corner. Alternatively, drop the 3/4/5 labels on this mini figure, since they aren't needed there.

## Fixed
1. done: sqm now starts at P, right-angle marks draw as squares (checked on stills).
2. done: variant-answer disc moved to (1100,600), rows moved to x=1300, 16pi row to (1100,790); no overlap on stills.
3. done: sol1-corners zoom 1.4x, camera ty 610; nothing under the chapter chip.
4. done: label "2π long" (size 50, x=1696); no TTS change.
5. done: card E mini figure labels drawn over inner strips, X moved to the corner overlap.
