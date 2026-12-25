# Builder brief: 2026-12-24-circle-bite-kite

Question `amc_practice_amc10_geometry_template:c5-131` (AMC 10, level 4): circles of radius √3 and 1, centers 2 apart. Area inside the larger, outside the smaller?
Choices A 2π, B 13π/6, C 11π/6 + √3, D 13π/6 + √3/2, **E 13π/6 + √3** (correct). Variant: both radii 2, centers 2√2 apart → **2π + 4**. `verify.py` asserts every number below.
57 lines. Hook pattern: **guess first** ("more than 2π, or less?"; answered in traps L1: more). Sign-off: `<SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />` in recap.

Title: "Take a Bite From a Circle: Not 2π! | AMC 10 Geometry". Thumb hook: **"What's left?"**
Pairs considered: (1) the chosen one; (2) "Two Circles Cross: How Much Is Left? | AMC 10 Geometry" + "Not 2π!"; (3) "Radius √3 Meets Radius 1 | AMC 10 Circle Area" + "Find the bite"; (4) "The Kite Inside Two Circles | AMC 10 Geometry" + "Just subtract?"; (5) "Think It's 3π − π? | AMC 10 Circle Area" + "Big minus small?". (1) beats (2) because the title carries both the picture and the trap in its first 35 characters.

## Figure (maths coords, y up, to scale)
A = (0, 0) center of the big circle, r √3. B = (2, 0) center of the small one, r 1. Crossing points P = (1.5, √3/2) top, P' = (1.5, −√3/2) bottom. Compute from formulas in code, don't type rounded values.
- **Full view**, 160 px/unit, A at screen (380, 510): B (700, 510), P (620, 371), P' (620, 649); big r 277, small r 160. Extent x 103–860, y 233–787.
- **Zoom view**, 260 px/unit, A at (130, 510): B (650, 510), P (520, 285), P' (520, 735); big r 450, small r 260 (x 390–910, y 250–770). Clip the figure to x 40–920, y 225–795; the big circle runs out of the clip on the left. Go between the views with one smooth camera zoom.
- Equation panel x ≈ 960–1880 in both views.
- On AB the small circle crosses at 1 from A and the big circle at √3 from A, so the lens is between them (117 px wide in full view, 190 px in zoom).
- Regions: *region* = big minus small (the goal). *Lens* = in both. *Big slice* = A, P, P', 60°, big arc through (√3, 0). *Small slice* = B, P, P', 120°, small arc through (1, 0). *Kite* = A, P, B, P'. The small slice lies completely inside the kite: AP and AP' only touch the small circle, at P and P'. Kite = big slice ∪ small slice; lens = big slice ∩ small slice.
- In intro, question, asked and try1 draw the radii as in the bank figure, AWAY from the crossing points: √3 from A towards (−1/2, √3/2) → screen (241, 270); 1 from B towards (0.6, 0.8) → (796, 382); dashed AB labelled "2" underneath. Remove those two radii at sol1-triangle L0, when the ones to P replace them.
- No letters are spoken: don't label A, B, P on screen. Use dots, pulses and colours.

Colours: big circle / big slice green #0cc281, small circle / small slice purple #7b61ff, kite outline thick dark ink, region pale amber fill, lens stronger amber/orange. Traps #ef4343, correct #21c45d. Labels ≥ 48 px with white halos; use `\dfrac` in KaTeX. All SVG arcs from one helper; build the region, lens and "kite minus small slice" as real arc paths, not white shapes laid on top.

## Global rules: never show X before line Y
- No crossing-point radii, slices or kite before sol1-triangle L0. No angle before sol1-triangle L3; 60° / 120° at the centers not before L5.
- "Lens" is not highlighted as the bite before sol1-plan L1. "3π" not before sol1-plan L2.
- 13π/6 outside the choice chips not before sol1-finish L5; 13π/6 + √3 and the lit E chip not before sol1-finish L6.
- "more" as the answer to the guess: not before traps L1.
- Variant: no π values, no square and no "+ 4" before variant-sol says them. The 2√2 label is on the figure from variant L0.
- Never put a decimal value of the area on screen. Captions own y > 860. Every spoken expression is on screen as KaTeX at that moment.

## Scenes (line numbers from 0)
**intro**, full view from frame 0, both circles drawn, whole big disk amber. L0: on "bites", the lens part of the big disk lifts out and fades, leaving the region. Centers, no numbers. L1: two chips "more than 2π" / "less than 2π" with a "?", equal weight, neither coloured.
**question** L0: full prompt card on the right at once; radius √3 draws as spoken, then radius 1, then the dashed 2. L1: region fills amber and pulses. L2–5: choices light as read. L6: name line, nothing new.
**asked** L0: √3, 1 and 2 glow in turn. L1: region outline traces, goal chip "Area = ?".
**try1** `<Countdown seconds={5}>`, figure and choices visible.

**sol1-plan** full view. L0: the part of the small circle outside the big one tints red, small arrow "outside". L1: that tint fades, the lens fills orange, label "lens" with a leader. L2: big circle outline glows, "π(√3)² = 3π". L3: "area = 3π − lens", pinned at the top of the panel for all of Solution 1, with a small picture: big disk minus lens.
**sol1-triangle** full view. L0: the two bank-style radii fade; lines from both centers to P draw; triangle fills pale; labels √3 (above-left of its side), 1 (right of its side), 2 (under AB). L1: "1² + (√3)² = 1 + 3 = 4 = 2²", then the right-angle mark at P. L2: the triangle flips over the √3 side (scaleX along that line, 3D-style hinge about the line A–P; the mirror image of B lands at (1, √3) = screen (540, 233)). The original stays. The new base is 1 + 1 = 2, straight because the two right angles at P make a line; show both right-angle marks and "1 + 1 = 2". Three sides labelled 2, equal ticks. This is allowed to cross the circles; dim the circles to 25% here. L3: "60°" at all three corners; then the flip line glows and the corner at A splits into "30°" + "30°". L4: the flipped copy fades out; keep 30° at A and 60° at B; the triangle mirrors down over AB onto the bottom crossing point P'. L5: the angle arcs join: "30° + 30° = 60°" in green at A, "60° + 60° = 120°" in purple at B; the same two sums in the panel.
**sol1-slices** L0: big slice (green, 60°) and small slice (purple, 120°) fill lightly in turn. L1: only the green slice strong; a mini full circle cut in 6 with one lit; "60°/360° = 1/6", "1/6 × 3π = π/2". L2: only the purple slice; mini circle cut in 3; "120°/360° = 1/3", "small circle: π × 1² = π", "1/3 × π = π/3". L3: zoom view. THE aha beat: both slices start pulled apart (green 60 px left, purple 60 px right) and slide home; the kite outline draws around them on "fill this kite"; on "covered twice" the lens turns orange with a "×2" tag. L4: picture equation in the panel: green slice + purple slice = kite + lens (small true-scale shapes).
**sol1-finish** zoom view, stack of rows. L0: the kite splits along AB into two right triangles, a slight 10 px gap, "½ × 1 × √3 = √3/2" (right-angle mark at P shows base and height are the two radii). L1: "2 × √3/2 = √3", kite closes. L2: "lens = π/2 + π/3 − √3". L3: "3π/6 + 2π/6 = 5π/6", then "lens = 5π/6 − √3". L4: "3π − (5π/6 − √3)", then the bracket opens: "= 3π − 5π/6 + √3", the √3 travels and its sign flips to a highlighted +. L5: "3π = 18π/6", "18π/6 − 5π/6 = 13π/6". L6: full view, region solid amber, Answer badge "E · 13π/6 + √3", chime at the END of the line. If the rows get crowded, fade the kite rows at L4, keeping "area = 3π − lens".

**sol2** L0: title chip "Skip the lens", full view, slices cleared, region amber. L1: big circle without its 60° slice fills green (300°, a mouth open to the right); "5/6 × 3π = 15π/6 = 5π/2". L2: the leftover part of the region fills orange: ONE pointy piece with its tip at A and two thin horns ending at P and P' (bounded by AP, AP' and the small arc through (1, 0)). Then zoom view: the kite outline draws, the purple small slice slides out of it to the right and leaves that same piece. L3: slice slides back in; the right-angle marks at P and P' pulse. L4: line AP extends a little past P, the small circle outline pulses at the single touching point P; same at P'. L5: "kite = √3", "small slice = π/3", "pointy piece = √3 − π/3". L6: "5π/2 − π/3 = 15π/6 − 2π/6 = 13π/6", then "13π/6 + √3" ✓. L7: compare card: "Any crossing circles → two slices − kite" / "Radii meet at 90° → skip the lens".

**traps** full view on the left, one card at a time on the right; keep the figure's shape true.
- L0, A 2π: "3π − π = 2π"; the outside part of the small circle tints red, "never inside the big circle".
- L1: intro chips return, "more than 2π" gets ✓ green (reason under it: "bite < whole small circle").
- L2, B 13π/6: "3π − π/2 − π/3 = 13π/6", the slices shown on the figure, "+ √3 missing" in red.
- L3, D: "3π − 5π/6 + √3/2", only the top half of the kite filled, "½ kite".
- L4, C 11π/6 + √3: "swapped: 1/3 of 3π = π, 1/6 of π = π/6", "3π − 7π/6 + √3 = 11π/6 + √3". The figure keeps the TRUE angles: 60° at A, 120° at B, "narrow slice" pointing at A.

**variant** new figure, 110 px/unit: centers (320, 510) and (631, 510) = 2√2 apart, both r 220; crossing points (475.6, 354.4) and (475.6, 665.6). L0: labels 2, 2 (radii drawn away from the crossing points) and 2√2 under the center line. L1: left region (inside left, outside right) fills amber, "Area = ?".
**try2** countdown 5, figure and question visible.
**variant-sol** L0: radii to the top crossing point draw; "2² + 2² = 8", "(2√2)² = 8", right-angle mark. L1: "45°" at both centers, mirrored down, "45° + 45° = 90°" at both. L2: "π × 2² = 4π", "¼ × 4π = π"; the tilted square (the two centers and two crossing points, side 2) outlines, "2 × 2 = 4". L3: lens orange, "π + π − 4 = 2π − 4". L4: "4π − (2π − 4) = 2π + 4", answer badge, chime at the end.
**recap** L0: zoom view replay of the slices sliding into the kite, "overlap = two slices − kite". L1: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", lines "What's" and "left?" ("left?" in red #ef4343). Figure: full view at about 125 px/unit (590 × 435 px), region solid amber with a thick dark outline, small circle white-filled with a thick purple outline, labels "√3" and "1" (≥ 56 px) on their radii as in the bank figure, a big red "?" in the amber part left of A. No kite, no slices, no answer, no 2π.

meta.json: replace the "CHAPTERS" line with the lines tts.py prints. App-first: `"mp4": "pending"`, no mp4 render.
